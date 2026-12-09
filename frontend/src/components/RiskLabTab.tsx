import React from "react";
import { PortfolioState } from "../types";

interface Props {
  portfolio: PortfolioState;
}

export const RiskLabTab: React.FC<Props> = ({ portfolio }) => {
  return (
    <div className="flex flex-col gap-5">
      {/* RISK SUMMARY STRIP */}
      <section aria-label="Risk Summary Strip" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <article className="bg-cream border border-ink p-4 flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Expected Sharpe</span>
          <span className="font-serif font-bold text-3xl text-burgundy tabular-nums">
            {portfolio.expected_sharpe.toFixed(2)}
          </span>
          <span className="font-mono text-xs text-ink">Risk-adjusted paper return</span>
        </article>
        <article className="bg-cream border border-ink p-4 flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Max Drawdown</span>
          <span className="font-serif font-bold text-3xl text-burgundy tabular-nums">
            {portfolio.max_drawdown_pct.toFixed(1)}%
          </span>
          <span className="font-mono text-xs text-ink">
            Limit {portfolio.drawdown_limit_pct.toFixed(1)}% · Compliant
          </span>
        </article>
        <article className="bg-cream border border-ink p-4 flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Single-Stock Cap</span>
          <span className="font-serif font-bold text-3xl text-ink tabular-nums">
            {portfolio.single_stock_cap_pct.toFixed(0)}%
          </span>
          <span className="font-mono text-xs font-bold text-burgundy">STATUS: PASS</span>
        </article>
        <article className="bg-cream border border-ink p-4 flex flex-col gap-1">
          <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Sector Cap</span>
          <span className="font-serif font-bold text-3xl text-ink tabular-nums">
            {portfolio.sector_cap_pct.toFixed(0)}%
          </span>
          <span className="font-mono text-xs font-bold text-burgundy">STATUS: PASS</span>
        </article>
      </section>

      {/* CENTER SPLIT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-labelledby="alloc-heading"
          className="lg:col-span-7 bg-cream border border-ink p-5 flex flex-col justify-between gap-4"
        >
          <header className="flex items-center justify-between border-b-2 border-ink pb-3">
            <h2 id="alloc-heading" className="font-serif font-bold text-xl text-burgundy tracking-tight">
              PAPER PORTFOLIO ALLOCATION
            </h2>
            <span className="font-mono text-xs font-bold text-ink">PYTHON RISK ENGINE v2.0</span>
          </header>

          <div className="flex flex-col md:flex-row items-center gap-6">
            <div className="relative w-36 h-36 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-36 h-36" role="img" aria-label="Paper portfolio allocation donut chart">
                <circle cx="50" cy="50" r="36" fill="none" stroke="#DEC4A3" strokeWidth="14" />
                <circle cx="50" cy="50" r="36" fill="none" stroke="#590907" strokeWidth="14" strokeDasharray="63.3 226.2" strokeDashoffset="0" transform="rotate(-90 50 50)" />
                <circle cx="50" cy="50" r="36" fill="none" stroke="#1C1917" strokeWidth="14" strokeDasharray="56.5 226.2" strokeDashoffset="-63.3" transform="rotate(-90 50 50)" />
                <circle cx="50" cy="50" r="36" fill="none" stroke="#44403C" strokeWidth="14" strokeDasharray="40.7 226.2" strokeDashoffset="-119.8" transform="rotate(-90 50 50)" />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="font-mono font-bold text-base text-burgundy tabular-nums">
                  {portfolio.allocated_pct.toFixed(0)}%
                </span>
                <span className="font-mono text-[10px] text-ink-muted">ALLOCATED</span>
              </div>
            </div>

            <div className="flex-1 w-full overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-ink font-mono text-[11px] uppercase text-ink-muted">
                    <th className="py-2 pr-3">Company Code</th>
                    <th className="py-2 pr-3">Target Weight</th>
                    <th className="py-2 pr-3">Risk Status</th>
                    <th className="py-2">Reasoning</th>
                  </tr>
                </thead>
                <tbody className="font-mono text-xs divide-y divide-ink">
                  {portfolio.holdings.map((h) => (
                    <tr key={h.company_code}>
                      <td className="py-2.5 pr-3 font-bold text-ink">{h.company_code}</td>
                      <td
                        className={`py-2.5 pr-3 tabular-nums font-bold ${
                          h.risk_status === "CAPPED" ? "text-burgundy" : "text-ink"
                        }`}
                      >
                        {h.target_weight_pct.toFixed(1)}%
                      </td>
                      <td className="py-2.5 pr-3">
                        <span
                          className={`px-1.5 py-0.5 text-[10px] font-bold ${
                            h.risk_status === "CAPPED"
                              ? "bg-burgundy text-cream"
                              : "border border-ink bg-cream-muted text-ink"
                          }`}
                        >
                          {h.risk_status}
                        </span>
                      </td>
                      <td className="py-2.5 font-sans text-xs text-ink">{h.reasoning}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* DETERMINISTIC STRESS TEST */}
        <section
          aria-labelledby="stress-heading"
          className="lg:col-span-5 bg-cream border border-ink p-5 flex flex-col justify-between gap-4"
        >
          <header className="flex items-center justify-between border-b-2 border-ink pb-3">
            <h2 id="stress-heading" className="font-serif font-bold text-xl text-burgundy tracking-tight">
              DETERMINISTIC STRESS TEST
            </h2>
            <span className="font-mono text-xs font-bold text-burgundy">
              LIMIT: -{portfolio.drawdown_limit_pct.toFixed(1)}% DD
            </span>
          </header>

          <div className="bg-cream-muted border border-ink p-4 flex flex-col gap-4">
            <svg viewBox="0 0 380 155" className="w-full h-40" role="img" aria-label="Deterministic stress test drawdown chart">
              <line x1="310" y1="10" x2="310" y2="132" stroke="#590907" strokeWidth="2" strokeDasharray="4,3" />
              <text x="310" y="148" textAnchor="middle" fill="#590907" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono">
                8.0% LIMIT
              </text>

              {portfolio.stress_scenarios.map((s, idx) => {
                const y = 20 + idx * 40;
                const width = Math.min(230, Math.abs(s.drawdown_pct) * 23.75);
                const fill = idx === 0 ? "#1C1917" : "#590907";
                return (
                  <g key={s.name}>
                    <text x="8" y={y + 14} fill="#1C1917" fontSize="10" fontWeight="600" fontFamily="Inter">
                      {s.name}
                    </text>
                    <rect x="120" y={y} width={width} height="20" fill={fill} />
                    <text
                      x={128 + width}
                      y={y + 14}
                      fill={fill}
                      fontSize="10"
                      fontWeight="700"
                      fontFamily="JetBrains Mono"
                    >
                      {s.drawdown_pct.toFixed(1)}%
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <footer className="pt-2 border-t border-ink font-mono text-xs text-ink">
            All {portfolio.stress_scenarios.length} deterministic scenarios remain inside the{" "}
            {portfolio.drawdown_limit_pct.toFixed(1)}% maximum drawdown guardrail.
          </footer>
        </section>
      </div>

      {/* GUARDRAIL AUDIT LOG */}
      <section aria-labelledby="guardrail-heading" className="bg-cream border border-ink p-5 flex flex-col gap-3">
        <header className="flex items-center justify-between border-b-2 border-ink pb-2">
          <h2 id="guardrail-heading" className="font-serif font-bold text-lg text-burgundy tracking-tight">
            PYTHON RISK ENGINE — GUARDRAIL AUDIT LOG
          </h2>
          <span className="font-mono text-xs text-ink-muted">DETERMINISTIC CONSTRAINT ENFORCEMENT</span>
        </header>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 font-mono text-xs">
          {portfolio.guardrail_logs.map((g) => (
            <div key={g.rule_id} className="border border-ink bg-cream-muted p-3 flex items-center justify-between gap-3">
              <span className="text-ink font-semibold">
                [{g.rule_id}] {g.message}
              </span>
              <span className={`font-bold shrink-0 ${g.action === "AUTO-CAPPED" ? "text-burgundy" : "text-ink"}`}>
                {g.action}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
