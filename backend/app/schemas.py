from __future__ import annotations

from enum import Enum
from typing import List, Optional
from pydantic import BaseModel, Field


class TrustStatus(str, Enum):
    VERIFIED = "VERIFIED"
    UNVERIFIED_NOISE = "UNVERIFIED NOISE"
    QUARANTINED_INJECTION = "QUARANTINED INJECTION"
    QUARANTINED_RUMOUR = "QUARANTINED RUMOUR"


class EvidencePassage(BaseModel):
    passage_id: str
    document_id: str
    company_id: str
    source_type: str
    event_time: str
    text: str
    content_hash: str
    trust_status: TrustStatus
    trust_score: float = Field(ge=0.0, le=1.0)
    quarantine_reason: Optional[str] = None
    isolated_payload: Optional[str] = None


class ClaimItem(BaseModel):
    claim_id: str
    headline: str
    detail: str
    passage_id: str
    quote: str
    confidence: float = Field(ge=0.0, le=1.0)
    verified: bool
    verification_note: str


class AgentCase(BaseModel):
    role: str
    score: int = Field(ge=0, le=100)
    rebuttal_target: str
    rebuttal_summary: str
    claims: List[ClaimItem]
    status: str
    verified_count: int
    total_count: int


class SkepticCase(BaseModel):
    audit_score: int = Field(ge=0, le=100)
    verified_signal_pct: int = Field(ge=0, le=100)
    rejected_noise_pct: int = Field(ge=0, le=100)
    flagged_claims: List[ClaimItem]
    quarantined_items: List[EvidencePassage]
    status: str


class JudgeVerdict(BaseModel):
    beat_probability: int = Field(ge=0, le=100)
    confidence_band: int = Field(ge=1, le=20)
    brier_score: float = Field(ge=0.0, le=1.0)
    confidence_label: str
    summary_en: str
    summary_ta: str
    disclaimer: str = (
        "Educational research assessment only — not a guaranteed outcome or investment recommendation."
    )


class FeatureAttribution(BaseModel):
    feature_name: str
    weight: float
    observed_value: str
    marginal_contribution: str


class CalibrationPoint(BaseModel):
    predicted_pct: int
    actual_pct: int


class ForecastResult(BaseModel):
    company_id: str
    horizon_weeks: int = 4
    outcome_definition: str
    probability_pct: int
    brier_score: float
    calibration_accuracy_pct: float
    resolved_theses_count: int
    calibration_curve: List[CalibrationPoint]
    feature_attributions: List[FeatureAttribution]


class PortfolioHolding(BaseModel):
    company_code: str
    sector: str
    proposed_weight_pct: float
    target_weight_pct: float
    risk_status: str
    reasoning: str


class StressScenario(BaseModel):
    name: str
    drawdown_pct: float
    within_limit: bool


class GuardrailLogEntry(BaseModel):
    rule_id: str
    message: str
    action: str


class PortfolioState(BaseModel):
    expected_sharpe: float
    max_drawdown_pct: float
    drawdown_limit_pct: float = 8.0
    single_stock_cap_pct: float = 10.0
    sector_cap_pct: float = 25.0
    allocated_pct: float
    holdings: List[PortfolioHolding]
    stress_scenarios: List[StressScenario]
    guardrail_logs: List[GuardrailLogEntry]


class ShockRequest(BaseModel):
    company_id: str = Field(default="A17", pattern=r"^[A-Za-z0-9_.\-]{2,20}$")
    feed_text: str = Field(min_length=5, max_length=500)


class ShockResult(BaseModel):
    company_id: str
    shock_type: str
    pre_prob: int
    post_prob: int
    delta_pct: int
    status_badge: str
    explanation: str
    firewall_blocked: bool
    isolated_payload: Optional[str] = None
    evidence_record: EvidencePassage
    updated_research: Optional["ResearchResponse"] = None


class ResearchResponse(BaseModel):
    company_id: str
    company_name: str
    sector: str
    bull: AgentCase
    bear: AgentCase
    skeptic: SkepticCase
    verdict: JudgeVerdict
    passages: List[EvidencePassage]
    forecast: ForecastResult
    portfolio: PortfolioState
    active_shock_banner: Optional[str] = None
