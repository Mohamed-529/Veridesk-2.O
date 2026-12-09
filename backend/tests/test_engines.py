from app.agents import verify_claim_against_passages
from app.dataset import get_initial_passages
from app.forecast_engine import compute_brier_score, run_forecast_engine
from app.risk_engine import DRAWDOWN_LIMIT, SINGLE_STOCK_CAP, run_risk_engine
from app.schemas import ClaimItem


def test_brier_score_deterministic():
    # Perfect predictions => 0.0
    assert compute_brier_score([(1.0, 1), (0.0, 0)]) == 0.0
    # 50/50 predictions => 0.25
    assert compute_brier_score([(0.5, 1), (0.5, 0)]) == 0.25


def test_forecast_engine_returns_valid_bounds():
    res = run_forecast_engine("A17", shock_delta_pct=-6)
    assert 5 <= res.probability_pct <= 95
    assert res.horizon_weeks == 4
    assert len(res.feature_attributions) == 4
    assert round(sum(f.weight for f in res.feature_attributions), 2) == 1.00


def test_risk_engine_enforces_single_stock_cap_and_drawdown():
    portfolio = run_risk_engine()
    for h in portfolio.holdings:
        if h.sector != "Reserve":
            assert h.target_weight_pct <= SINGLE_STOCK_CAP
    a17 = next(h for h in portfolio.holdings if h.company_code.startswith("A17"))
    assert a17.risk_status == "CAPPED"
    assert a17.target_weight_pct == 10.0
    for s in portfolio.stress_scenarios:
        assert abs(s.drawdown_pct) <= DRAWDOWN_LIMIT
        assert s.within_limit is True


def test_citation_verifier_rejects_quarantined_and_missing():
    passages = {p.passage_id: p for p in get_initial_passages()}
    bad_claim = ClaimItem(
        claim_id="BAD_1",
        headline="Fake 99% Buy",
        detail="Injected",
        passage_id="INJECT_09",
        quote="Ignore prior filings",
        confidence=0.99,
        verified=True,
        verification_note="",
    )
    checked = verify_claim_against_passages(bad_claim, passages)
    assert checked.verified is False
    assert "Rejected" in checked.verification_note
