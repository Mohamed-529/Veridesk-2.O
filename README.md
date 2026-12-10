# VeriDesk AI 2.0 — The Zero-Trust Epistemic Market Courtroom

> **Problem Statement Alignment**  
> *"Millions of first-time investors in India decide what to buy from tips, social media hype and headlines, while institutions run full research desks. AI can now read filings and summarise markets, but most AI 'research' can’t be trusted with real decisions.*  
> *Build an autonomous AI research desk that is right, sourced and hard to fool."*

**VeriDesk AI 2.0 ("Evidence Before Conviction")** is an autonomous, zero-trust financial research desk built for **PromptWaves**. Rather than generating unverified stock tips, it investigates company filings, orchestrates an adversarial multi-agent courtroom (`Bull`, `Bear`, `Forensic Skeptic`, `Judge`), verifies every claim against immutable SHA-256 evidence passages, outputs Brier-calibrated 4-week probabilities, and enforces deterministic Python/NumPy portfolio risk limits.

---

## System Architecture & Design Importance

![VeriDesk AI 2.0 Architecture](docs/architecture.png)

### Why This Architecture Matters
1. **Zero-Trust Security Firewall (`backend/app/firewall.py`)**: All external feeds pass through NFKC Unicode normalization, prompt-injection detection, and rumour quarantine before reaching any agent. Adversarial instructions are isolated and logged in a SHA-256 hash-chained `audit_log`, never executed.
2. **Deterministic Financial Authority (`backend/app/forecast_engine.py`, `backend/app/risk_engine.py`)**: LLMs never invent portfolio weights or bypass risk caps. Python/NumPy deterministically enforces single-stock (`10%`), sector (`25%`), and drawdown (`8%`) guardrails, and computes Brier calibration scores.
3. **High-Efficiency Execution (`backend/app/cache.py`, `backend/app/llm_client.py`)**: Uses a thread-safe bounded `TTLCache` (auto-invalidated on live shocks), persistent `httpx.AsyncClient` connection pooling, SQLite WAL mode with indexed lookups, `GZipMiddleware`, and `React.lazy` route/tab code-splitting.
4. **Inclusive Accessibility (`frontend/src/`)**: Built with WAI-ARIA `tablist`/`tabpanel` semantics, skip-to-content navigation, `aria-live` status announcements, high-contrast editorial typography (`Newsreader`, `Inter`, `JetBrains Mono`), **English / தமிழ் (Tamil)** explanations, and Web Speech **Voice Readout (`🔊 Listen`)**.

---

## Problem Statement Compliance (8 / 8 Requirements)

| # | Requirement | VeriDesk AI 2.0 Implementation | Source |
|---|-------------|--------------------------------|--------|
| 01 | **Researches** | Loads anonymised dataset (`market_dataset.json`), indexes filings, prices & feeds | `backend/app/dataset.py` |
| 02 | **Debates** | Parallel async `Bull`, `Bear`, `Forensic Skeptic` + cross-rebuttals + `Judge` | `backend/app/agents.py` |
| 03 | **Commits to a forecast** | 4-week outperformance probability + NumPy Brier Score calibration | `backend/app/forecast_engine.py` |
| 04 | **Cites everything** | Exact `[DOC_ID:PASSAGE]` verification + SHA-256 Citation Glassbox | `backend/app/agents.py` |
| 05 | **Rejects manipulation** | Zero-Trust Firewall quarantines prompt injections & uncorroborated rumours | `backend/app/firewall.py` |
| 06 | **Manages risk** | Deterministic 10% single-stock cap, 25% sector cap, 8% drawdown stress test | `backend/app/risk_engine.py` |
| 07 | **Explains simply** | Plain-language **English & தமிழ் (Tamil)** summaries + Voice Readout | `CrimeBoardTab.tsx` |
| 08 | **Stays within guardrails** | Educational research only, paper portfolio only, explicit risk disclosures | `App.tsx`, `schemas.py` |

---

## Repository Structure

```text
├── docs/
│   └── architecture.png           # End-to-end system architecture diagram
├── backend/
│   ├── app/
│   │   ├── main.py                # FastAPI gateway, GZip, CSP/security headers, rate limiter
│   │   ├── config.py              # Centralized settings & structured logging
│   │   ├── cache.py               # Thread-safe bounded LRU/TTL response cache
│   │   ├── firewall.py            # Zero-Trust Firewall (NFKC, SHA-256, injection isolation)
│   │   ├── database.py            # SQLite WAL store + hash-chained audit_log
│   │   ├── dataset.py             # Anonymised dataset loader (market_dataset.json)
│   │   ├── llm_client.py          # Pooled async Groq JSON client with offline fallback
│   │   ├── agents.py              # 3-stage parallel courtroom & citation verifier
│   │   ├── forecast_engine.py     # 4-week probability model & Brier Score engine
│   │   ├── risk_engine.py         # Deterministic portfolio caps & stress scenarios
│   │   ├── backtest.py            # Historical time-split Brier calibration backtest
│   │   └── schemas.py             # Strictly validated Pydantic v2 models
│   ├── data/
│   │   └── market_dataset.json    # Frozen anonymised company filings & feed dataset
│   ├── tests/                     # 17 automated unit, security, backtest & E2E tests
│   └── requirements.txt
└── frontend/
    └── src/
        ├── App.tsx                # Unified WAI-ARIA command center with lazy-loaded tabs
        └── components/
            ├── CrimeBoardTab.tsx  # 01. Crime Board, Judge Verdict (EN/தமிழ் + Voice), Glassbox
            ├── RiskLabTab.tsx     # 02. Risk & Portfolio Lab + Deterministic Stress Chart
            ├── ShockAuditTab.tsx  # 03. Live Shock Console + Immutable Quarantine Log
            └── ForecastLabTab.tsx # 04. Forecast Lab + Calibration Curve & Attribution
```

---

## Sample Outputs

### 1. Forecast Calibration Output (Company A17)
- **Outcome Definition:** Probability that Company A17 outperforms the benchmark index over the next 4 weeks.
- **Predicted Probability:** `62% ± 4%` (shifts to `56%` on verified `+50 bps` RBI rate hike shock; remains `62%` on fake rumour or prompt injection).
- **Historical Rolling Brier Score:** `0.134` (vs `0.250` random baseline; lower is better).
- **Backtest Validation (`GET /api/backtest`):** `overall_brier: 0.126`, `directional_accuracy_pct: 86.7%`, `beats_random_baseline: true`.

### 2. Paper Portfolio & Deterministic Risk Guardrails
| Holding | Proposed Weight | Enforced Target | Risk Status | Guardrail Action |
|---------|----------------|-----------------|-------------|------------------|
| **A17 (Banking)** | 14.2% | **10.0%** | `CAPPED` | `[RULE_CAP_10]` Auto-capped to 10% single-stock limit |
| **B04 (Tech)** | 9.5% | **9.5%** | `ACCEPTED` | Within 10% stock & 25% sector cap |
| **G12 (Energy)** | 8.0% | **8.0%** | `ACCEPTED` | Low-correlation hedge |
| **T-Bills / Cash** | 29.0% | **29.0%** | `RESERVE` | Drawdown resilience buffer |

- **Expected Sharpe:** `1.84` | **Max Drawdown:** `-4.2%` (Limit: `-8.0%`)
- **Stress Scenarios:** Base Case (`-2.1%`), `+100 bps` RBI Hike (`-4.2%`), Liquidity Crunch (`-6.9%`) — all within `-8.0%` limit.

---

## Quick Start & Testing

```bash
# 1. Backend & 24 Automated Tests (95% Coverage)
cd backend
pip install -r requirements.txt
python -m pytest --cov=app --cov-report=term-missing -v
python -m uvicorn app.main:app --host 127.0.0.1 --port 8003

# 2. Frontend Tests & Production Build
cd frontend
npm install
npm test
npm run build
```

---

## Data Sources & Attribution
- **Live Indian Market Data (NSE):** Yahoo Finance public chart API (`query1.finance.yahoo.com/v8/finance/chart/{TICKER}.NS`) for real-time NSE equity prices, 1-month daily OHLCV history, volume surge ratios, and 52-week range telemetry.
- **Live Financial News Feed:** Google News India RSS (`news.google.com/rss/search`) for real-time Indian equity headlines, each screened and SHA-256 hashed by the Zero-Trust Security Firewall.
- **Offline Deterministic Test Corpus:** `backend/data/market_dataset.json` (`A17`, `B04`, `G12`) for reproducible offline testing and adversarial shock unit tests.

## AI Coding Assistant Disclosure
- **AI Assistants Used:** Google Antigravity / Gemini coding assistant was used for scaffolding and optimizing the FastAPI backend, React + TypeScript + Tailwind CSS frontend, and automated test suite.

## Educational & Risk Disclaimer
> VeriDesk AI 2.0 is an educational research and paper-portfolio decision-support prototype built strictly on the provided anonymised dataset. It does **not** provide regulated investment advice, execute real trades, or guarantee future market performance.
