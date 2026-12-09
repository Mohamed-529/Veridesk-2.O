export type TrustStatus =
  | "VERIFIED"
  | "UNVERIFIED NOISE"
  | "QUARANTINED INJECTION"
  | "QUARANTINED RUMOUR";

export interface EvidencePassage {
  passage_id: string;
  document_id: string;
  company_id: string;
  source_type: string;
  event_time: string;
  text: string;
  content_hash: string;
  trust_status: TrustStatus;
  trust_score: number;
  quarantine_reason?: string | null;
  isolated_payload?: string | null;
}

export interface ClaimItem {
  claim_id: string;
  headline: string;
  detail: string;
  passage_id: string;
  quote: string;
  confidence: number;
  verified: boolean;
  verification_note: string;
}

export interface AgentCase {
  role: string;
  score: number;
  rebuttal_target: string;
  rebuttal_summary: string;
  claims: ClaimItem[];
  status: string;
  verified_count: number;
  total_count: number;
}

export interface SkepticCase {
  audit_score: number;
  verified_signal_pct: number;
  rejected_noise_pct: number;
  flagged_claims: ClaimItem[];
  quarantined_items: EvidencePassage[];
  status: string;
}

export interface JudgeVerdict {
  beat_probability: number;
  confidence_band: number;
  brier_score: number;
  confidence_label: string;
  summary_en: string;
  summary_ta: string;
  disclaimer: string;
}

export interface FeatureAttribution {
  feature_name: string;
  weight: number;
  observed_value: string;
  marginal_contribution: string;
}

export interface CalibrationPoint {
  predicted_pct: number;
  actual_pct: number;
}

export interface ForecastResult {
  company_id: string;
  horizon_weeks: number;
  outcome_definition: string;
  probability_pct: number;
  brier_score: number;
  calibration_accuracy_pct: number;
  resolved_theses_count: number;
  calibration_curve: CalibrationPoint[];
  feature_attributions: FeatureAttribution[];
}

export interface PortfolioHolding {
  company_code: string;
  sector: string;
  proposed_weight_pct: number;
  target_weight_pct: number;
  risk_status: string;
  reasoning: string;
}

export interface StressScenario {
  name: string;
  drawdown_pct: number;
  within_limit: boolean;
}

export interface GuardrailLogEntry {
  rule_id: string;
  message: string;
  action: string;
}

export interface PortfolioState {
  expected_sharpe: number;
  max_drawdown_pct: number;
  drawdown_limit_pct: number;
  single_stock_cap_pct: number;
  sector_cap_pct: number;
  allocated_pct: number;
  holdings: PortfolioHolding[];
  stress_scenarios: StressScenario[];
  guardrail_logs: GuardrailLogEntry[];
}

export interface ResearchResponse {
  company_id: string;
  company_name: string;
  sector: string;
  bull: AgentCase;
  bear: AgentCase;
  skeptic: SkepticCase;
  verdict: JudgeVerdict;
  passages: EvidencePassage[];
  forecast: ForecastResult;
  portfolio: PortfolioState;
  active_shock_banner?: string | null;
}

export interface ShockResult {
  company_id: string;
  shock_type: string;
  pre_prob: number;
  post_prob: number;
  delta_pct: number;
  status_badge: string;
  explanation: string;
  firewall_blocked: boolean;
  isolated_payload?: string | null;
  evidence_record: EvidencePassage;
  updated_research?: ResearchResponse | null;
}
