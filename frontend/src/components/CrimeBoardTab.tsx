import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { ShieldCheck, Square, Volume2 } from "lucide-react";
import { EvidencePassage, ResearchResponse } from "../types";

interface Props {
  data: ResearchResponse;
}

type LangCode = "en" | "ta" | "hi" | "kn" | "te";

const LANG_OPTIONS: { code: LangCode; label: string; bcp47: string }[] = [
  { code: "en", label: "English", bcp47: "en-IN" },
  { code: "ta", label: "தமிழ்", bcp47: "ta-IN" },
  { code: "hi", label: "हिन्दी", bcp47: "hi-IN" },
  { code: "kn", label: "ಕನ್ನಡ", bcp47: "kn-IN" },
  { code: "te", label: "తెలుగు", bcp47: "te-IN" },
];

const JUDGE_I18N: Record<
  LangCode,
  {
    heading: string;
    listen: string;
    stop: string;
    beatIndex: string;
    brier: string;
    band: string;
    disclaimer: string;
  }
> = {
  en: {
    heading: "JUDGE VERDICT",
    listen: "Listen",
    stop: "Stop",
    beatIndex: "Beat Index",
    brier: "BRIER",
    band: "BAND",
    disclaimer: "Educational research assessment only — not a guaranteed outcome or investment recommendation.",
  },
  ta: {
    heading: "நீதிபதி தீர்ப்பு",
    listen: "கேளுங்கள்",
    stop: "நிறுத்து",
    beatIndex: "வெற்றி குறியீடு",
    brier: "பிரையர்",
    band: "வரம்பு",
    disclaimer: "கல்வி ஆராய்ச்சி மதிப்பீடு மட்டுமே — உத்தரவாதமான முதலீட்டு ஆலோசனை அல்ல.",
  },
  hi: {
    heading: "न्यायाधीश का निर्णय",
    listen: "सुनें",
    stop: "रोकें",
    beatIndex: "बीट इंडेक्स",
    brier: "ब्रायर",
    band: "बैंड",
    disclaimer: "केवल शैक्षिक अनुसंधान मूल्यांकन — यह निवेश सलाह या गारंटीकृत परिणाम नहीं है।",
  },
  kn: {
    heading: "ನ್ಯಾಯಾಧೀಶರ ತೀರ್ಪು",
    listen: "ಕೇಳಿ",
    stop: "ನಿಲ್ಲಿಸಿ",
    beatIndex: "ಬೀಟ್ ಸೂಚ್ಯಂಕ",
    brier: "ಬ್ರೈಯರ್",
    band: "ಮಿತಿ",
    disclaimer: "ಶೈಕ್ಷಣಿಕ ಸಂಶೋಧನಾ ಮೌಲ್ಯಮಾಪನ ಮಾತ್ರ — ಇದು ಹೂಡಿಕೆ ಸಲಹೆ ಅಥವಾ ಖಚಿತ ಫಲಿತಾಂಶವಲ್ಲ.",
  },
  te: {
    heading: "న్యాయమూర్తి తీర్పు",
    listen: "వినండి",
    stop: "ఆపండి",
    beatIndex: "బీట్ ఇండెక్స్",
    brier: "బ్రయర్",
    band: "పరిధి",
    disclaimer: "విద్యాపరమైన పరిశోధన అంచనా మాత్రమే — ఇది పెట్టుబడి సలహా లేదా హామీ ఫలితం కాదు.",
  },
};

function shortHash(h: string): string {
  return h.length > 16 ? `SHA-256: ${h.slice(0, 8)}…${h.slice(-4)}` : `SHA-256: ${h}`;
}

export const CrimeBoardTab: React.FC<Props> = ({ data }) => {
  const [lang, setLang] = useState<LangCode>("en");
  const [speaking, setSpeaking] = useState<boolean>(false);
  const [selectedPassageId, setSelectedPassageId] = useState<string>("");
  const [selectedClaimLabel, setSelectedClaimLabel] = useState<string>("");
  const [glassboxPulse, setGlassboxPulse] = useState<boolean>(false);
  const glassboxRef = useRef<HTMLElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const pct = Math.max(0, Math.min(100, data.verdict.beat_probability));
  const uiText = JUDGE_I18N[lang];

  const stopSpeech = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const getLocalizedSummary = (code: LangCode): string => {
    if (code === "en") return data.verdict.summary_en;
    if (code === "ta") return data.verdict.summary_ta;
    const band = data.verdict.confidence_band;
    const brier = data.verdict.brier_score.toFixed(3);
    if (code === "hi") {
      return `${data.company_name} के लिए सत्यापित फाइलिंग और ज़ीरो-ट्रस्ट जांच के आधार पर 4-सप्ताह का बीट इंडेक्स ${pct}% (±${band}%) है। ब्रायर स्कोर ${brier} है और असत्यापित अफवाहें अलग कर दी गई हैं।`;
    }
    if (code === "kn") {
      return `${data.company_name} ಸಂಸ್ಥೆಯ ಪರಿಶೀಲಿಸಿದ ದಾಖಲೆಗಳು ಮತ್ತು ಜೀರೋ-ಟ್ರಸ್ಟ್ ತಪಾಸಣೆಯ ಆಧಾರದ ಮೇಲೆ 4-ವಾರದ ಬೀಟ್ ಸೂಚ್ಯಂಕ ${pct}% (±${band}%) ಆಗಿದೆ. ಬ್ರೈಯರ್ ಸ್ಕೋರ್ ${brier} ಮತ್ತು ದೃಢೀಕರಿಸದ ವದಂತಿಗಳನ್ನು ತಡೆಹಿಡಿಯಲಾಗಿದೆ.`;
    }
    return `${data.company_name} కోసం ధృవీకరించిన ఫైలింగ్‌లు మరియు జీరో-ట్రస్ట్ తనిఖీ ఆధారంగా 4-వారాల బీట్ ఇండెక్స్ ${pct}% (±${band}%). బ్రయర్ స్కోర్ ${brier} మరియు ధృవీకరించని పుకార్లు నిరోధించబడ్డాయి.`;
  };

  const inspectCitation = (passageId: string, headline: string) => {
    setSelectedPassageId(passageId);
    setSelectedClaimLabel(headline);
    setGlassboxPulse(true);
    if (typeof glassboxRef.current?.scrollIntoView === "function") {
      glassboxRef.current.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
    window.setTimeout(() => setGlassboxPulse(false), 1400);
  };

  const toggleVoiceReadout = async () => {
    if (speaking) {
      stopSpeech();
      return;
    }
    const text = getLocalizedSummary(lang);
    stopSpeech();
    setSpeaking(true);

    // Primary: backend /api/tts MP3 stream (works across all OS/browsers for TA/HI/KN/TE/EN)
    try {
      const ttsUrl = `/api/tts?lang=${encodeURIComponent(lang)}&text=${encodeURIComponent(text.slice(0, 200))}`;
      const audio = new Audio(ttsUrl);
      audioRef.current = audio;
      audio.onended = () => setSpeaking(false);
      audio.onerror = () => {
        // Fallback to browser Web Speech API
        fallbackWebSpeech(text);
      };
      await audio.play();
      return;
    } catch {
      fallbackWebSpeech(text);
    }
  };

  const fallbackWebSpeech = (text: string) => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setSpeaking(false);
      return;
    }
    const meta = LANG_OPTIONS.find((l) => l.code === lang) || LANG_OPTIONS[0];
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = meta.bcp47;
    const voices = window.speechSynthesis.getVoices();
    const prefix = meta.bcp47.split("-")[0].toLowerCase();
    const exactVoice =
      voices.find((v) => v.lang.toLowerCase() === meta.bcp47.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
    if (exactVoice) {
      utter.voice = exactVoice;
    }
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  useEffect(() => {
    if (data.bull.claims.length > 0) {
      setSelectedPassageId(data.bull.claims[0].passage_id);
      setSelectedClaimLabel(data.bull.claims[0].headline);
    }
  }, [data.company_id]);

  const activePassage: EvidencePassage | undefined =
    data.passages.find((p) => p.passage_id === selectedPassageId) || data.passages[0];

  // Calculate SVG arc for semicircular gauge (Beat Index)
  const angleRad = Math.PI * (1 - pct / 100);
  const endX = 70 + 56 * Math.cos(angleRad);
  const endY = 72 - 56 * Math.sin(angleRad);
  const largeArc = 0;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between bg-[#FFFFFF] border border-[#1C1917] px-4 py-2 font-mono text-[11px] text-ink-muted">
        <span>3-AGENT ADVERSARIAL COURTROOM · CLICK ANY [CITATION] PILL TO INSPECT PROOF IN GLASSBOX BELOW ↓</span>
        <span className="font-bold text-[#115E59] hidden sm:inline">{data.company_name}</span>
      </div>
      {/* 3-COLUMN COURTROOM */}
      <main className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {/* BULL AGENT — Deep Peacock Teal (#115E59) */}
        <section
          aria-labelledby="bull-heading"
          className="bg-[#FFFFFF] border-2 border-[#1C1917] p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-col gap-4">
            <header className="flex flex-col gap-2 border-b-2 border-[#1C1917] pb-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="bull-heading" className="font-serif font-bold text-2xl text-[#115E59] tracking-tight">
                  {data.bull.role}
                </h2>
                <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 border border-[#1C1917] bg-[#FAF6F0] text-[#115E59] shrink-0">
                  {data.bull.rebuttal_target}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-[#FAF6F0] border border-[#1C1917] overflow-hidden">
                  <div className="h-full bg-[#115E59] transition-all" style={{ width: `${data.bull.score}%` }} />
                </div>
                <span className="font-mono text-xs font-bold text-[#1C1917] tabular-nums">{data.bull.score}/100</span>
              </div>
            </header>

            <ul className="flex flex-col gap-3">
              {data.bull.claims.map((claim) => (
                <li
                  key={claim.claim_id}
                  className="border border-[#1C1917] bg-[#FAF6F0] p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono font-bold text-lg text-[#115E59] tabular-nums">{claim.headline}</span>
                    <span className="text-xs font-semibold text-[#1C1917]">{claim.detail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => inspectCitation(claim.passage_id, claim.headline)}
                    className="font-mono text-xs px-2 py-1 bg-[#115E59] text-white border border-[#1C1917] hover:bg-[#0F4C48] transition-colors shrink-0 cursor-pointer"
                  >
                    [{claim.passage_id}]
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <footer className="pt-2 border-t border-[#1C1917] flex items-center justify-between font-mono text-xs text-ink-muted">
            <span>STATUS: {data.bull.status}</span>
            <span className="font-semibold text-[#115E59]">
              {data.bull.verified_count} / {data.bull.total_count} VERIFIED
            </span>
          </footer>
        </section>

        {/* BEAR AGENT — Burnt Terracotta (#C2410C) */}
        <section
          aria-labelledby="bear-heading"
          className="bg-[#FFFFFF] border-2 border-[#1C1917] p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-col gap-4">
            <header className="flex flex-col gap-2 border-b-2 border-[#1C1917] pb-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="bear-heading" className="font-serif font-bold text-2xl text-[#C2410C] tracking-tight">
                  {data.bear.role}
                </h2>
                <span className="font-mono text-[11px] font-bold uppercase px-2 py-0.5 border border-[#C2410C] bg-[#FAF6F0] text-[#C2410C] shrink-0">
                  {data.bear.rebuttal_target}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-1 h-2 bg-[#FAF6F0] border border-[#1C1917] overflow-hidden">
                  <div className="h-full bg-[#C2410C] transition-all" style={{ width: `${data.bear.score}%` }} />
                </div>
                <span className="font-mono text-xs font-bold text-[#1C1917] tabular-nums">{data.bear.score}/100</span>
              </div>
            </header>

            <ul className="flex flex-col gap-3">
              {data.bear.claims.map((claim) => (
                <li
                  key={claim.claim_id}
                  className="border border-[#1C1917] bg-[#FAF6F0] p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono font-bold text-lg text-[#C2410C] tabular-nums">{claim.headline}</span>
                    <span className="text-xs font-semibold text-[#1C1917]">{claim.detail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => inspectCitation(claim.passage_id, claim.headline)}
                    className="font-mono text-xs px-2 py-1 bg-[#115E59] text-white border border-[#1C1917] hover:bg-[#0F4C48] transition-colors shrink-0 cursor-pointer"
                  >
                    [{claim.passage_id}]
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <footer className="pt-2 border-t border-[#1C1917] flex items-center justify-between font-mono text-xs text-ink-muted">
            <span>STATUS: {data.bear.status}</span>
            <span className="font-semibold text-[#C2410C]">
              {data.bear.verified_count} / {data.bear.total_count} INDEXED
            </span>
          </footer>
        </section>

        {/* FORENSIC SKEPTIC — Mustard Ochre (#CA8A04) + Plum Burgundy (#701A75) */}
        <section
          aria-labelledby="skeptic-heading"
          className="bg-[#FFFFFF] border-2 border-[#1C1917] p-5 flex flex-col justify-between gap-4"
        >
          <div className="flex flex-col gap-4">
            <header className="flex flex-col gap-2 border-b-2 border-[#1C1917] pb-3">
              <div className="flex items-center justify-between gap-2">
                <h2 id="skeptic-heading" className="font-serif font-bold text-2xl text-[#CA8A04] tracking-tight">
                  FORENSIC SKEPTIC
                </h2>
                <span className="font-mono text-xs font-bold text-[#1C1917] tabular-nums">
                  AUDIT: {data.skeptic.audit_score}/100
                </span>
              </div>
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between font-mono text-[11px] font-semibold">
                  <span className="text-[#115E59]">VERIFIED SIGNAL: {data.skeptic.verified_signal_pct}%</span>
                  <span className="text-[#701A75]">REJECTED NOISE: {data.skeptic.rejected_noise_pct}%</span>
                </div>
                <div className="w-full h-2.5 border border-[#1C1917] flex overflow-hidden">
                  <div className="h-full bg-[#115E59]" style={{ width: `${data.skeptic.verified_signal_pct}%` }} />
                  <div className="h-full bg-[#701A75]" style={{ width: `${data.skeptic.rejected_noise_pct}%` }} />
                </div>
              </div>
            </header>

            <ul className="flex flex-col gap-3">
              {data.skeptic.flagged_claims.map((claim) => (
                <li
                  key={claim.claim_id}
                  className="border border-[#CA8A04] bg-[#FAF6F0] p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex flex-col gap-0.5 min-w-0">
                    <span className="font-mono font-bold text-lg text-[#CA8A04] tabular-nums">{claim.headline}</span>
                    <span className="text-xs font-semibold text-[#1C1917]">{claim.detail}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => inspectCitation(claim.passage_id, claim.headline)}
                    className="font-mono text-xs px-2 py-1 bg-[#115E59] text-white border border-[#1C1917] hover:bg-[#0F4C48] transition-colors shrink-0 cursor-pointer"
                  >
                    [{claim.passage_id}]
                  </button>
                </li>
              ))}

              {data.skeptic.flagged_claims.length === 0 && data.skeptic.quarantined_items.length === 0 && (
                <li className="border-2 border-[#115E59] bg-[#FAF6F0] p-5 flex flex-col items-center justify-center text-center gap-3 min-h-[210px]">
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                    className="w-14 h-14 rounded-full bg-[#115E59] text-white border-2 border-[#1C1917] flex items-center justify-center shadow-[3px_3px_0px_#1C1917]"
                  >
                    <ShieldCheck className="w-7 h-7" aria-hidden="true" />
                  </motion.div>
                  <div className="space-y-1">
                    <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#115E59]">
                      ALL FEEDS VERIFIED • ZERO THREATS
                    </div>
                    <p className="text-xs text-[#1C1917] leading-relaxed max-w-[240px]">
                      100% of screened market &amp; news passages passed Zero-Trust &amp; SHA-256 verification.
                    </p>
                  </div>
                </li>
              )}

              {data.skeptic.quarantined_items.slice(0, 2).map((q) => (
                <li key={q.passage_id} className="border-2 border-[#1C1917] bg-[#701A75] text-[#FAF6F0] p-3.5 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold uppercase tracking-wider bg-[#FAF6F0] text-[#701A75] px-2 py-0.5">
                      {q.trust_status}
                    </span>
                    <span className="font-mono text-xs font-bold text-[#FAF6F0]">
                      TRUST: {q.trust_score.toFixed(2)}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#FAF6F0] leading-relaxed">{q.text}</p>
                </li>
              ))}
            </ul>
          </div>

          <footer className="pt-2 border-t border-[#1C1917] flex items-center justify-between font-mono text-xs text-ink-muted">
            <span>STATUS: {data.skeptic.status}</span>
            <span className="font-semibold text-[#701A75]">
              {data.skeptic.quarantined_items.length} QUARANTINED
            </span>
          </footer>
        </section>
      </main>

      {/* BOTTOM SPLIT: JUDGE VERDICT + CITATION GLASSBOX */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section
          aria-labelledby="verdict-heading"
          className="lg:col-span-5 bg-[#FFFFFF] border-2 border-[#1C1917] p-5 flex flex-col justify-between gap-4"
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1C1917] pb-3">
            <h2 id="verdict-heading" className="font-serif font-bold text-xl text-[#115E59] tracking-tight">
              {uiText.heading}
            </h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVoiceReadout}
                aria-label={speaking ? "Stop voice summary" : "Listen to voice summary"}
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-[#1C1917] bg-[#FAF6F0] hover:bg-[#115E59] hover:text-white font-mono text-xs font-semibold transition-colors cursor-pointer"
              >
                {speaking ? (
                  <>
                    <Square className="w-3 h-3" aria-hidden="true" />
                    <span>{uiText.stop}</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{uiText.listen}</span>
                  </>
                )}
              </button>
              <div
                className="inline-flex flex-wrap border border-[#1C1917] bg-[#FAF6F0] p-0.5"
                role="group"
                aria-label="Plain-language toggle"
              >
                {LANG_OPTIONS.map((opt) => (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setLang(opt.code);
                    }}
                    className={`px-2 py-0.5 font-mono text-[11px] font-semibold cursor-pointer ${
                      lang === opt.code ? "bg-[#115E59] text-white" : "text-[#1C1917] hover:text-[#115E59]"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </header>

          <div className="flex items-center gap-5">
            <div className="relative w-36 h-24 shrink-0 flex flex-col items-center justify-end">
              <svg viewBox="0 0 140 82" className="w-36 h-24" role="img" aria-label={`${pct}% Beat Index gauge`}>
                <path d="M 14 72 A 56 56 0 0 1 126 72" fill="none" stroke="#FAF6F0" strokeWidth="12" />
                <path
                  d={`M 14 72 A 56 56 0 ${largeArc} 1 ${endX.toFixed(1)} ${endY.toFixed(1)}`}
                  fill="none"
                  stroke="#CA8A04"
                  strokeWidth="12"
                />
              </svg>
              <div className="absolute bottom-2 flex flex-col items-center">
                <span className="font-serif font-bold text-2xl text-[#1C1917] leading-none tabular-nums">
                  {pct}%
                </span>
                <span className="font-mono text-[10px] font-bold text-[#CA8A04]">
                  ±{data.verdict.confidence_band}% {uiText.band}
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-serif font-bold text-lg text-[#115E59] leading-snug">
                {pct}% ±{data.verdict.confidence_band}% {uiText.beatIndex}
              </span>
              <span className="font-mono text-xs text-ink-muted">
                {uiText.brier}: {data.verdict.brier_score.toFixed(3)} · {data.verdict.confidence_label}
              </span>
              <p className="text-xs text-[#1C1917] leading-relaxed mt-1">
                {getLocalizedSummary(lang)}
              </p>
            </div>
          </div>

          <footer className="pt-2 border-t border-[#1C1917] font-mono text-[11px] text-ink-muted">
            {lang === "en" ? data.verdict.disclaimer : uiText.disclaimer}
          </footer>
        </section>

        {/* CITATION GLASSBOX */}
        <section
          ref={glassboxRef}
          aria-labelledby="glassbox-heading"
          className={`lg:col-span-7 bg-[#FFFFFF] border-2 p-5 flex flex-col justify-between gap-3 transition-all ${
            glassboxPulse
              ? "border-[#115E59] ring-4 ring-[#115E59]/25 shadow-[4px_4px_0px_#115E59]"
              : "border-[#1C1917]"
          }`}
        >
          <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1C1917] pb-3">
            <div className="flex items-center gap-3">
              <h2 id="glassbox-heading" className="font-serif font-bold text-xl text-[#115E59] tracking-tight">
                CITATION GLASSBOX
              </h2>
              <span className="font-mono text-xs px-2 py-0.5 bg-[#115E59] text-white border border-[#1C1917]">
                [{activePassage?.passage_id}]
              </span>
            </div>
            <span className="font-mono text-xs text-[#1C1917] font-semibold">
              {activePassage?.source_type ? activePassage.source_type.split("·")[0].trim() : ""}
            </span>
          </header>

          <div className="flex items-center gap-2 font-mono text-[11px] text-[#1C1917] bg-[#FAF6F0] border border-[#1C1917] px-3 py-1.5">
            <span className="font-bold text-[#115E59] shrink-0">{selectedClaimLabel || "Verified Claim"}</span>
            <svg
              className="w-5 h-3 text-[#115E59] shrink-0"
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

          <div className="bg-[#FAF6F0] border border-[#1C1917] p-3.5 flex flex-col gap-2 font-mono text-xs leading-relaxed">
            <p className="bg-[#FFFFFF] border-l-4 border-[#115E59] text-[#1C1917] font-semibold px-3 py-2">
              {activePassage?.text}
            </p>
          </div>

          <footer className="pt-2 border-t border-[#1C1917] flex items-center justify-between font-mono text-[11px] text-ink-muted">
            <span>{activePassage ? shortHash(activePassage.content_hash) : ""}</span>
            <span className="font-semibold text-[#115E59]">IMMUTABLE FILING RECORD</span>
          </footer>
        </section>
      </div>
    </div>
  );
};
