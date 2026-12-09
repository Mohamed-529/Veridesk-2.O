# VeriDesk AI 2.0 — The Zero-Trust Epistemic Market Courtroom

**Evidence Before Conviction.**  
An evidence-first, adversarial financial research desk with a Zero-Trust Security Firewall, multi-agent courtroom debate (`Bull`, `Bear`, `Forensic Skeptic`, `Judge`), deterministic Brier-scored forecasting, and Python/NumPy portfolio risk guardrails.

## Architecture

- **Backend (`backend/`)**: FastAPI, Pydantic v2, SQLite immutable evidence store, SHA-256 hashing, prompt-injection & rumour quarantine firewall, NumPy forecast & risk engines.
- **Frontend (`frontend/`)**: React 18, TypeScript, Vite, Tailwind CSS with 4 unified modules:
  1. `01. Crime Board` (Bull vs Bear vs Forensic Skeptic, Judge Verdict with English/தமிழ் toggle, Citation Glassbox)
  2. `02. Risk & Portfolio Lab` (10% single-stock cap, 25% sector cap, 8% max drawdown stress tests)
  3. `03. Shock & Security Audit` (Live Market Shock Simulator & Quarantine Log)
  4. `04. Forecast Lab` (Brier Score, Calibration Curve, Feature Attribution)

## Quick Start

```bash
# Backend
cd backend
pip install -r requirements.txt
python -m pytest -v
python -m uvicorn app.main:app --host 127.0.0.1 --port 8001

# Frontend (dev)
cd frontend
npm install
npm run build
```
