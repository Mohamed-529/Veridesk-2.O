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
        container: "bg-[#4A0A0A] text-[#E8D2B5] border border-[#1C1917]",
        badgeBg: "bg-[#E8D2B5] text-[#4A0A0A]",
        badgeText: "QUARANTINED",
      };
    }
    if (lastShock?.shock_type === "UNVERIFIED_RUMOUR") {
      return {
        container: "bg-[#D8B498] text-[#590907] border-2 border-[#590907]",
        badgeBg: "bg-[#590907] text-[#E8D2B5]",
        badgeText: "NOISE REJECTED",
      };
    }
    return {
      container: "bg-[#1C1917] text-[#E8D2B5] border border-[#1C1917]",
      badgeBg: "bg-[#D97706] text-[#1C1917]",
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
    <div className="min-h-screen flex flex-col bg-sage text-ink p-6 gap-4 max-w-[1440px] mx-auto">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-50 bg-burgundy text-cream px-3 py-1.5 font-mono text-xs border border-ink"
      >
        Skip to main content
      </a>
      {/* 1. TOP COMMAND BAR */}
      <header className="bg-cream border border-ink px-5 py-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 shrink-0">
          <div className="flex flex-col">
            <span className="font-serif font-bold text-xl tracking-tight text-burgundy leading-none">
              VERIDESK AI 2.0
            </span>
            <span className="font-mono text-[11px] uppercase tracking-widest text-ink-muted mt-1">
              Evidence Before Conviction
            </span>
          </div>
          <div className="border-2 border-[#1C1917] bg-[#FAF6F0] px-3 py-1.5 flex items-center gap-2 focus-within:border-[#590907]">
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
              className="bg-[#FAF6F0] border-0 p-0 pr-5 font-mono text-xs font-bold text-ink focus:ring-0 cursor-pointer"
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
                  className="w-24 bg-white border border-ink px-1.5 py-0.5 font-mono text-xs text-ink"
                />
                <button
                  type="submit"
                  className="px-2 py-0.5 bg-burgundy text-cream font-mono text-[10px] font-bold uppercase cursor-pointer"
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
            className="font-mono text-xs uppercase tracking-wider text-ink font-semibold shrink-0"
          >
            Live Market Shock Simulator
          </label>
          <input
            id="shock-input"
            type="text"
            value={topShockInput}
            onChange={(e) => setTopShockInput(e.target.value)}
            className="flex-1 min-w-0 bg-[#FAF6F0] border-2 border-[#1C1917] px-3 py-1.5 font-mono text-xs text-ink focus:outline-none focus:border-[#590907] focus-visible:ring-2 focus-visible:ring-[#590907]"
          />
          <button
            type="submit"
            disabled={isSubmittingShock}
            className="px-4 py-1.5 bg-burgundy text-cream font-sans font-semibold text-xs uppercase tracking-wider border border-ink hover:bg-burgundy-hover transition-colors shrink-0 disabled:opacity-50 cursor-pointer"
          >
            {isSubmittingShock ? "Running..." : "Inject & Re-run"}
          </button>
        </form>

        <div className="px-3 py-1.5 border-2 border-ink bg-cream-muted shrink-0 inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-burgundy" aria-hidden="true" />
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-ink">
            ZERO-TRUST FIREWALL: ACTIVE
          </span>
        </div>
      </header>

      {/* 2. NAVIGATION TABS */}
      <nav
        aria-label="Module Navigation"
        role="tablist"
        className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink pb-2"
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
                className={`px-4 py-2 border border-ink font-mono text-xs uppercase tracking-wider transition-colors cursor-pointer ${
                  active
                    ? "bg-burgundy text-cream font-bold"
                    : "bg-cream text-ink hover:bg-cream-muted font-semibold"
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
          className="inline-flex items-center gap-1.5 px-3 py-2 border border-ink bg-cream hover:bg-cream-muted font-mono text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer"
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
            className="bg-[#4A0A0A] text-[#E8D2B5] border border-[#1C1917] px-4 py-3 font-mono text-xs"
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
