from __future__ import annotations

import json
import os
from typing import Any, Dict, List, Optional
import httpx

GROQ_API_URL = "https://api.groq.com/openai/v1/chat/completions"
DEFAULT_GROQ_MODEL = os.getenv("VERIDESK_GROQ_MODEL", "llama-3.3-70b-versatile")


async def call_groq_json(
    system_prompt: str,
    user_prompt: str,
    temperature: float = 0.2,
    timeout_seconds: float = 15.0,
) -> Optional[Dict[str, Any]]:
    """
    Calls Groq Chat Completions API in JSON mode if GROQ_API_KEY is configured.
    Returns None when no key is present or on transient errors so the deterministic
    evidence-backed engine can seamlessly take over.
    """
    api_key = os.getenv("GROQ_API_KEY", "").strip()
    if not api_key:
        return None

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    payload = {
        "model": DEFAULT_GROQ_MODEL,
        "temperature": temperature,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
    }

    try:
        async with httpx.AsyncClient(timeout=timeout_seconds) as client:
            resp = await client.post(GROQ_API_URL, headers=headers, json=payload)
            resp.raise_for_status()
            data = resp.json()
            content = data["choices"][0]["message"]["content"]
            return json.loads(content)
    except (httpx.HTTPError, KeyError, json.JSONDecodeError, TypeError):
        return None


def format_evidence_context(passages: List[Dict[str, str]]) -> str:
    """Formats only verified/non-quarantined evidence passages as untrusted-safe data."""
    lines = []
    for p in passages:
        lines.append(
            f"[{p['passage_id']}] ({p['source_type']} | {p['event_time']}): {p['text']}"
        )
    return "\n".join(lines)
