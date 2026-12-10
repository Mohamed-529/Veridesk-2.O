import React, { Suspense, lazy, useEffect, useState } from "react";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { fetchResearch, submitMarketShock } from "./api";
import { FolioTabId, LandingHome } from "./components/LandingHome";
import { ResearchResponse, ShockResult } from "./types";

const CrimeBoardTab = lazy(() =>
  import("./components/CrimeBoardTab").then((m) => ({ default: m.CrimeBoardTab }))
);
const RiskLabTab = lazy(() =>
  import("./components/RiskLabTab").then((m) => ({ default: m.RiskLabTab }))
);
const ShockAuditTab = lazy(() =>
  import("./components/ShockAuditTab").then((m) => ({ default: m.ShockAuditTab }))
);
const ForecastLabTab = lazy(() =>
  import("./components/ForecastLabTab").then((m) => ({ default: m.ForecastLabTab }))
);

type TabId = "crime-board" | "risk-lab" | "shock-audit" | "forecast-lab";

export default function App() {
  const [showCover, setShowCover] = useState<boolean>(true);
  const [companyId, setCompanyId] = useState<string>("A17");
  const [customTicker, setCustomTicker] = useState<string>("");
  const [showCustomTicker, setShowCustomTicker] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<TabId>("crime-board");
  const [data, setData] = useState<ResearchResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [topShockInput, setTopShockInput] = useState<string>(
    "RBI +50bps surprise hike + unverified CRE default rumour"
  );
  const [lastShock, setLastShock] = useState<ShockResult | null>(null);
  const [isSubmittingShock, setIsSubmittingShock] = useState<boolean>(false);

  const loadCompany = async (cid: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchResearch(cid);
      setData(res);
      setLastShock(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load VeriDesk research");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCompany(companyId);
  }, [companyId]);

  const handleShockSubmit = async (feedText: string) => {
    setIsSubmittingShock(true);
    try {
      const result = await submitMarketShock(companyId, feedText);
      setLastShock(result);
      if (result.updated_research) {
        setData(result.updated_research);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to execute market shock");
    } finally {
      setIsSubmittingShock(false);
    }
  };

  const tabs: { id: TabId; label: string }[] = [
    { id: "crime-board", label: "01. Crime Board" },
    { id: "risk-lab", label: "02. Risk & Portfolio Lab" },
    { id: "shock-audit", label: "03. Shock & Security Audit" },
    { id: "forecast-lab", label: "04. Forecast Lab" },
  ];

  const getShockBannerStyle = () => {
    if (lastShock?.shock_type === "POISONED_INJECTION") {
      return {
        container: "bg-[#701A75] text-[#FAF6F0] border-2 border-[#1C1917]",
        badgeBg: "bg-[#FAF6F0] text-[#701A75]",
        badgeText: "QUARANTINED",
      };
    }
    if (lastShock?.shock_type === "UNVERIFIED_RUMOUR") {
      return {
        container: "bg-[#FAF6F0] text-[#C2410C] border-2 border-[#C2410C]",
        badgeBg: "bg-[#C2410C] text-[#FFFFFF]",
        badgeText: "NOISE REJECTED",
      };
    }
    return {
      container: "bg-[#1C1917] text-[#FAF6F0] border-2 border-[#1C1917]",
      badgeBg: "bg-[#CA8A04] text-[#FFFFFF]",
      badgeText: "VERIFIED SHOCK",
    };
  };

  const bannerStyle = getShockBannerStyle();

  if (showCover) {
    return (
      <LandingHome
        onEnterDesk={(initialTab?: FolioTabId) => {
          if (initialTab) setActiveTab(initialTab);
          setShowCover(false);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#1C1917] p-6 gap-4 max-w-[1440px] mx-auto">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-[#115E59] text-white px-3 py-1.5 font-mono text-xs border-2 border-[#1C1917]"
      >
        Skip to main content
      </a>
      {/* 1. TOP COMMAND BAR */}
      <header className="bg-[#FFFFFF] border-2 border-[#1C1917] px-5 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2.5">
            <img
              src="/images/veridesk-owl.jpg"
              alt="VeriDesk AI Logo"
              className="w-9 h-9 rounded-full border-2 border-[#1C1917] object-cover shrink-0"
            />
            <div className="flex flex-col">
              <span className="font-serif font-bold text-xl tracking-tight text-[#115E59] leading-none">
                VERIDESK AI 2.0
              </span>
              <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mt-1">
                Evidence Before Conviction
              </span>
            </div>
          </div>
          <div className="border-2 border-[#1C1917] bg-[#FFFFFF] px-3 py-1.5 flex items-center gap-2 focus-within:border-[#115E59]">
            <span className="font-mono text-[11px] uppercase text-ink-muted">Entity:</span>
            <select
              aria-label="Company Selector"
              value={showCustomTicker ? "__CUSTOM__" : companyId}
              onChange={(e) => {
                if (e.target.value === "__CUSTOM__") {
                  setShowCustomTicker(true);
                } else {
                  setShowCustomTicker(false);
                  setCompanyId(e.target.value);
                }
              }}
              className="bg-[#FFFFFF] border-0 p-0 pr-5 font-mono text-xs font-bold text-[#1C1917] focus:ring-0 cursor-pointer"
            >
              <option value="A17">Company A17</option>
              <option value="B04">Company B04</option>
              <option value="G12">Company G12</option>
              <option value="RELIANCE.NS">RELIANCE.NS (Live)</option>
              <option value="TCS.NS">TCS.NS (Live)</option>
              <option value="HDFCBANK.NS">HDFCBANK.NS (Live)</option>
              <option value="INFY.NS">INFY.NS (Live)</option>
              <option value="SBIN.NS">SBIN.NS (Live)</option>
              <option value="__CUSTOM__">Custom Ticker...</option>
            </select>
            {showCustomTicker && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (customTicker.trim()) {
                    setCompanyId(customTicker.trim().toUpperCase());
                  }
                }}
                className="flex items-center gap-1"
              >
                <input
                  type="text"
                  aria-label="Custom NSE Ticker"
                  placeholder="e.g. ITC.NS"
                  value={customTicker}
                  onChange={(e) => setCustomTicker(e.target.value)}
                  className="w-24 bg-[#FFFFFF] border-2 border-[#1C1917] focus:border-[#115E59] px-1.5 py-0.5 font-mono text-xs text-[#1C1917] focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 bg-[#115E59] hover:bg-[#0F4C48] text-white font-mono text-[10px] font-bold uppercase cursor-pointer"
                >
                  Go
                </button>
              </form>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleShockSubmit(topShockInput);
          }}
          className="flex-1 min-w-0 flex items-center gap-2.5"
        >
          <label
            htmlFor="shock-input"
            className="font-mono text-xs uppercase tracking-wider text-[#1C1917] font-semibold shrink-0"
          >
            Live Market Shock Simulator
          </label>
          <input
            id="shock-input"
            type="text"
            value={topShockInput}
            onChange={(e) => setTopShockInput(e.target.value)}
            className="flex-1 min-w-0 bg-[#FFFFFF] border-2 border-[#1C1917] px-3 py-1.5 font-mono text-xs text-[#1C1917] focus:outline-none focus:border-[#115E59] focus-visible:ring-2 focus-visible:ring-[#115E59]"
          />
          <button
            type="submit"
            disabled={isSubmittingShock}
            className="px-4 py-1.5 bg-[#115E59] text-white font-sans font-semibold text-xs uppercase tracking-wider border-2 border-[#1C1917] hover:bg-[#0F4C48] transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {isSubmittingShock ? "Running..." : "Inject & Re-run"}
          </button>
        </form>

        <div className="px-3 py-1.5 border-2 border-[#1C1917] bg-[#FAF6F0] shrink-0 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#115E59]" aria-hidden="true" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#1C1917]">
            ZERO-TRUST FIREWALL: ACTIVE
          </span>
        </div>
      </header>

      {/* 2. NAVIGATION TABS */}
      <nav
        aria-label="Module Navigation"
        role="tablist"
        className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-[#1C1917] pb-2"
      >
        <div className="flex flex-wrap items-center gap-2">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`panel-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 border-2 border-[#1C1917] font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? "bg-[#115E59] text-white font-bold"
                    : "bg-[#FFFFFF] text-[#1C1917] hover:bg-[#FAF6F0] font-semibold"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setShowCover(true)}
          aria-label="Back to Editorial Cover"
          className="inline-flex items-center gap-1.5 px-3 py-2 border-2 border-[#1C1917] bg-[#FFFFFF] hover:bg-[#FAF6F0] font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Cover</span>
        </button>
      </nav>

      {/* ACTIVE SHOCK BANNER */}
      {data?.active_shock_banner && (
        <div
          role="status"
          aria-live="polite"
          className={`${bannerStyle.container} px-4 py-3 flex flex-wrap items-center justify-between gap-3 font-mono text-xs tracking-wide shadow-sm`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className={`${bannerStyle.badgeBg} px-2 py-0.5 font-bold uppercase shrink-0`}>
              {bannerStyle.badgeText}
            </span>
            <span className="truncate">{data.active_shock_banner}</span>
          </div>
          <span className="opacity-80 uppercase shrink-0">FIREWALL ACTIVE</span>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div id="main-content" tabIndex={-1}>
        {loading && !data ? (
          <div className="bg-cream border border-ink p-8 font-mono text-sm text-ink" role="status">
            Loading Zero-Trust Epistemic Courtroom for Company {companyId}...
          </div>
        ) : error ? (
          <div
            role="alert"
            aria-live="assertive"
            className="bg-[#701A75] text-[#FAF6F0] border-2 border-[#1C1917] px-4 py-3 font-mono text-xs"
          >
            Error: {error}
          </div>
        ) : data ? (
          <Suspense
            fallback={
              <div className="bg-cream border border-ink p-8 font-mono text-xs text-ink">
                Loading module...
              </div>
            }
          >
            <div
              key={activeTab}
              id={`panel-${activeTab}`}
              role="tabpanel"
              aria-labelledby={`tab-${activeTab}`}
              className="animate-panel"
            >
              {activeTab === "crime-board" && <CrimeBoardTab data={data} />}
              {activeTab === "risk-lab" && <RiskLabTab portfolio={data.portfolio} />}
              {activeTab === "shock-audit" && (
                <ShockAuditTab
                  companyId={companyId}
                  baselineProb={data.verdict.beat_probability}
                  passages={data.passages}
                  lastShock={lastShock}
                  onExecuteShock={handleShockSubmit}
                  isSubmitting={isSubmittingShock}
                />
              )}
              {activeTab === "forecast-lab" && <ForecastLabTab forecast={data.forecast} />}
            </div>
          </Suspense>
        ) : null}
      </div>
    </div>
  );
}
