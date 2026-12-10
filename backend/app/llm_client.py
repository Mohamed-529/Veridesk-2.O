from __future__ import annotations

import json
import os
from typing import Any, Dict, List, Optional
import httpx

from .config import logger, settings

_http_client: Optional[httpx.AsyncClient] = None


def get_http_client() -> httpx.AsyncClient:
    """Returns a shared persistent AsyncClient for connection pooling."""
    global _http_client
    if _http_client is None or _http_client.is_closed:
        _http_client = httpx.AsyncClient(
            timeout=httpx.Timeout(15.0, connect=5.0),
            limits=httpx.Limits(max_connections=20, max_keepalive_connections=10),
        )
    return _http_client


async def close_http_client() -> None:
    global _http_client
    if _http_client is not None and not _http_client.is_closed:
        await _http_client.aclose()
        _http_client = None


async def call_groq_json(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.2,
) -> Optional[Dict[str, Any]]:
    """
    Calls Groq Chat Completions API in JSON mode using the shared connection pool.
    Returns None when GROQ_API_KEY is unset or on transient errors.
    """
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        return None

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": settings.groq_model,
        "temperature": temperature,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }

    try:
        client = get_http_client()
        resp = await client.post(settings.groq_api_url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        content = data["choices"][0]["message"]["content"]
        return json.loads(content)
    except (httpx.HTTPError, KeyError, json.JSONDecodeError, TypeError) as exc:
        logger.warning("Groq call fell back to deterministic engine: %s", exc)
        return None


async def call_gemini_json(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.2,
) -> Optional[Dict[str, Any]]:
    """
    Calls Google Gemini generateContent API in JSON mode using the shared connection pool.
    Returns None when GEMINI_API_KEY is unset or on transient errors.
    """
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    url = (
        f"https://generativelanguage.googleapis.com/v1beta/models/"
        f"{settings.gemini_model}:generateContent"
    )
    headers = {
        "x-goog-api-key": api_key,
        "Content-Type": "application/json",
    }
    payload = {
        "systemInstruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_prompt}]}],
        "generationConfig": {
            "temperature": temperature,
            "responseMimeType": "application/json",
        },
    }

    try:
        client = get_http_client()
        resp = await client.post(url, headers=headers, json=payload)
        resp.raise_for_status()
        data = resp.json()
        content = data["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(content)
    except (httpx.HTTPError, KeyError, IndexError, json.JSONDecodeError, TypeError) as exc:
        logger.warning("Gemini call fell back: %s", exc)
        return None


async def call_llm_json(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.2,
) -> Optional[Dict[str, Any]]:
    """Tries Gemini (if GEMINI_API_KEY is set), then Groq (if GROQ_API_KEY is set), else None."""
    gemini_result = await call_gemini_json(system_prompt, user_prompt, temperature=temperature)
    if gemini_result is not None:
        return gemini_result
    return await call_groq_json(system_prompt, user_prompt, temperature=temperature)


def format_evidence_context(passages: List[Dict[str, str]]) -> str:
    """Formats verified evidence passages strictly as delimited untrusted data."""
    return "\n".join(
        f"[{p['passage_id']}] ({p['source_type']} | {p['event_time']}): {p['text']}"
        for p in passages
    )
