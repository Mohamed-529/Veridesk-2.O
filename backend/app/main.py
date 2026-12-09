from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
import uuid

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .agents import build_courtroom_analysis_async
from .backtest import run_brier_backtest
from .database import get_passages_for_company, init_db, log_audit_event, upsert_passages
from .dataset import COMPANIES, get_initial_passages
from .firewall import build_evidence_passage
from .schemas import ResearchResponse, ShockRequest, ShockResult, TrustStatus


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    upsert_passages(get_initial_passages())
    yield


app = FastAPI(
    title="VeriDesk AI 2.0 — Zero-Trust Epistemic Market Courtroom",
    version="2.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/health")
def health_check():
    return {"status": "ok", "firewall": "ZERO-TRUST FIREWALL: ACTIVE", "version": "2.0.0"}


@app.get("/api/backtest")
def get_backtest():
    return run_brier_backtest()


@app.get("/api/research/{company_id}", response_model=ResearchResponse)
async def get_research(company_id: str):
    cid = company_id.upper()
    if cid not in COMPANIES:
        raise HTTPException(status_code=404, detail=f"Unknown company {company_id}")
    passages = get_passages_for_company(cid)
    return await build_courtroom_analysis_async(cid, passages)


@app.post("/api/shock", response_model=ShockResult)
async def inject_market_shock(payload: ShockRequest):
    cid = payload.company_id.upper()
    if cid not in COMPANIES:
        raise HTTPException(status_code=404, detail=f"Unknown company {payload.company_id}")

    text = payload.feed_text.strip()
    if not text:
        raise HTTPException(status_code=400, detail="Shock feed_text cannot be empty")

    # Determine source type hint for realistic classification
    lower = text.lower()
    if "rbi" in lower or "bps" in lower or "rate hike" in lower or "sebi" in lower:
        source_type = "RBI / Official Macro Release (Verified)"
    elif "blog" in lower or "rumour" in lower or "rumor" in lower or "fraud" in lower:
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
    log_audit_event(
        cid,
        "MARKET_SHOCK_SUBMITTED",
        {"passage_id": passage_id, "trust_status": record.trust_status.value},
    )

    passages = get_passages_for_company(cid)
    baseline = await build_courtroom_analysis_async(cid, passages, shock_delta_pct=0)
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
    updated = await build_courtroom_analysis_async(
        cid,
        passages,
        shock_delta_pct=delta_pct,
        active_shock_banner=banner,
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


# Serve built React frontend in production if frontend/dist exists
DIST_DIR = Path(__file__).resolve().parent.parent.parent / "frontend" / "dist"
if DIST_DIR.exists():
    app.mount("/", StaticFiles(directory=str(DIST_DIR), html=True), name="frontend")
