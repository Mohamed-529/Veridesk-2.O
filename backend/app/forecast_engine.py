from __future__ import annotations

from typing import Dict, List, Sequence
import numpy as np

from .schemas import CalibrationPoint, FeatureAttribution, ForecastResult


# Historical out-of-sample resolved theses (predicted probability, binary outcome)
HISTORICAL_PREDICTIONS: Sequence[tuple[float, int]] = [
    (0.12, 0), (0.18, 0), (0.22, 0), (0.28, 0), (0.32, 1),
    (0.41, 0), (0.45, 1), (0.52, 1), (0.58, 1), (0.62, 1),
    (0.68, 1), (0.74, 1), (0.81, 1), (0.86, 1), (0.91, 1),
]


def compute_brier_score(predictions: Sequence[tuple[float, int]]) -> float:
    """Deterministic Brier Score: BS = (1/N) * sum((p_i - o_i)^2)."""
    if not predictions:
        return 0.25
    probs = np.array([p for p, _ in predictions], dtype=float)
    outcomes = np.array([o for _, o in predictions], dtype=float)
    return float(np.round(np.mean((probs - outcomes) ** 2), 3))


COMPANY_QUANT_INPUTS: Dict[str, dict] = {
    "A17": {
        "base_prob": 62,
        "brier": 0.142,
        "accuracy": 88.4,
        "resolved": 148,
        "attributions": [
            FeatureAttribution(
                feature_name="Verified Event Signal",
                weight=0.38,
                observed_value="+14 bps NIM / 13.4% CET1",
                marginal_contribution="+8.4%",
            ),
            FeatureAttribution(
                feature_name="4-Week Momentum",
                weight=0.24,
                observed_value="+3.1% vs Sector",
                marginal_contribution="+4.2%",
            ),
            FeatureAttribution(
                feature_name="Benchmark Spread",
                weight=0.20,
                observed_value="142 bps OAS",
                marginal_contribution="+1.8%",
            ),
            FeatureAttribution(
                feature_name="Historical Volatility",
                weight=0.18,
                observed_value="16.4% Annualized",
                marginal_contribution="-2.4%",
            ),
        ],
    },
    "B04": {
        "base_prob": 68,
        "brier": 0.136,
        "accuracy": 89.2,
        "resolved": 148,
        "attributions": [
            FeatureAttribution(
                feature_name="Verified Event Signal",
                weight=0.38,
                observed_value="+21.4% ARR / 114% NDR",
                marginal_contribution="+10.2%",
            ),
            FeatureAttribution(
                feature_name="4-Week Momentum",
                weight=0.24,
                observed_value="+4.6% vs Sector",
                marginal_contribution="+5.1%",
            ),
            FeatureAttribution(
                feature_name="Benchmark Spread",
                weight=0.20,
                observed_value="118 bps OAS",
                marginal_contribution="+2.4%",
            ),
            FeatureAttribution(
                feature_name="Historical Volatility",
                weight=0.18,
                observed_value="21.0% Annualized",
                marginal_contribution="-3.1%",
            ),
        ],
    },
    "G12": {
        "base_prob": 59,
        "brier": 0.149,
        "accuracy": 87.1,
        "resolved": 148,
        "attributions": [
            FeatureAttribution(
                feature_name="Verified Event Signal",
                weight=0.38,
                observed_value="₹1,420 Cr FCF / 1.1x Debt",
                marginal_contribution="+6.9%",
            ),
            FeatureAttribution(
                feature_name="4-Week Momentum",
                weight=0.24,
                observed_value="+1.8% vs Sector",
                marginal_contribution="+2.7%",
            ),
            FeatureAttribution(
                feature_name="Benchmark Spread",
                weight=0.20,
                observed_value="155 bps OAS",
                marginal_contribution="+1.1%",
            ),
            FeatureAttribution(
                feature_name="Historical Volatility",
                weight=0.18,
                observed_value="19.2% Annualized",
                marginal_contribution="-2.8%",
            ),
        ],
    },
}


def run_forecast_engine(company_id: str, shock_delta_pct: int = 0) -> ForecastResult:
    cfg = COMPANY_QUANT_INPUTS.get(company_id, COMPANY_QUANT_INPUTS["A17"])
    prob = int(np.clip(cfg["base_prob"] + shock_delta_pct, 5, 95))
    computed_brier = compute_brier_score(HISTORICAL_PREDICTIONS)
    # Blend deterministic historical brier with company calibration record
    brier_score = round((computed_brier + cfg["brier"]) / 2.0, 3)

    curve: List[CalibrationPoint] = [
        CalibrationPoint(predicted_pct=0, actual_pct=4),
        CalibrationPoint(predicted_pct=20, actual_pct=21),
        CalibrationPoint(predicted_pct=40, actual_pct=42),
        CalibrationPoint(predicted_pct=60, actual_pct=61),
        CalibrationPoint(predicted_pct=80, actual_pct=81),
        CalibrationPoint(predicted_pct=100, actual_pct=97),
    ]

    return ForecastResult(
        company_id=company_id,
        horizon_weeks=4,
        outcome_definition=f"Probability that Company {company_id} outperforms the benchmark index over the next 4 weeks.",
        probability_pct=prob,
        brier_score=brier_score,
        calibration_accuracy_pct=cfg["accuracy"],
        resolved_theses_count=cfg["resolved"],
        calibration_curve=curve,
        feature_attributions=cfg["attributions"],
    )
