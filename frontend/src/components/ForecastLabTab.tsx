import React from "react";
import { ForecastResult } from "../types";

interface Props {
  forecast: ForecastResult;
}

export const ForecastLabTab: React.FC<Props> = ({ forecast }) => {
  // Map calibration points (0..100) to SVG coords (x: 60..720, y: 180..20)
  const points = forecast.calibration_curve.map((pt) => {
    const x = 60 + (pt.predicted_pct / 100) * 660;
    const y = 180 - (pt.actual_pct / 100) * 160;
    return { x, y, ...pt };
  });
  const polylineStr = points.map((p) => `${p.x.toFixed(0)},${p.y.toFixed(0)}`).join(" ");

  return (
    <div className="flex flex-col gap-5">
      {/* TOP METRIC BANNER */}
      <section aria-label="Forecast Calibration Metrics" className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <article className="bg-burgundy text-cream border border-ink p-5 flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wider text-cream-muted">
            Historical Rolling Brier Score
          </span>
          <span className="font-serif font-bold text-4xl text-cream tabular-nums">
            {forecast.brier_score.toFixed(3)}
          </span>
          <span className="font-mono text-xs text-cream-muted">0.000 Ideal · 0.250 Random Guess</span>
        </article>
        <article className="bg-cream border border-ink p-5 flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Calibration Accuracy</span>
          <span className="font-serif font-bold text-4xl text-burgundy tabular-nums">
            {forecast.calibration_accuracy_pct.toFixed(1)}%
          </span>
          <span className="font-mono text-xs text-ink">
            Across {forecast.resolved_theses_count} resolved institutional theses
          </span>
        </article>
        <article className="bg-cream border border-ink p-5 flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Forecast Horizon</span>
          <span className="font-serif font-bold text-4xl text-ink tabular-nums">
            {forecast.horizon_weeks} Weeks
          </span>
          <span className="font-mono text-xs text-ink">{forecast.outcome_definition}</span>
        </article>
      </section>

      {/* CALIBRATION CURVE */}
      <section aria-labelledby="calib-heading" className="bg-cream border border-ink p-5 flex flex-col gap-4">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-ink pb-3">
          <div>
            <h2 id="calib-heading" className="font-serif font-bold text-xl text-burgundy tracking-tight">
              CALIBRATION CURVE — PREDICTED VS. ACTUAL OUTCOME FREQUENCY
            </h2>
            <p className="font-mono text-xs text-ink-muted mt-0.5">
              Measures whether events assigned a 60% probability actually occur ~60% of the time.
            </p>
          </div>
          <div className="flex items-center gap-4 font-mono text-xs">
            <span className="text-ink-muted">--- Perfect Calibration</span>
            <span className="font-bold text-burgundy">● VeriDesk AI 2.0</span>
          </div>
        </header>

        <div className="bg-cream-muted border border-ink p-4">
          <svg
            viewBox="0 0 760 220"
            className="w-full h-56"
            role="img"
            aria-label="Calibration curve comparing predicted probability to actual outcome frequency"
          >
            <line x1="60" y1="20" x2="60" y2="180" stroke="#1C1917" strokeWidth="1.5" />
            <line x1="60" y1="180" x2="720" y2="180" stroke="#1C1917" strokeWidth="1.5" />
            <line x1="60" y1="100" x2="720" y2="100" stroke="#A5A79B" strokeDasharray="3,3" strokeWidth="1" />
            <line x1="60" y1="20" x2="720" y2="20" stroke="#A5A79B" strokeDasharray="3,3" strokeWidth="1" />

            <line x1="60" y1="180" x2="720" y2="20" stroke="#44403C" strokeDasharray="5,5" strokeWidth="1.8" />

            <polyline fill="none" stroke="#590907" strokeWidth="3" points={polylineStr} />
            {points.map((p) => (
              <circle key={p.predicted_pct} cx={p.x} cy={p.y} r="5" fill="#590907" />
            ))}

            <text x="48" y="184" textAnchor="end" fill="#1C1917" fontSize="11" fontFamily="JetBrains Mono">
              0%
            </text>
            <text x="48" y="104" textAnchor="end" fill="#1C1917" fontSize="11" fontFamily="JetBrains Mono">
              50%
            </text>
            <text x="48" y="24" textAnchor="end" fill="#1C1917" fontSize="11" fontFamily="JetBrains Mono">
              100%
            </text>
            <text x="60" y="202" textAnchor="middle" fill="#1C1917" fontSize="11" fontFamily="JetBrains Mono">
              0%
            </text>
            <text x="390" y="202" textAnchor="middle" fill="#1C1917" fontSize="11" fontFamily="JetBrains Mono">
              50% Predicted Probability
            </text>
            <text x="720" y="202" textAnchor="middle" fill="#1C1917" fontSize="11" fontFamily="JetBrains Mono">
              100%
            </text>
          </svg>
        </div>
      </section>

      {/* FEATURE ATTRIBUTION TABLE */}
      <section aria-labelledby="attr-heading" className="bg-cream border border-ink p-5 flex flex-col gap-3">
        <header className="flex items-center justify-between border-b-2 border-ink pb-2">
          <h2 id="attr-heading" className="font-serif font-bold text-xl text-burgundy tracking-tight">
            QUANTITATIVE FEATURE ATTRIBUTION
          </h2>
          <span className="font-mono text-xs text-ink-muted">MATHEMATICAL MODEL WEIGHTS (SUM = 1.00)</span>
        </header>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b-2 border-ink font-mono text-[11px] uppercase text-ink-muted">
                <th className="py-2 pr-4">Quantitative Input</th>
                <th className="py-2 pr-4">Model Weight</th>
                <th className="py-2 pr-4">Observed Value</th>
                <th className="py-2">Marginal Contribution</th>
              </tr>
            </thead>
            <tbody className="font-mono text-xs divide-y divide-ink">
              {forecast.feature_attributions.map((row, idx) => (
                <tr key={row.feature_name}>
                  <td className="py-2.5 pr-4 font-bold text-ink">{row.feature_name}</td>
                  <td
                    className={`py-2.5 pr-4 font-bold tabular-nums ${
                      idx === 0 ? "text-burgundy" : "text-ink"
                    }`}
                  >
                    {row.weight.toFixed(2)}
                  </td>
                  <td className="py-2.5 pr-4 text-ink">{row.observed_value}</td>
                  <td
                    className={`py-2.5 font-bold tabular-nums ${
                      row.marginal_contribution.startsWith("-") || idx === 0
                        ? "text-burgundy"
                        : "text-ink"
                    }`}
                  >
                    {row.marginal_contribution}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
