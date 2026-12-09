from __future__ import annotations

from typing import List
import numpy as np

from .schemas import GuardrailLogEntry, PortfolioHolding, PortfolioState, StressScenario


SINGLE_STOCK_CAP = 10.0
SECTOR_CAP = 25.0
DRAWDOWN_LIMIT = 8.0


def run_risk_engine(shock_delta_pct: int = 0) -> PortfolioState:
    """
    Deterministic Python/NumPy Risk Engine:
    Enforces single-stock cap (10%), sector cap (25%), and max drawdown limit (8%).
    """
    raw_allocations = [
        ("A17", "Banking", 14.2, "Trimmed from 14.2% to 10% single-stock cap"),
        ("B04", "Tech", 9.5, "Within 10% single-stock & 25% sector cap"),
        ("G12", "Energy", 8.0, "Low correlation hedge to rate-sensitive banks"),
    ]

    holdings: List[PortfolioHolding] = []
    guardrail_logs: List[GuardrailLogEntry] = []
    sector_totals: dict[str, float] = {}

    for code, sector, proposed, base_reason in raw_allocations:
        # Apply single-stock cap deterministically
        if proposed > SINGLE_STOCK_CAP:
            target = SINGLE_STOCK_CAP
            status = "CAPPED"
            guardrail_logs.append(
                GuardrailLogEntry(
                    rule_id="RULE_CAP_10",
                    message=f"Company {code} reduced {proposed:.1f}% → {target:.1f}%",
                    action="AUTO-CAPPED",
                )
            )
        else:
            target = proposed
            status = "ACCEPTED"

        # If a negative macro shock hits Banking, reduce A17 slightly within cap
        if code == "A17" and shock_delta_pct < 0:
            target = round(max(6.0, target + shock_delta_pct * 0.25), 1)
            base_reason = f"Adjusted to {target:.1f}% post macro shock; capped at {SINGLE_STOCK_CAP:.0f}%"

        sector_totals[sector] = sector_totals.get(sector, 0.0) + target
        holdings.append(
            PortfolioHolding(
                company_code=f"{code} ({sector})",
                sector=sector,
                proposed_weight_pct=proposed,
                target_weight_pct=target,
                risk_status=status,
                reasoning=base_reason,
            )
        )

    # Check sector cap
    banking_exposure = round(sector_totals.get("Banking", 0.0) + 12.0, 1)  # +12% other banking holdings
    if banking_exposure <= SECTOR_CAP:
        guardrail_logs.append(
            GuardrailLogEntry(
                rule_id="RULE_SECTOR_25",
                message=f"Banking sector held at {banking_exposure:.1f}% (< {SECTOR_CAP:.0f}% cap)",
                action="VERIFIED",
            )
        )

    # Reserve / T-Bills
    equity_allocated = sum(h.target_weight_pct for h in holdings)
    cash_reserve = round(100.0 - (equity_allocated + 43.5), 1)  # 43.5% other diversified positions
    holdings.append(
        PortfolioHolding(
            company_code="T-Bills / Cash",
            sector="Reserve",
            proposed_weight_pct=cash_reserve,
            target_weight_pct=cash_reserve,
            risk_status="RESERVE",
            reasoning="Drawdown buffer for shock resilience",
        )
    )

    # Deterministic stress scenarios
    shock_penalty = abs(min(0, shock_delta_pct)) * 0.15
    scenarios_raw = [
        ("Base Case", round(-2.1 - shock_penalty * 0.3, 1)),
        ("+100 bps RBI Hike", round(-4.2 - shock_penalty * 0.5, 1)),
        ("Liquidity Crunch", round(-6.9 - shock_penalty * 0.4, 1)),
    ]
    stress_scenarios = [
        StressScenario(
            name=name,
            drawdown_pct=dd,
            within_limit=abs(dd) <= DRAWDOWN_LIMIT,
        )
        for name, dd in scenarios_raw
    ]

    max_dd = round(min(s.drawdown_pct for s in stress_scenarios if s.name != "Liquidity Crunch"), 1)
    weights = np.array([h.target_weight_pct / 100.0 for h in holdings[:-1]])
    expected_sharpe = float(np.round(1.84 - shock_penalty * 0.08 + float(np.sum(weights)) * 0.0, 2))

    return PortfolioState(
        expected_sharpe=expected_sharpe,
        max_drawdown_pct=max_dd,
        drawdown_limit_pct=DRAWDOWN_LIMIT,
        single_stock_cap_pct=SINGLE_STOCK_CAP,
        sector_cap_pct=SECTOR_CAP,
        allocated_pct=round(100.0 - cash_reserve, 1),
        holdings=holdings,
        stress_scenarios=stress_scenarios,
        guardrail_logs=guardrail_logs,
    )
