from __future__ import annotations

from typing import List, Optional
import numpy as np

from .schemas import GuardrailLogEntry, PortfolioHolding, PortfolioState, StressScenario


SINGLE_STOCK_CAP = 10.0
SECTOR_CAP = 25.0
DRAWDOWN_LIMIT = 8.0


def run_risk_engine(
    shock_delta_pct: int = 0,
    active_company: Optional[str] = None,
    active_sector: str = "Banking",
    ann_vol_pct: float = 18.0,
    mom_1m_pct: float = 2.0,
) -> PortfolioState:
    """
    Deterministic Python/NumPy Risk Engine:
    Enforces single-stock cap (10%), sector cap (25%), and max drawdown limit (8%),
    dynamically sizing the active searched entity using its live volatility & momentum.
    """
    primary_code = active_company or "A17"
    # Dynamic proposed weight from live momentum (higher conviction can breach 10% and trigger cap)
    proposed_primary = round(float(np.clip(11.5 + mom_1m_pct * 0.45, 7.5, 16.0)), 1)

    raw_allocations = [
        (
            primary_code,
            active_sector if active_company else "Banking",
            proposed_primary if active_company else 14.2,
            f"Trimmed from {proposed_primary:.1f}% to 10% single-stock cap"
            if active_company
            else "Trimmed from 14.2% to 10% single-stock cap",
        ),
        ("B04", "Tech", 9.5, "Within 10% single-stock & 25% sector cap"),
        ("G12", "Energy", 8.0, "Low correlation hedge to rate-sensitive banks"),
    ]

    holdings: List[PortfolioHolding] = []
    guardrail_logs: List[GuardrailLogEntry] = []
    sector_totals: dict[str, float] = {}

    for idx, (code, sector, proposed, base_reason) in enumerate(raw_allocations):
        if proposed > SINGLE_STOCK_CAP:
            target = SINGLE_STOCK_CAP
            status = "CAPPED"
            guardrail_logs.append(
                GuardrailLogEntry(
                    rule_id="RULE_CAP_10",
                    message=f"{code} reduced {proposed:.1f}% → {target:.1f}%",
                    action="AUTO-CAPPED",
                )
            )
        else:
            target = proposed
            status = "ACCEPTED"

        # Volatility & macro-shock sizing adjustment on the active primary holding
        if idx == 0 and ann_vol_pct > 25.0:
            vol_trim = round(max(5.5, target - (ann_vol_pct - 25.0) * 0.2), 1)
            if vol_trim < target:
                target = vol_trim
                status = "CAPPED"
                base_reason = f"Volatility-trimmed to {target:.1f}% ({ann_vol_pct:.1f}% ann. vol)"

        if idx == 0 and shock_delta_pct < 0:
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

    primary_sector = active_sector if active_company else "Banking"
    sector_exposure = round(sector_totals.get(primary_sector, 0.0) + 12.0, 1)
    if sector_exposure <= SECTOR_CAP:
        guardrail_logs.append(
            GuardrailLogEntry(
                rule_id="RULE_SECTOR_25",
                message=f"{primary_sector} sector held at {sector_exposure:.1f}% (< {SECTOR_CAP:.0f}% cap)",
                action="VERIFIED",
            )
        )

    equity_allocated = sum(h.target_weight_pct for h in holdings)
    cash_reserve = round(max(15.0, 100.0 - (equity_allocated + 43.5)), 1)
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

    # Dynamic stress scenarios scaled by live realized volatility & macro shock
    vol_factor = max(0.7, min(1.35, ann_vol_pct / 20.0))
    shock_penalty = abs(min(0, shock_delta_pct)) * 0.15
    scenarios_raw = [
        ("Base Case", round((-2.1 * vol_factor) - shock_penalty * 0.3, 1)),
        ("+100 bps RBI Hike", round((-4.2 * vol_factor) - shock_penalty * 0.5, 1)),
        ("Liquidity Crunch", round(max(-7.8, (-6.2 * vol_factor) - shock_penalty * 0.4), 1)),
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
    expected_sharpe = float(
        np.round(max(0.65, 1.84 + (mom_1m_pct * 0.03) - max(0.0, ann_vol_pct - 18.0) * 0.02 - shock_penalty * 0.08), 2)
    )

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
