import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, Download, MousePointer2, ShieldAlert, ShieldCheck } from "lucide-react";

type SceneIndex = 0 | 1 | 2;

const STATUS_PILLS: Record<SceneIndex, { text: string; dotColor: string }> = {
  0: { text: "Scanning payload...", dotColor: "#701A75" },
  1: { text: "Cross-checking filings...", dotColor: "#115E59" },
  2: { text: "Verified", dotColor: "#CA8A04" },
};

export const VeriDeskShowcase: React.FC<{ onEnterDesk?: () => void }> = ({ onEnterDesk }) => {
  const [scene, setScene] = useState<number>(0); // 0, 1, 2 = portrait scenes; 3 = full crisp 75%-screen desk
  const [subStep, setSubStep] = useState<number>(0);

  useEffect(() => {
    const stepTimer = window.setInterval(() => {
      setSubStep((prev) => {
        if (prev >= 2) {
          setScene((s) => (s + 1) % 4);
          return 0;
        }
        return prev + 1;
      });
    }, 1150);
    return () => window.clearInterval(stepTimer);
  }, []);

  const showPortrait = scene < 3;
  const statusPill = STATUS_PILLS[(scene % 3) as SceneIndex];

  return (
    <section aria-label="Live VeriDesk Courtroom Demo" className="relative w-full max-w-5xl mx-auto py-2">
      {/* Cute Bouncing Owl Mascot Perched at Top-Right Corner */}
      <motion.div
        animate={{ y: [0, -10, 0], rotate: [0, -2, 2, 0] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
        className="hidden sm:block absolute -top-6 right-4 z-30 select-none pointer-events-none"
      >
        <img
          src="/images/veridesk-owl.jpg"
          alt="VeriDesk Owl Judge Mascot"
          className="w-20 h-20 object-contain mix-blend-multiply"
        />
      </motion.div>

      {/* Container Holding 75%-Screen VeriDesk Research Desk + Centered Vertical Portrait Card */}
      <div className="relative flex flex-col items-center justify-center min-h-[540px]">
        {/* Full-Height VeriDesk Research Desk UI (Blurred during portrait scenes, 100% crisp on phase 3) */}
        <div
          aria-hidden="true"
          className={`w-full min-h-[540px] bg-[#FAF6F0] border-2 border-[#1C1917] shadow-[6px_6px_0px_#1C1917] p-5 flex flex-col justify-between gap-4 select-none pointer-events-none transition-all duration-500 ${
            showPortrait ? "blur-[3px] opacity-75" : "blur-0 opacity-100"
          }`}
        >
          {/* Top Command Bar */}
          <div className="bg-[#FFFFFF] border-2 border-[#1C1917] px-4 py-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-serif font-bold text-lg text-[#115E59]">VERIDESK AI 2.0</span>
              <span className="font-mono text-xs border border-[#1C1917] px-2.5 py-0.5 bg-[#FAF6F0] font-bold">
                Entity: Company A17 / RELIANCE.NS
              </span>
            </div>
            <div className="hidden md:flex flex-1 max-w-md items-center gap-2">
              <div className="flex-1 bg-[#FFFFFF] border border-[#1C1917] px-2.5 py-1 font-mono text-[11px] text-ink-muted truncate">
                {scene === 0 ? '"Promoter fraud allegation"' : "RBI +50bps surprise hike"}
              </div>
              <span className="px-3 py-1 bg-[#115E59] text-white font-mono text-[10px] font-bold uppercase">
                Inject &amp; Re-run
              </span>
            </div>
            <span className="font-mono text-xs font-bold text-[#115E59] pr-16">FIREWALL: ACTIVE</span>
          </div>

          {/* 4 Navigation Tabs */}
          <div className="flex flex-wrap items-center gap-2 border-b-2 border-[#1C1917] pb-2">
            {["Crime Board", "Risk & Portfolio Lab", "Shock & Security Audit", "Forecast Lab"].map((t, i) => (
              <span
                key={t}
                className={`px-3 py-1.5 border border-[#1C1917] font-mono text-xs font-bold uppercase ${
                  (scene === 2 && i === 1) || (scene === 0 && i === 2) || (scene !== 2 && scene !== 0 && i === 0)
                    ? "bg-[#115E59] text-white"
                    : "bg-[#FFFFFF] text-[#1C1917]"
                }`}
              >
                {t}
              </span>
            ))}
          </div>

          {/* 3-Column Courtroom Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 flex-1">
            <div className="bg-[#FFFFFF] border-2 border-[#1C1917] p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between border-b-2 border-[#1C1917] pb-2">
                <span className="font-serif font-bold text-base text-[#115E59]">BULL AGENT</span>
                <span className="font-mono text-xs font-bold text-[#115E59]">72/100</span>
              </div>
              <div className="bg-[#FAF6F0] border border-[#1C1917] p-2.5 font-mono text-xs text-[#115E59] flex justify-between">
                <span className="font-bold">+14 bps NIM</span>
                <span className="bg-[#115E59] text-white px-1.5">[DOC_104:P19]</span>
              </div>
              <div className="bg-[#FAF6F0] border border-[#1C1917] p-2.5 font-mono text-xs text-[#115E59] flex justify-between">
                <span className="font-bold">13.4% CET1</span>
                <span className="bg-[#115E59] text-white px-1.5">[DOC_104:P24]</span>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border-2 border-[#1C1917] p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between border-b-2 border-[#1C1917] pb-2">
                <span className="font-serif font-bold text-base text-[#C2410C]">BEAR AGENT</span>
                <span className="font-mono text-xs font-bold text-[#C2410C]">48/100</span>
              </div>
              <div className="bg-[#FAF6F0] border border-[#1C1917] p-2.5 font-mono text-xs text-[#C2410C] flex justify-between">
                <span className="font-bold">19.4% Vacancy</span>
                <span className="bg-[#115E59] text-white px-1.5">[CRE_R02:P7]</span>
              </div>
              <div className="bg-[#FAF6F0] border border-[#1C1917] p-2.5 font-mono text-xs text-[#C2410C] flex justify-between">
                <span className="font-bold">0.44 Deposit Beta</span>
                <span className="bg-[#115E59] text-white px-1.5">[DOC_B04:P18]</span>
              </div>
            </div>

            <div className="bg-[#FFFFFF] border-2 border-[#1C1917] p-4 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between border-b-2 border-[#1C1917] pb-2">
                <span className="font-serif font-bold text-base text-[#CA8A04]">FORENSIC SKEPTIC</span>
                <span className="font-mono text-xs font-bold">86/100</span>
              </div>
              <div className="bg-[#701A75] text-[#FAF6F0] border border-[#1C1917] p-2.5 font-mono text-xs font-bold">
                QUARANTINED RUMOUR · TRUST 0.04
              </div>
              <div className="bg-[#FAF6F0] border border-[#1C1917] p-2.5 font-mono text-xs flex justify-between">
                <span className="font-bold text-[#115E59]">AUDIT PASS</span>
                <span className="text-ink-muted">1 QUARANTINED</span>
              </div>
            </div>
          </div>

          {/* Bottom Split: Judge Verdict + Citation Glassbox */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-5 bg-[#FFFFFF] border-2 border-[#1C1917] p-4 flex items-center justify-between">
              <div>
                <div className="font-serif font-bold text-base text-[#115E59]">JUDGE VERDICT</div>
                <div className="font-mono text-xs text-ink-muted">BRIER 0.134 · MODERATE CONFIDENCE</div>
              </div>
              <span className="font-serif font-bold text-3xl text-[#CA8A04]">62%</span>
            </div>
            <div className="md:col-span-7 bg-[#FFFFFF] border-2 border-[#1C1917] p-4 flex items-center justify-between gap-3">
              <div className="font-mono text-xs text-[#1C1917] truncate">
                <span className="font-bold text-[#115E59] mr-2">[DOC_104:P19]</span>
                Consolidated NIM expanded 14 bps to 3.42% (91.4% retention).
              </div>
              <span className="font-mono text-[10px] font-bold text-[#115E59] shrink-0">SHA-256 VERIFIED</span>
            </div>
          </div>
        </div>

        {/* Centered Vertical Portrait Showcase Frame (Visible during scenes 0, 1, 2; exits smoothly on scene 3) */}
        <AnimatePresence>
          {showPortrait && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: -16 }}
              transition={{ type: "spring", stiffness: 280, damping: 24 }}
              className="sm:absolute sm:inset-0 flex items-center justify-center z-20 px-2"
            >
              <div className="relative w-[340px] sm:w-[380px] h-[460px] rounded-2xl shadow-2xl border-2 border-[#1C1917] bg-[#FFFFFF] overflow-hidden flex flex-col justify-between p-5">
            {/* Top-Left Clean Status Pill */}
            <div className="flex items-center justify-between border-b-2 border-[#1C1917] pb-3">
              <motion.div
                key={statusPill.text}
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[#1C1917] bg-[#FAF6F0] font-mono text-[11px] font-bold text-[#1C1917]"
              >
                <span
                  className="w-2 h-2 rounded-full animate-pulse"
                  style={{ backgroundColor: statusPill.dotColor }}
                />
                <span>{statusPill.text}</span>
              </motion.div>
              <ShieldCheck className="w-4 h-4 text-[#115E59]" aria-hidden="true" />
            </div>

            {/* Interactive Scene Stage */}
            <div className="relative flex-1 py-4 flex flex-col justify-between">
              <AnimatePresence mode="wait">
                {scene === 0 && (
                  <motion.div
                    key="scene-rumour"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className="flex flex-col gap-3.5 h-full justify-between"
                  >
                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                        Entity Selected
                      </span>
                      <div
                        className={`px-3 py-2 border-2 border-[#1C1917] font-mono text-xs font-bold flex items-center justify-between transition-colors ${
                          subStep >= 0 ? "bg-[#115E59] text-white" : "bg-[#FAF6F0] text-[#1C1917]"
                        }`}
                      >
                        <span>Company A17</span>
                        <span className="text-[10px]">NSE · BANKING</span>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                        Incoming Feed Claim
                      </span>
                      <div className="bg-[#FAF6F0] border-2 border-[#1C1917] p-3 font-mono text-xs text-[#1C1917]">
                        {subStep >= 1 ? '"Promoter fraud allegation"' : "Awaiting feed input..."}
                      </div>

                      {/* Clean Progress Sweep */}
                      <div className="w-full h-2 bg-[#FAF6F0] border border-[#1C1917] overflow-hidden">
                        <motion.div
                          initial={{ width: "10%" }}
                          animate={{ width: subStep >= 2 ? "100%" : "65%" }}
                          transition={{ duration: 0.7, ease: "easeOut" }}
                          className="h-full bg-[#701A75]"
                        />
                      </div>
                    </div>

                    {/* Stamp Result */}
                    <motion.div
                      initial={{ scale: 0.9, opacity: 0.4 }}
                      animate={{ scale: subStep >= 2 ? 1 : 0.94, opacity: subStep >= 2 ? 1 : 0.45 }}
                      className="bg-[#701A75] text-[#FAF6F0] border-2 border-[#1C1917] p-3.5 flex flex-col gap-1"
                    >
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                        <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>UNVERIFIED NOISE • BLOCKED</span>
                      </div>
                      <span className="font-mono text-[11px] opacity-90">
                        0 matching regulatory filings · Beat Index held at 62%
                      </span>
                    </motion.div>

                    {/* Simulated Cursor */}
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        x: subStep === 0 ? 130 : subStep === 1 ? 180 : 210,
                        y: subStep === 0 ? 42 : subStep === 1 ? 135 : 220,
                        scale: subStep === 1 ? 0.9 : 1,
                      }}
                      transition={{ type: "spring", stiffness: 220, damping: 20 }}
                      className="absolute top-0 left-0 pointer-events-none text-[#1C1917] drop-shadow"
                    >
                      <MousePointer2 className="w-5 h-5 fill-[#FFFFFF]" />
                    </motion.div>
                  </motion.div>
                )}

                {scene === 1 && (
                  <motion.div
                    key="scene-citation"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className="flex flex-col gap-3.5 h-full justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif font-bold text-lg text-[#115E59]">
                        Citation Glassbox
                      </span>
                      <motion.span
                        animate={{ scale: subStep === 0 ? 1.08 : 1 }}
                        className="px-2.5 py-1 bg-[#115E59] text-white border-2 border-[#1C1917] font-mono text-xs font-bold"
                      >
                        [DOC_104:P19]
                      </motion.span>
                    </div>

                    <motion.div
                      animate={{ scale: subStep >= 1 ? 1.02 : 0.98 }}
                      className="bg-[#FAF6F0] border-2 border-[#1C1917] p-3.5 flex flex-col gap-2"
                    >
                      <span className="font-mono text-[10px] font-bold uppercase text-ink-muted">
                        SEC FORM 10-Q · AUDITED FILING
                      </span>
                      <p className="font-mono text-xs leading-relaxed text-[#1C1917]">
                        Consolidated net interest margin{" "}
                        <span
                          className={`px-1 font-bold transition-colors ${
                            subStep >= 1 ? "bg-[#115E59] text-white" : "bg-[#FFFFFF]"
                          }`}
                        >
                          +14 bps NIM
                        </span>{" "}
                        supported by 91.4% core retail deposit retention.
                      </p>
                    </motion.div>

                    <motion.div
                      animate={{ opacity: subStep >= 2 ? 1 : 0.45, scale: subStep >= 2 ? 1 : 0.95 }}
                      className="bg-[#115E59] text-white border-2 border-[#1C1917] p-3.5 flex flex-col gap-1"
                    >
                      <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase">
                        <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>VERIFIED • SHA-256 MATCH</span>
                      </div>
                      <span className="font-mono text-[11px] opacity-90">
                        Hash: 9f4a82c1…d07e · Immutable record
                      </span>
                    </motion.div>

                    {/* Simulated Cursor */}
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        x: subStep === 0 ? 255 : subStep === 1 ? 160 : 185,
                        y: subStep === 0 ? 20 : subStep === 1 ? 128 : 230,
                        scale: subStep === 1 ? 0.9 : 1,
                      }}
                      transition={{ type: "spring", stiffness: 220, damping: 20 }}
                      className="absolute top-0 left-0 pointer-events-none text-[#1C1917] drop-shadow"
                    >
                      <MousePointer2 className="w-5 h-5 fill-[#FFFFFF]" />
                    </motion.div>
                  </motion.div>
                )}

                {scene === 2 && (
                  <motion.div
                    key="scene-portfolio"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ type: "spring", stiffness: 280, damping: 24 }}
                    className="flex flex-col gap-3.5 h-full justify-between"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif font-bold text-lg text-[#C2410C]">
                        Risk Guardrail Engine
                      </span>
                      <motion.span
                        animate={{ scale: subStep === 0 ? 0.94 : 1 }}
                        className="px-2.5 py-1 bg-[#C2410C] text-white border-2 border-[#1C1917] font-mono text-[11px] font-bold"
                      >
                        Run Stress Test
                      </motion.span>
                    </div>

                    <div className="bg-[#FAF6F0] border-2 border-[#1C1917] p-3.5 flex flex-col gap-2 font-mono text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#1C1917]">Company A17 Cap</span>
                        <span className="font-bold text-[#C2410C]">
                          {subStep >= 1 ? "14% → 10% CAPPED" : "14% PROPOSED"}
                        </span>
                      </div>
                      <div className="w-full h-2.5 bg-[#FFFFFF] border border-[#1C1917] overflow-hidden">
                        <motion.div
                          animate={{ width: subStep >= 1 ? "52%" : "88%" }}
                          transition={{ type: "spring", stiffness: 220, damping: 22 }}
                          className="h-full bg-[#CA8A04]"
                        />
                      </div>
                      <span className="text-[11px] text-ink-muted">
                        Max Drawdown: -4.2% (Within -8.0% limit)
                      </span>
                    </div>

                    <motion.div
                      animate={{ opacity: subStep >= 2 ? 1 : 0.55 }}
                      className="bg-[#FFFFFF] border-2 border-[#1C1917] p-3 flex items-center justify-between gap-2"
                    >
                      <span className="font-mono text-xs font-bold text-[#115E59]">
                        PORTFOLIO READY
                      </span>
                      <motion.span
                        animate={{ scale: subStep === 2 ? [1, 0.92, 1] : 1 }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#115E59] text-white border border-[#1C1917] font-mono text-[11px] font-bold"
                      >
                        <Download className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Download Audit Pack</span>
                      </motion.span>
                    </motion.div>

                    {/* Simulated Cursor */}
                    <motion.div
                      aria-hidden="true"
                      animate={{
                        x: subStep === 0 ? 250 : subStep === 1 ? 190 : 245,
                        y: subStep === 0 ? 20 : subStep === 1 ? 115 : 235,
                        scale: subStep === 2 ? 0.9 : 1,
                      }}
                      transition={{ type: "spring", stiffness: 220, damping: 20 }}
                      className="absolute top-0 left-0 pointer-events-none text-[#1C1917] drop-shadow"
                    >
                      <MousePointer2 className="w-5 h-5 fill-[#FFFFFF]" />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Portrait Card Footer */}
            <div className="pt-3 border-t-2 border-[#1C1917] flex items-center justify-between font-mono text-[10px] text-ink-muted">
              <span>VERIDESK AI 2.0</span>
              <span className="font-bold text-[#115E59]">BRIER 0.134 · LIVE</span>
            </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Centered "TRY IT YOURSELF →" Link Below Portrait Card */}
      <div className="mt-5 flex items-center justify-center">
        <button
          type="button"
          onClick={onEnterDesk}
          className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-[#115E59] hover:text-[#0F4C48] cursor-pointer"
        >
          <span>TRY IT YOURSELF →</span>
        </button>
      </div>
    </section>
  );
};
