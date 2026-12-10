from __future__ import annotations

import logging
import os
from dataclasses import dataclass
from typing import Tuple


@dataclass(frozen=True)
class Settings:
    app_name: str = "VeriDesk AI 2.0 — Zero-Trust Epistemic Market Courtroom"
    version: str = "2.0.0"
    groq_api_url: str = "https://api.groq.com/openai/v1/chat/completions"
    groq_model: str = os.getenv("VERIDESK_GROQ_MODEL", "llama-3.3-70b-versatile")
    gemini_model: str = os.getenv("VERIDESK_GEMINI_MODEL", "gemini-2.5-flash")
    cache_ttl_seconds: int = int(os.getenv("VERIDESK_CACHE_TTL", "60"))
    cache_max_entries: int = int(os.getenv("VERIDESK_CACHE_MAX", "128"))
    shock_rate_limit_per_min: int = int(os.getenv("VERIDESK_SHOCK_RPM", "30"))
    allowed_origins: Tuple[str, ...] = (
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:8001",
        "http://127.0.0.1:8001",
        "http://localhost:8002",
        "http://127.0.0.1:8002",
        "http://localhost:8003",
        "http://127.0.0.1:8003",
    )


settings = Settings()

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)s | %(name)s | %(message)s",
)
logger = logging.getLogger("veridesk")
