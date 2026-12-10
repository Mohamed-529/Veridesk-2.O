import React, { useEffect, useState } from "react";
import { Square, Volume2 } from "lucide-react";
import { EvidencePassage, ResearchResponse } from "../types";

interface Props {
  data: ResearchResponse;
}

function shortHash(h: string): string {
  return h.length > 16 ? `SHA-256: ${h.slice(0, 8)}…${h.slice(-4)}` : `SHA-256: ${h}`;
}

export const CrimeBoardTab: React.FC<Props> = ({ data }) => {
  const [lang, setLang] = useState<"en" | "ta">("en");
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [selectedPassageId, setSelectedPassageId] = useState<string>("");
  const [selectedClaimLabel, setSelectedClaimLabel] = useState<string>("");

  const toggleVoiceReadout = () => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const text = lang === "ta" ? data.verdict.summary_ta : data.verdict.summary_en;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === "ta" ? "ta-IN" : "en-IN";
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    if (data.bull.claims.length > 0) {
      setSelectedPassageId(data.bull.claims[0].passage_id);
      setSelectedClaimLabel(data.bull.claims[0].headline);
    }
  }, [data.company_id]);

  const activePassage: EvidencePassage | undefined =
    data.passages.find((p) => p.passage_id === selectedPassageId) || data.passages[0];

  // Calculate SVG arc for semicircular gauge (Beat Index)
  const pct = Math.max(0, Math.min(100, data.verdict.beat_probability));
  const angleRad = Math.PI * (1 - pct / 100);
  const endX = 70 + 56 * Math.cos(angleRad);
  const endY = 72 - 56 * Math.sin(angleRad);
  const largeArc = 0;

  return (
    <div className="flex flex-col gap-5">
      {/* 3-COLUMN COURTROOM */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* BULL AGENT */}
        <section
          aria-labelledby="bull-heading"
          className="bg-cream border border-ink p-5 flex flex-col justify-between gap-4 editorial-card"
        >
          <div className="flex flex-col gap-4">
            <header className="flex flex-col gap-2 border-b-2 border-ink pb-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="bull-heading" className="font-serif font-bold text-2xl text-burgundy tracking-tight">
                  {data.bull.role}
                </h2>
                <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 border border-ink bg-cream-muted text-ink shrink-0">
                  {data.bull.rebuttal_target}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-cream-muted border border-ink overflow-hidden">
                  <div className="h-full bg-burgundy transition-all" style={{ width: `${data.bull.score}%` }} />
                </div>
                <span className="font-mono text-xs font-bold text-ink tabular-nums">{data.bull.score}/100</span>
              </div>
            </header>

            <ul className="flex flex-col gap-3">
              {data.bull.claims.map((claim) => (
                <li
                  key={claim.claim_id}
                  className="border border-ink bg-cream-muted p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono font-bold text-lg text-burgundy tabular-nums">{claim.headline}</span>
                    <span className="text-xs font-semibold text-ink">{claim.detail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPassageId(claim.passage_id);
                      setSelectedClaimLabel(claim.headline);
                    }}
                    className="font-mono text-xs px-2 py-1 bg-burgundy text-cream border border-ink hover:bg-burgundy-hover transition-colors shrink-0"
                  >
                    [{claim.passage_id}]
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <footer className="pt-2 border-t border-ink flex items-center justify-between font-mono text-xs text-ink-muted">
            <span>STATUS: {data.bull.status}</span>
            <span className="font-semibold text-ink">
              {data.bull.verified_count} / {data.bull.total_count} VERIFIED
            </span>
          </footer>
        </section>

        {/* BEAR AGENT */}
        <section
          aria-labelledby="bear-heading"
          className="bg-cream border border-ink p-5 flex flex-col justify-between gap-4 editorial-card"
        >
          <div className="flex flex-col gap-4">
            <header className="flex flex-col gap-2 border-b-2 border-ink pb-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="bear-heading" className="font-serif font-bold text-2xl text-burgundy tracking-tight">
                  {data.bear.role}
                </h2>
                <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 border border-ink bg-cream-muted text-ink shrink-0">
                  {data.bear.rebuttal_target}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-cream-muted border border-ink overflow-hidden">
                  <div className="h-full bg-ink transition-all" style={{ width: `${data.bear.score}%` }} />
                </div>
                <span className="font-mono text-xs font-bold text-ink tabular-nums">{data.bear.score}/100</span>
              </div>
            </header>

            <ul className="flex flex-col gap-3">
              {data.bear.claims.map((claim) => (
                <li
                  key={claim.claim_id}
                  className="border border-ink bg-cream-muted p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono font-bold text-lg text-ink tabular-nums">{claim.headline}</span>
                    <span className="text-xs font-semibold text-ink">{claim.detail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPassageId(claim.passage_id);
                      setSelectedClaimLabel(claim.headline);
                    }}
                    className="font-mono text-xs px-2 py-1 bg-burgundy text-cream border border-ink hover:bg-burgundy-hover transition-colors shrink-0"
                  >
                    [{claim.passage_id}]
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <footer className="pt-2 border-t border-ink flex items-center justify-between font-mono text-xs text-ink-muted">
            <span>STATUS: {data.bear.status}</span>
            <span className="font-semibold text-ink">
              {data.bear.verified_count} / {data.bear.total_count} INDEXED
            </span>
          </footer>
        </section>

        {/* FORENSIC SKEPTIC */}
        <section
          aria-labelledby="skeptic-heading"
          className="bg-cream border border-ink p-5 flex flex-col justify-between gap-4 editorial-card"
        >
          <div className="flex flex-col gap-4">
            <header className="flex flex-col gap-2 border-b-2 border-ink pb-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="skeptic-heading" className="font-serif font-bold text-2xl text-burgundy tracking-tight">
                  FORENSIC SKEPTIC
                </h2>
                <span className="font-mono text-xs font-bold text-ink tabular-nums">
                  AUDIT: {data.skeptic.audit_score}/100
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-mono text-[11px] font-semibold">
                  <span className="text-ink">VERIFIED SIGNAL: {data.skeptic.verified_signal_pct}%</span>
                  <span className="text-burgundy">REJECTED NOISE: {data.skeptic.rejected_noise_pct}%</span>
                </div>
                <div className="w-full h-2.5 border border-ink flex overflow-hidden">
                  <div className="h-full bg-ink" style={{ width: `${data.skeptic.verified_signal_pct}%` }} />
                  <div className="h-full bg-burgundy" style={{ width: `${data.skeptic.rejected_noise_pct}%` }} />
                </div>
              </div>
            </header>

            <ul className="flex flex-col gap-3">
              {data.skeptic.flagged_claims.map((claim) => (
                <li
                  key={claim.claim_id}
                  className="border border-ink bg-cream-muted p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono font-bold text-lg text-ink tabular-nums">{claim.headline}</span>
                    <span className="text-xs font-semibold text-ink">{claim.detail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPassageId(claim.passage_id);
                      setSelectedClaimLabel(claim.headline);
                    }}
                    className="font-mono text-xs px-2 py-1 bg-burgundy text-cream border border-ink hover:bg-burgundy-hover transition-colors shrink-0"
                  >
                    [{claim.passage_id}]
                  </button>
                </li>
              ))}

              {data.skeptic.quarantined_items.slice(0, 2).map((q) => (
                <li key={q.passage_id} className="border border-[#1C1917] bg-[#4A0A0A] text-[#E8D2B5] p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#E8D2B5] text-[#4A0A0A] px-2 py-0.5">
                      {q.trust_status}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#E8D2B5]">
                      TRUST: {q.trust_score.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#E8D2B5] leading-relaxed">{q.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <footer className="pt-2 border-t border-ink flex items-center justify-between font-mono text-xs text-ink-muted">
            <span>STATUS: {data.skeptic.status}</span>
            <span className="font-semibold text-burgundy">
              {data.skeptic.quarantined_items.length} QUARANTINED
            </span>
          </footer>
        </section>
      </main>

      {/* BOTTOM SPLIT: JUDGE VERDICT + CITATION GLASSBOX */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-labelledby="verdict-heading"
          className="lg:col-span-5 bg-cream border border-ink p-5 flex flex-col justify-between gap-4 editorial-card"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
            <h2 id="verdict-heading" className="font-serif font-bold text-xl text-burgundy tracking-tight">
              JUDGE VERDICT
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVoiceReadout}
                aria-label={speaking ? "Stop voice summary" : "Listen to voice summary"}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-ink bg-cream-muted hover:bg-burgundy hover:text-cream font-mono text-xs font-semibold transition-colors cursor-pointer"
              >
                {speaking ? (
                  <>
                    <Square className="w-3 h-3" aria-hidden="true" />
                    <span>Stop</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Listen</span>
                  </>
                )}
              </button>
              <div
                className="inline-flex border border-ink bg-cream-muted p-0.5"
                role="group"
                aria-label="Plain-language toggle"
              >
                <button
                  type="button"
                  onClick={() => setLang("en")}
                  className={`px-2.5 py-0.5 font-mono text-xs font-semibold ${
                    lang === "en" ? "bg-burgundy text-cream" : "text-ink hover:text-burgundy"
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLang("ta")}
                  className={`px-2.5 py-0.5 font-mono text-xs font-semibold ${
                    lang === "ta" ? "bg-burgundy text-cream" : "text-ink hover:text-burgundy"
                  }`}
                >
                  தமிழ்
                </button>
              </div>
            </div>
          </header>

          <div className="flex items-center gap-5">
            <div className="relative w-36 h-24 shrink-0 flex flex-col items-center justify-end">
              <svg viewBox="0 0 140 82" className="w-36 h-24" role="img" aria-label={`${pct}% Beat Index gauge`}>
                <path d="M 14 72 A 56 56 0 0 1 126 72" fill="none" stroke="#DEC4A3" strokeWidth="12" />
                <path
                  d={`M 14 72 A 56 56 0 ${largeArc} 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`}
                  fill="none"
                  stroke="#590907"
                  strokeWidth="12"
                />
              </svg>
              <div className="absolute bottom-2 flex flex-col items-center">
                <span className="font-serif font-bold text-2xl text-burgundy leading-none tabular-nums">
                  {pct}%
                </span>
                <span className="font-mono text-[10px] font-bold text-ink">±{data.verdict.confidence_band}% BAND</span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-serif font-bold text-lg text-burgundy leading-snug">
                {pct}% ±{data.verdict.confidence_band}% Beat Index
              </span>
              <span className="font-mono text-xs text-ink-muted">
                BRIER: {data.verdict.brier_score.toFixed(3)} · {data.verdict.confidence_label}
              </span>
              <p className="text-xs text-ink leading-relaxed mt-1">
                {lang === "ta" ? data.verdict.summary_ta : data.verdict.summary_en}
              </p>
            </div>
          </div>

          <footer className="pt-2 border-t border-ink font-mono text-[11px] text-ink-muted">
            {data.verdict.disclaimer}
          </footer>
        </section>

        {/* CITATION GLASSBOX */}
        <section
          aria-labelledby="glassbox-heading"
          className="lg:col-span-7 bg-cream border border-ink p-5 flex flex-col justify-between gap-3 editorial-card"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-3">
            <div className="flex items-center gap-3">
              <h2 id="glassbox-heading" className="font-serif font-bold text-xl text-burgundy tracking-tight">
                CITATION GLASSBOX
              </h2>
              <span className="font-mono text-xs px-2 py-0.5 bg-burgundy text-cream border border-ink">
                [{activePassage?.passage_id}]
              </span>
            </div>
            <span className="font-mono text-xs text-ink font-semibold">{activePassage?.source_type}</span>
          </header>

          <div className="flex items-center gap-2 font-mono text-[11px] text-ink bg-cream-muted border border-ink px-3 py-1.5">
            <span className="font-bold text-burgundy shrink-0">{selectedClaimLabel || "Verified Claim"}</span>
            <svg
              className="w-5 h-3 text-burgundy shrink-0"
              viewBox="0 0 24 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <line x1="0" y1="6" x2="19" y2="6" />
              <polyline points="15 2 20 6 15 10" />
            </svg>
            <span className="text-ink-muted">EXACT SOURCE PASSAGE VERIFIED</span>
          </div>

          <div className="bg-cream-muted border border-ink p-3.5 flex flex-col gap-2 font-mono text-xs leading-relaxed">
            <p className="bg-cream border-l-4 border-burgundy text-ink font-semibold px-3 py-2">
              {activePassage?.text}
            </p>
          </div>

          <footer className="pt-2 border-t border-ink flex items-center justify-between font-mono text-[11px] text-ink-muted">
            <span>{activePassage ? shortHash(activePassage.content_hash) : ""}</span>
            <span className="font-semibold text-burgundy">IMMUTABLE FILING RECORD</span>
          </footer>
        </section>
      </div>
    </div>
  );
};
