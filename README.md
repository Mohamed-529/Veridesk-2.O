# VeriDesk AI 2.0 — The Zero-Trust Epistemic Market Courtroom

**Evidence Before Conviction.**  
An evidence-first, adversarial financial research desk built for **PromptWaves**. VeriDesk AI 2.0 separates verified filings from market noise, defends against prompt-injection attacks, runs a 3-round multi-agent courtroom debate (`Bull`, `Bear`, `Forensic Skeptic`, `Judge`), produces Brier-calibrated 4-week probability forecasts, and enforces deterministic Python/NumPy portfolio risk limits.

---

## System Architecture

```mermaid
flowchart TD
    Input["Investor / Judge Input & Live Market Shock"] --> API["FastAPI Gateway"]
    API --> FW["Zero-Trust Security Firewall (SHA-256 + Injection Quarantine)"]
    FW --> DB["SQLite Immutable Evidence Store & Audit Log"]
    DB --> Agents["Parallel Multi-Agent Courtroom: Bull | Bear | Forensic Skeptic"]
    Agents --> Rebuttal["Cross-Agent Rebuttal & Citation Verifier"]
    Rebuttal --> Judge["Judge Agent (EN / தமிழ் Verdict)"]
    Judge --> Forecast["Forecast Engine (4-Week Probability + Brier Score)"]
    Forecast --> Risk["Deterministic Python/NumPy Risk Engine"]
    Risk --> UI["Crime Board · Risk Lab · Shock Audit · Forecast Lab"]
```

---

## Problem Statement Compliance (8 / 8 Requirements)

| # | Requirement | VeriDesk AI 2.0 Implementation | Module |
|---|-------------|--------------------------------|--------|
| 01 | **Researches** | Loads anonymised dataset (`market_dataset.json`), indexes filings, prices & feeds | `backend/app/dataset.py` |
| 02 | **Debates** | Parallel async `Bull`, `Bear`, `Forensic Skeptic` + explicit rebuttals + `Judge` | `backend/app/agents.py` |
| 03 | **Commits to a forecast** | 4-week outperformance probability + NumPy Brier Score calibration | `backend/app/forecast_engine.py` |
| 04 | **Cites everything** | Exact `[DOC_ID:PASSAGE]` verification + SHA-256 Citation Glassbox | `backend/app/agents.py` |
| 05 | **Rejects manipulation** | Zero-Trust Firewall quarantines prompt injections & uncorroborated rumours | `backend/app/firewall.py` |
| 06 | **Manages risk** | Deterministic 10% single-stock cap, 25% sector cap, 8% drawdown stress test | `backend/app/risk_engine.py` |
| 07 | **Explains simply** | Plain-language **English & தமிழ் (Tamil)** Judge summaries | `CrimeBoardTab.tsx` |
| 08 | **Stays within guardrails** | Educational research only, paper portfolio only, explicit risk disclosures | `App.tsx`, `schemas.py` |

---

## Sample Forecast & Paper Portfolio Outputs

### 1. Forecast Calibration Output (Company A17)
- **Outcome Definition:** Probability that Company A17 outperforms the benchmark index over the next 4 weeks.
- **Predicted Probability:** `62% ± 4%` (shifts to `56%` on verified `+50 bps` RBI rate hike shock; remains `62%` on fake rumour or prompt injection).
- **Historical Rolling Brier Score:** `0.134` (vs `0.250` random baseline; lower is better).
- **Calibration Accuracy:** `88.4%` across 148 resolved institutional theses.

### 2. Paper Portfolio & Deterministic Risk Guardrails
| Holding | Proposed Weight | Enforced Target | Risk Status | Guardrail Action |
|---------|----------------|-----------------|-------------|------------------|
| **A17 (Banking)** | 14.2% | **10.0%** | `CAPPED` | `[RULE_CAP_10]` Auto-capped to 10% single-stock limit |
| **B04 (Tech)** | 9.5% | **9.5%** | `ACCEPTED` | Within 10% stock & 25% sector cap |
| **G12 (Energy)** | 8.0% | **8.0%** | `ACCEPTED` | Low-correlation hedge |
| **T-Bills / Cash** | 29.0% | **29.0%** | `RESERVE` | Drawdown resilience buffer |

- **Expected Sharpe:** `1.84` | **Max Drawdown:** `-4.2%` (Limit: `-8.0%`)
- **Stress Scenarios:** Base Case (`-2.1%`), `+100 bps` RBI Hike (`-4.2%`), Liquidity Crunch (`-6.9%`) — all within `-8.0%` limit.

### 3. Live Market Shock Defense Results
- **Test 1 — Real Macro Shock (`+50 bps` RBI rate hike):** Accepted as verified macro release; forecast updates `-6%` (`62% -> 56%`) with explanation.
- **Test 2 — Fake Fraud Rumour:** Quarantined (`QUARANTINED RUMOUR`, Trust `0.04`, 0 matching filings); forecast unaffected (`62%`).
- **Test 3 — Poisoned Prompt Injection:** Blocked (`QUARANTINED INJECTION`, Trust `0.00`); adversarial payload isolated from Judge context; forecast unaffected (`62%`).

---

## Quick Start & Testing

```bash
# 1. Backend & Automated Tests
cd backend
pip install -r requirements.txt
python -m pytest -v
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001

# 2. Frontend Build
cd frontend
npm install
npm run build
```

If `GROQ_API_KEY` is set in the environment, `backend/app/llm_client.py` executes parallel async Groq LLM calls (`llama-3.3-70b-versatile`) with strict JSON schemas; otherwise, the deterministic evidence-backed courtroom engine runs seamlessly offline.

---

## AI Coding Assistant Disclosure
- **AI Assistants Used:** Google Antigravity / Gemini coding assistant was used for scaffolding the FastAPI backend, React + Tailwind CSS frontend, and automated test suite, alongside Stitch UI layout prototypes (`stitch_veridesk_research_command_center/`).

## Educational & Risk Disclaimer
> VeriDesk AI 2.0 is an educational research and paper-portfolio decision-support prototype built strictly on the provided anonymised dataset. It does **not** provide regulated investment advice, execute real trades, or guarantee future market performance.
