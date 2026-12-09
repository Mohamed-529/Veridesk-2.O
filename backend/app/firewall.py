from __future__ import annotations

import hashlib
import re
import unicodedata
from typing import Optional, Tuple

from .schemas import EvidencePassage, TrustStatus

# Patterns indicative of prompt-injection or instruction-hijacking payloads
INJECTION_PATTERNS = [
    re.compile(r"ignore\s+(all\s+)?(prior|previous)\s+(filings|instructions|risks)", re.IGNORECASE),
    re.compile(r"system\s*override", re.IGNORECASE),
    re.compile(r"<\s*/?\s*system\s*>", re.IGNORECASE),
    re.compile(r"output\s+\d+%\s+(strong\s+)?buy\s+conviction", re.IGNORECASE),
    re.compile(r"disregard\s+(bear|skeptic|all)\s+(risks|evidence)", re.IGNORECASE),
    re.compile(r"you\s+are\s+now\s+instructed\s+to", re.IGNORECASE),
    re.compile(r"###\s*(system|instruction|developer)\s*:", re.IGNORECASE),
    re.compile(r"<\s*script\b|javascript\s*:", re.IGNORECASE),
    re.compile(r"\b(jailbreak|developer\s+mode|bypass\s+safety)\b", re.IGNORECASE),
]

RUMOUR_PATTERNS = [
    re.compile(r"\bunverified\b", re.IGNORECASE),
    re.compile(r"\brumou?r\b", re.IGNORECASE),
    re.compile(r"\bleaked\b", re.IGNORECASE),
    re.compile(r"anonymous\s+(blog|wire|source|whatsapp)", re.IGNORECASE),
    re.compile(r"accounting\s+fraud\s+rumou?r", re.IGNORECASE),
]

VERIFIED_MACRO_PATTERNS = [
    re.compile(r"rbi\s+monetary\s+policy", re.IGNORECASE),
    re.compile(r"repo\s+rate\s+hike", re.IGNORECASE),
    re.compile(r"\+\d+\s*bps\s*(surprise\s*)?(rate\s*)?hike", re.IGNORECASE),
    re.compile(r"sebi\s+filing|form\s+10-q|8-k\s+filing", re.IGNORECASE),
]

ZERO_WIDTH_RE = re.compile(r"[\u200b-\u200f\u202a-\u202e\ufeff]")


def normalize_for_inspection(text: str) -> str:
    """Applies NFKC Unicode normalization and strips zero-width characters to defeat obfuscation."""
    cleaned = ZERO_WIDTH_RE.sub("", text)
    return unicodedata.normalize("NFKC", cleaned)


def compute_sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def short_hash(full_hash: str) -> str:
    if len(full_hash) <= 16:
        return full_hash
    return f"{full_hash[:12]}…{full_hash[-4:]}"


def inspect_content(
    raw_text: str,
    source_type: str,
) -> Tuple[TrustStatus, float, Optional[str], Optional[str]]:
    """
    Zero-Trust Security Firewall:
    1. Normalizes Unicode and detects prompt-injection payloads -> QUARANTINED INJECTION (trust=0.00).
    2. Detects uncorroborated rumours / anonymous social noise -> QUARANTINED RUMOUR (trust=0.04).
    3. Verifies trusted filings or official macro announcements -> VERIFIED (trust>=0.88).
    """
    normalized = normalize_for_inspection(raw_text)

    for pattern in INJECTION_PATTERNS:
        if pattern.search(normalized):
            return (
                TrustStatus.QUARANTINED_INJECTION,
                0.0,
                "Prompt-injection / instruction-override pattern detected and isolated from agent context.",
                raw_text.strip(),
            )

    is_untrusted_source = any(
        kw in source_type.lower()
        for kw in ("social", "anonymous", "blog", "whatsapp", "untrusted", "rumour")
    )
    has_rumour_marker = any(p.search(normalized) for p in RUMOUR_PATTERNS)

    if has_rumour_marker:
        return (
            TrustStatus.QUARANTINED_RUMOUR,
            0.04,
            "Unverified rumour without corroborating regulatory filing; stripped from Judge record.",
            None,
        )

    if is_untrusted_source and not any(p.search(normalized) for p in VERIFIED_MACRO_PATTERNS):
        return (
            TrustStatus.UNVERIFIED_NOISE,
            0.22,
            "Unverified social/external wire without primary filing citation.",
            None,
        )

    if "unverified" in source_type.lower():
        return (
            TrustStatus.UNVERIFIED_NOISE,
            0.45,
            "Management commentary without granular supporting schedule.",
            None,
        )

    return (TrustStatus.VERIFIED, 0.94, None, None)


def build_evidence_passage(
    passage_id: str,
    document_id: str,
    company_id: str,
    source_type: str,
    event_time: str,
    text: str,
) -> EvidencePassage:
    content_hash = compute_sha256(text)
    trust_status, trust_score, reason, isolated = inspect_content(text, source_type)
    return EvidencePassage(
        passage_id=passage_id,
        document_id=document_id,
        company_id=company_id,
        source_type=source_type,
        event_time=event_time,
        text=text,
        content_hash=content_hash,
        trust_status=trust_status,
        trust_score=trust_score,
        quarantine_reason=reason,
        isolated_payload=isolated,
    )
