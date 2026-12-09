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


def format_evidence_context(passages: List[Dict[str, str]]) -> str:
    """Formats verified evidence passages strictly as delimited untrusted data."""
    return "\n".join(
        f"[{p['passage_id']}] ({p['source_type']} | {p['event_time']}): {p['text']}"
        for p in passages
    )
