import React, { useRef } from "react";
import { ArrowDown, ArrowRight, ShieldCheck } from "lucide-react";
import { VeriDeskShowcase } from "./VeriDeskShowcase";

export type FolioTabId = "crime-board" | "risk-lab" | "shock-audit" | "forecast-lab";

interface LandingHomeProps {
  onEnterDesk: (initialTab?: FolioTabId) => void;
}

const COLONNADE_IMG = "/images/colonnade.jpg";

const SCULPTURE_IMG = "/images/sculpture.jpg";

const FOLIOS: { id: FolioTabId; code: string; title: string }[] = [
  { id: "crime-board", code: "FOLIO 01", title: "Courtroom Debate" },
  { id: "risk-lab", code: "FOLIO 02", title: "Risk & Portfolio Lab" },
  { id: "shock-audit", code: "FOLIO 03", title: "Market Shock Simulator" },
  { id: "forecast-lab", code: "FOLIO 04", title: "Forecast Calibration" },
];

export const LandingHome: React.FC<LandingHomeProps> = ({ onEnterDesk }) => {
  const showcaseRef = useRef<HTMLDivElement | null>(null);

  const scrollToDemo = () => {
    if (typeof showcaseRef.current?.scrollIntoView === "function") {
      showcaseRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] text-[#1C1917] font-sans antialiased relative overflow-x-hidden">
      {/* Subtle Film Grain Overlay */}
      <div className="film-grain pointer-events-none fixed inset-0 z-50" />

      {/* Oversized Typographic Watermark */}
      <div
        aria-hidden="true"
        className="pointer-events-none select-none fixed -bottom-12 -left-8 font-serif font-bold text-[280px] leading-none text-[#1C1917] opacity-[0.04] tracking-tighter z-0"
      >
        2.0
      </div>

      <div className="relative z-10 min-h-screen flex flex-col justify-between p-6 lg:p-10 gap-8 max-w-[1440px] mx-auto animate-panel">
        {/* GRAND EDITORIAL MASTHEAD */}
        <header className="border-y-2 border-[#1C1917] py-2.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/veridesk-owl.jpg"
              alt="VeriDesk AI Logo"
              className="w-14 h-14 object-contain mix-blend-multiply shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-serif font-bold text-3xl tracking-tight text-[#115E59] leading-none">
                VERIDESK AI
              </span>
              <span className="font-mono text-[10px] uppercase tracking-widest text-ink-muted mt-1">
                Zero-Trust Research Desk
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider px-2.5 py-1 border-2 border-[#1C1917] bg-[#FFFFFF] text-[#1C1917]">
              <ShieldCheck className="w-3.5 h-3.5 text-[#115E59]" aria-hidden="true" />
              <span>FIREWALL: ACTIVE</span>
            </span>
          </div>
        </header>

        {/* AVANT-GARDE HERO BROADSHEET */}
        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center flex-1">
          {/* Left Asymmetric Editorial Column (7 cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between gap-8 py-4">
            <div className="flex flex-col gap-5">
              <span className="font-mono text-xs uppercase tracking-widest text-[#115E59] font-bold">
                INSTITUTIONAL RESEARCH JOURNAL
              </span>

              <h1 className="font-serif font-bold text-6xl lg:text-8xl text-[#1C1917] leading-none tracking-tight text-balance">
                Evidence
                <br />
                <span className="italic font-normal text-[#115E59]">Before</span>
                <br />
                Conviction.
              </h1>

              <p className="font-sans text-lg text-[#1C1917] max-w-md leading-relaxed">
                Adversarial AI deliberation. Audited filings. Calibrated probability.
              </p>
            </div>

            {/* Primary Deep Peacock Teal CTA + Scroll to Live Demo */}
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onEnterDesk("crime-board")}
                className="inline-flex items-center gap-4 px-7 py-4 bg-[#115E59] text-white border-2 border-[#1C1917] font-mono text-sm font-bold uppercase tracking-widest hover:bg-[#0F4C48] transition-colors cursor-pointer"
              >
                <span>ENTER RESEARCH DESK</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={scrollToDemo}
                className="inline-flex items-center gap-2.5 px-5 py-4 bg-[#FFFFFF] text-[#1C1917] border-2 border-[#1C1917] font-mono text-xs font-bold uppercase tracking-widest hover:bg-[#FAF6F0] hover:border-[#115E59] hover:text-[#115E59] transition-colors cursor-pointer"
              >
                <span>WATCH LIVE DEMO</span>
                <ArrowDown className="w-4 h-4 animate-bounce" aria-hidden="true" />
              </button>

              <div className="flex flex-col font-mono text-xs text-[#1C1917]">
                <span className="font-bold">ACTIVE CASE: #VD-A17</span>
                <span>BRIER 0.142 · ZERO-TRUST VERIFIED</span>
              </div>
            </div>

            {/* Architectural Colonnade Strip */}
            <div className="border-2 border-[#1C1917] bg-[#FFFFFF] p-2 hidden lg:block">
              <div className="relative h-28 overflow-hidden border border-[#1C1917] bg-[#FAF6F0]">
                <img
                  src={COLONNADE_IMG}
                  alt="Neoclassical financial exchange colonnade in monochrome and duotone"
                  className="w-full h-full object-cover grayscale contrast-125"
                />
                <div className="absolute inset-0 bg-[#115E59] opacity-15 mix-blend-multiply" />
              </div>
            </div>
          </div>

          {/* Right Geometric Framed Sculpture + Layered Overlapping White Card (5 cols) */}
          <div className="lg:col-span-5 relative flex flex-col items-end justify-center py-4">
            <div className="w-full max-w-md border-2 border-[#1C1917] bg-[#FFFFFF] p-3 relative">
              <div className="relative aspect-[3/4] overflow-hidden border border-[#1C1917] bg-[#1C1917]">
                <img
                  src={SCULPTURE_IMG}
                  alt="Brutalist marble and dark bronze equilibrium sculpture"
                  className="w-full h-full object-cover contrast-125"
                />
                <div className="absolute inset-0 bg-[#115E59] opacity-15 mix-blend-multiply" />
              </div>

              <div className="mt-4 lg:mt-0 lg:absolute lg:-bottom-6 lg:-left-10 bg-[#FFFFFF] border-2 border-[#1C1917] p-5 w-full lg:w-72 flex flex-col gap-2">
                <div className="flex items-center justify-between border-b border-[#1C1917] pb-2">
                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#115E59]">
                    LATEST VERDICT
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">DOC_104:P19</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-serif font-bold text-4xl text-[#115E59] tabular-nums">62%</span>
                  <span className="font-mono text-xs font-bold text-[#1C1917]">±4% BEAT INDEX</span>
                </div>
                <span className="font-mono text-[11px] text-[#701A75] font-semibold">
                  1 QUARANTINED RUMOUR · 0.04 TRUST
                </span>
              </div>
            </div>
          </div>
        </main>

        {/* FORM-FIT STYLE INTERACTIVE FRAMER MOTION SHOWCASE */}
        <div ref={showcaseRef} className="scroll-mt-6">
          <VeriDeskShowcase onEnterDesk={() => onEnterDesk("crime-board")} />
        </div>

        {/* FULL-PAGE BROADSHEET INDEX (4 Editions) */}
        <nav
          aria-label="Broadsheet Editions"
          className="border-t-2 border-[#1C1917] pt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          {FOLIOS.map((folio) => (
            <button
              key={folio.id}
              type="button"
              onClick={() => onEnterDesk(folio.id)}
              className="group bg-[#FFFFFF] border-2 border-[#1C1917] p-4 flex flex-col justify-between gap-2 hover:bg-[#115E59] hover:text-white transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center justify-between w-full font-mono text-xs">
                <span className="font-bold text-[#115E59] group-hover:text-white">{folio.code}</span>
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
