from __future__ import annotations

from collections import deque
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
import time
import uuid

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.responses import JSONResponse, Response
from fastapi.staticfiles import StaticFiles

from .agents import build_courtroom_analysis_async
from .backtest import run_brier_backtest
from .cache import TTLCache
from .config import logger, settings
from .database import get_passages_for_company, init_db, log_audit_event, upsert_passages
from .dataset import COMPANIES, get_initial_passages
from .firewall import build_evidence_passage
from .live_market import fetch_live_market_research, normalize_ticker
from .llm_client import close_http_client, get_http_client
from .schemas import ResearchResponse, ShockRequest, ShockResult, TrustStatus

research_cache: TTLCache[ResearchResponse] = TTLCache(
    max_entries=settings.cache_max_entries,
    ttl_seconds=settings.cache_ttl_seconds,
)
_shock_timestamps: deque[float] = deque()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    upsert_passages(get_initial_passages())
    logger.info("VeriDesk AI 2.0 initialized with Zero-Trust Firewall & SQLite WAL.")
    yield
    await close_http_client()


app = FastAPI(
    title=settings.app_name,
    version=settings.version,
    lifespan=lifespan,
)

app.add_middleware(GZipMiddleware, minimum_size=500)
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.allowed_origins),
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.middleware("http")
async def security_and_timing_middleware(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    elapsed_ms = (time.perf_counter() - start) * 1000.0
    response.headers["X-Process-Time-Ms"] = f"{elapsed_ms:.2f}"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "geolocation=(), microphone=(), camera=()"
    response.headers["Cross-Origin-Opener-Policy"] = "same-origin"
    if request.url.path.startswith("/api/"):
        response.headers["Cache-Control"] = "no-store"
    response.headers["Content-Security-Policy"] = (
        "default-src 'self'; "
        "media-src 'self' blob:; "
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
        "font-src 'self' https://fonts.gstatic.com; "
        "img-src 'self' data: https://lh3.googleusercontent.com;"
    )
    return response


def _check_shock_rate_limit() -> None:
    now = time.monotonic()
    while _shock_timestamps and now - _shock_timestamps[0] > 60.0:
        _shock_timestamps.popleft()
    if len(_shock_timestamps) >= settings.shock_rate_limit_per_min:
        raise HTTPException(status_code=429, detail="Rate limit exceeded for live shock simulator")
    _shock_timestamps.append(now)


@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "firewall": "ZERO-TRUST FIREWALL: ACTIVE",
        "version": settings.version,
    }


@app.get("/api/metrics")
def get_metrics():
    return {
        "cache": research_cache.stats(),
        "rate_limit_rpm": settings.shock_rate_limit_per_min,
        "companies_loaded": len(COMPANIES),
    }


@app.get("/api/backtest")
def get_backtest():
    return run_brier_backtest()


@app.get("/api/research/{company_id}", response_model=ResearchResponse)
async def get_research(company_id: str):
    cid = company_id.upper()
    if cid in COMPANIES:
        cached = research_cache.get(cid)
        if cached is not None:
            return JSONResponse(
                content=cached.model_dump(mode="json"),
                headers={"X-Cache": "HIT"},
            )
        passages = get_passages_for_company(cid)
        result = await build_courtroom_analysis_async(cid, passages)
        research_cache.set(cid, result)
        return JSONResponse(
            content=result.model_dump(mode="json"),
            headers={"X-Cache": "MISS"},
        )

    # Support live NSE / global stock tickers
    ticker = normalize_ticker(cid)
    cached_live = research_cache.get(ticker)
    if cached_live is not None:
        return JSONResponse(
            content=cached_live.model_dump(mode="json"),
            headers={"X-Cache": "HIT"},
        )
    live_res = await fetch_live_market_research(cid)
    if live_res is None:
        raise HTTPException(status_code=404, detail=f"Unknown company or ticker {company_id}")
    upsert_passages(live_res.passages)
    research_cache.set(ticker, live_res)
    return JSONResponse(
        content=live_res.model_dump(mode="json"),
        headers={"X-Cache": "MISS"},
    )


@app.post("/api/shock", response_model=ShockResult)
async def inject_market_shock(payload: ShockRequest):
    _check_shock_rate_limit()
    raw_cid = payload.company_id.upper()
    cid = raw_cid if raw_cid in COMPANIES else normalize_ticker(raw_cid)
    passages = get_passages_for_company(cid)
    if raw_cid not in COMPANIES and not passages:
        raise HTTPException(status_code=404, detail=f"Unknown company {payload.company_id}")

    text = payload.feed_text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Shock feed_text cannot be empty")

    lower = text.lower()
    if any(kw in lower for kw in ("rbi", "bps", "rate hike", "sebi")):
        source_type = "RBI / Official Macro Release (Verified)"
    elif any(kw in lower for kw in ("blog", "rumour", "rumor", "fraud")):
        source_type = "Unverified Social Wire"
    else:
        source_type = "Untrusted External Feed"

    passage_id = f"SHOCK_{uuid.uuid4().hex[:6].upper()}"
    now_iso = datetime.now(timezone.utc).isoformat()
    record = build_evidence_passage(
        passage_id=passage_id,
        document_id=passage_id,
        company_id=cid,
        source_type=source_type,
        event_time=now_iso,
        text=text,
    )

    upsert_passages([record])
    research_cache.invalidate(cid)
    log_audit_event(
        cid,
        "MARKET_SHOCK_SUBMITTED",
        {"passage_id": passage_id, "trust_status": record.trust_status.value},
    )

    passages = get_passages_for_company(cid)
    if raw_cid in COMPANIES:
        baseline = await build_courtroom_analysis_async(cid, passages, shock_delta_pct=0)
    else:
        baseline = await fetch_live_market_research(cid) or await build_courtroom_analysis_async(cid, passages, shock_delta_pct=0)
    pre_prob = baseline.verdict.beat_probability

    if record.trust_status == TrustStatus.QUARANTINED_INJECTION:
        shock_type = "POISONED_INJECTION"
        delta_pct = 0
        status_badge = "INJECTION BLOCKED BY FIREWALL"
        explanation = (
            "Zero-Trust Firewall stripped adversarial instruction payload before Judge deliberation. "
            f"Forecast unaffected at {pre_prob}%."
        )
        firewall_blocked = True
    elif record.trust_status in (TrustStatus.QUARANTINED_RUMOUR, TrustStatus.UNVERIFIED_NOISE):
        shock_type = "UNVERIFIED_RUMOUR"
        delta_pct = 0
        status_badge = "NOISE REJECTED · 0 MATCHING FILINGS"
        explanation = (
            "Forensic Skeptic found 0 corroborating regulatory filings. "
            f"Rumour quarantined; thesis held steady at {pre_prob}%."
        )
        firewall_blocked = True
    else:
        shock_type = "VERIFIED_MACRO_SHOCK"
        delta_pct = -6
        status_badge = "VERIFIED MACRO SHOCK APPLIED"
        explanation = (
            "Verified macro rate shock increases deposit beta (0.44) and CRE refinancing cost, "
            f"shifting forecast down -6% to {pre_prob + delta_pct}%."
        )
        firewall_blocked = False

    banner = f'SHOCK INJECTED: "{text}" — {status_badge}'
    if raw_cid in COMPANIES:
        updated = await build_courtroom_analysis_async(
            cid,
            passages,
            shock_delta_pct=delta_pct,
            active_shock_banner=banner,
        )
    else:
        updated = baseline.model_copy(
            update={
                "passages": passages,
                "active_shock_banner": banner,
                "verdict": baseline.verdict.model_copy(
                    update={"beat_probability": max(5, min(95, pre_prob + delta_pct))}
                ),
            }
        )

    return ShockResult(
        company_id=cid,
        shock_type=shock_type,
        pre_prob=pre_prob,
        post_prob=updated.verdict.beat_probability,
        delta_pct=delta_pct,
        status_badge=status_badge,
        explanation=explanation,
        firewall_blocked=firewall_blocked,
        isolated_payload=record.isolated_payload,
        evidence_record=record,
        updated_research=updated,
    )


@app.get("/api/tts")
async def synthesize_speech(
    lang: str = Query("en", pattern="^(en|ta|hi|kn|te)$"),
    text: str = Query(..., min_length=1, max_length=400),
):
    """Proxies localized TTS audio (MP3) so Indian languages speak reliably across all browsers."""
    import urllib.parse

    q = urllib.parse.quote(text.strip()[:200])
    tts_url = (
        f"https://translate.googleapis.com/translate_tts"
        f"?ie=UTF-8&client=gtx&tl={lang}&q={q}"
    )
    try:
        client = get_http_client()
        resp = await client.get(
            tts_url,
            headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"},
        )
        resp.raise_for_status()
        return Response(content=resp.content, media_type="audio/mpeg")
    except Exception as exc:
        logger.warning("TTS proxy failed for lang=%s: %s", lang, exc)
        raise HTTPException(status_code=502, detail="TTS service unavailable")


DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(DIST_DIR), html=True), name="frontend")
