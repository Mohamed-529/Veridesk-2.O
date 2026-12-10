import React from "react";
import { ArrowRight, ShieldCheck } from "lucide-react";

export type FolioTabId = "crime-board" | "risk-lab" | "shock-audit" | "forecast-lab";

interface LandingHomeProps {
  onEnterDesk: (initialTab?: FolioTabId) => void;
}

const COLONNADE_IMG =
  "https://lh3.googleusercontent.com/aida/ALJJyrC6g9zjEhQAK6Jv3x47ZsOSh645W8xYYOFSlj8TtZ61uMZHWbWMK1BSy6yXVcu48lmQbIlIcoeab22vzeAvUB5niRVoXO6PV0nC7MMx4qw4pUcMg9H5dXYDl3iyqq30DEytiGGScdhoaq5t572v82WS3-vxn_TCVfRgNw0o9vhV6-quSUdSrv3bfxnRRNCo-NKc7a0yT_D84_0Z7QQow1aroIt52khM1XbljzAHbzQ5SMqJYm_dm2j8jhPDDHVV";

const SCULPTURE_IMG =
  "https://lh3.googleusercontent.com/aida/ALJJyrBBR5cbURswkCUMBWykcO4KYBip_QjcpoV_zMkgT6_fu6__8BbSBUGIggztAx7ssM-7-RiJyWCrNSSjDaQi68z7dg05wWRz0hzf7dYzkkhKAaRyujCMlaBpjeLrC3PauI5kiApt_EeOdH_yOefyBryY6qnM1XyXb6Dksb6wNxZ6sxrhADRDqXERUwl3YeNyigx5sR9VOYy273L3WxNDIc8k3Yja-P4hnvWgPzjBDZSxR7oeWllNTWlU6KTCg-Qr";

const FOLIOS: { id: FolioTabId; code: string; title: string }[] = [
  { id: "crime-board", code: "FOLIO 01", title: "Courtroom Debate" },
  { id: "risk-lab", code: "FOLIO 02", title: "Risk & Portfolio Lab" },
  { id: "shock-audit", code: "FOLIO 03", title: "Market Shock Simulator" },
  { id: "forecast-lab", code: "FOLIO 04", title: "Forecast Calibration" },
];

export const LandingHome: React.FC<LandingHomeProps> = ({ onEnterDesk }) => {
  return (
    <div className="min-h-screen bg-sage text-ink font-sans antialiased relative overflow-x-hidden">
      {/* Oversized Typographic Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed -bottom-12 -left-8 font-serif font-bold text-[280px] leading-none text-ink opacity-[0.04] tracking-tighter z-0"
      >
        2.0
      </div>

      <div className="relative z-10 min-h-screen flex flex-col justify-between p-6 lg:p-10 gap-8 max-w-[1440px] mx-auto animate-panel">
        {/* GRAND EDITORIAL MASTHEAD */}
        <header className="border-y-2 border-ink py-3 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 font-mono text-xs uppercase tracking-widest text-ink">
            <span className="font-bold">VOL. II · NO. 04</span>
            <span>DECEMBER 2026</span>
          </div>

          <div className="font-serif font-bold text-2xl tracking-tight text-burgundy">
            VERIDESK AI
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider px-2.5 py-1 border border-ink bg-cream text-ink">
              <ShieldCheck className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
              <span>FIREWALL: ACTIVE</span>
            </span>
          </div>
        </header>

        {/* AVANT-GARDE HERO BROADSHEET */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1">
          {/* Left Asymmetric Editorial Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8 py-4">
            <div className="flex flex-col gap-5">
              <span className="font-mono text-xs uppercase tracking-widest text-burgundy font-bold">
                INSTITUTIONAL RESEARCH JOURNAL
              </span>

              <h1 className="font-serif font-bold text-6xl lg:text-8xl text-ink leading-none tracking-tight text-balance">
                Evidence
                <br />
                <span className="italic font-normal text-burgundy">Before</span>
                <br />
                Conviction.
              </h1>

              <p className="font-sans text-lg text-ink max-w-md leading-relaxed">
                Adversarial AI deliberation. Audited filings. Calibrated probability.
              </p>
            </div>

            {/* Primary Deep Burgundy CTA + Broadsheet Strip */}
            <div className="flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={() => onEnterDesk("crime-board")}
                className="inline-flex items-center gap-4 px-8 py-4 bg-burgundy text-cream border-2 border-ink font-mono text-sm font-bold uppercase tracking-widest hover:bg-burgundy-hover transition-colors cursor-pointer"
              >
                <span>ENTER RESEARCH DESK</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <div className="flex flex-col font-mono text-xs text-ink">
                <span className="font-bold">ACTIVE CASE: #VD-A17</span>
                <span>BRIER 0.142 · ZERO-TRUST VERIFIED</span>
              </div>
            </div>

            {/* Architectural Colonnade Strip */}
            <div className="border border-ink bg-cream p-2 hidden lg:block">
              <div className="relative h-28 overflow-hidden border border-ink bg-cream-muted">
                <img
                  src={COLONNADE_IMG}
                  alt="Neoclassical financial exchange colonnade in monochrome and burgundy duotone"
                  className="w-full h-full object-cover grayscale contrast-125"
                />
                <div className="absolute inset-0 bg-burgundy opacity-15 mix-blend-multiply" />
              </div>
            </div>
          </div>

          {/* Right Geometric Framed Sculpture + Layered Overlapping Cream Card (5 cols) */}
          <div className="lg:col-span-5 relative flex flex-col items-end justify-center py-4">
            <div className="w-full max-w-md border-2 border-ink bg-cream p-3 relative">
              <div className="relative aspect-[3/4] overflow-hidden border border-ink bg-ink">
                <img
                  src={SCULPTURE_IMG}
                  alt="Brutalist marble and dark bronze equilibrium sculpture"
                  className="w-full h-full object-cover contrast-125"
                />
                <div className="absolute inset-0 bg-burgundy opacity-15 mix-blend-multiply" />
              </div>

              <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-6 lg:-left-10 bg-cream border-2 border-ink p-5 w-full lg:w-72 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-ink pb-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-burgundy">
                    LATEST VERDICT
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">DOC_104:P19</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif font-bold text-4xl text-burgundy tabular-nums">62%</span>
                  <span className="font-mono text-xs font-bold text-ink">±4% BEAT INDEX</span>
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  1 QUARANTINED RUMOUR · 0.04 TRUST
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* FULL-PAGE BROADSHEET INDEX (4 Editions) */}
        <nav
          aria-label="Broadsheet Editions"
          className="border-t-2 border-ink pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {FOLIOS.map((folio) => (
            <button
              key={folio.id}
              type="button"
              onClick={() => onEnterDesk(folio.id)}
              className="group bg-cream border border-ink p-4 flex flex-col justify-between gap-2 hover:bg-burgundy hover:text-cream transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center justify-between w-full font-mono text-xs">
                <span className="font-bold text-burgundy group-hover:text-cream">{folio.code}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <span className="font-serif font-bold text-lg tracking-tight">{folio.title}</span>
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
};
