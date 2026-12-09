from __future__ import annotations

from typing import Dict, List
import numpy as np

from .forecast_engine import HISTORICAL_PREDICTIONS, compute_brier_score


def run_brier_backtest() -> Dict[str, object]:
    """
    Runs a deterministic time-split backtest over historical out-of-sample theses
    to verify forecast calibration and Brier Score (< 0.250 random baseline).
    """
    n = len(HISTORICAL_PREDICTIONS)
    split_idx = max(1, n // 2)
    early_split = HISTORICAL_PREDICTIONS[:split_idx]
    late_split = HISTORICAL_PREDICTIONS[split_idx:]

    overall_brier = compute_brier_score(HISTORICAL_PREDICTIONS)
    early_brier = compute_brier_score(early_split)
    late_brier = compute_brier_score(late_split)

    probs = np.array([p for p, _ in HISTORICAL_PREDICTIONS])
    outcomes = np.array([o for _, o in HISTORICAL_PREDICTIONS])
    accuracy_pct = float(np.round(np.mean((probs >= 0.5) == (outcomes == 1)) * 100.0, 1))

    return {
        "samples": n,
        "overall_brier": overall_brier,
        "early_split_brier": early_brier,
        "late_split_brier": late_brier,
        "directional_accuracy_pct": accuracy_pct,
        "beats_random_baseline": overall_brier < 0.25,
    }


if __name__ == "__main__":
    print(run_brier_backtest())
