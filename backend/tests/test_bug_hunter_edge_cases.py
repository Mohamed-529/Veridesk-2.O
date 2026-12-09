import asyncio
import time
from fastapi.testclient import TestClient

from app.cache import TTLCache
from app.forecast_engine import compute_brier_score
from app.llm_client import call_groq_json
from app.main import _shock_timestamps, app
from app.risk_engine import run_risk_engine


def test_unknown_company_returns_404():
    with TestClient(app) as client:
        r1 = client.get("/api/research/XYZ99")
        assert r1.status_code == 404
        r2 = client.post(
            "/api/shock",
            json={"company_id": "XYZ99", "feed_text": "RBI rate hike 50 bps"},
        )
        assert r2.status_code == 404


def test_oversized_and_whitespace_shock_inputs_rejected():
    with TestClient(app) as client:
        too_long = "A" * 501
        r_long = client.post("/api/shock", json={"company_id": "A17", "feed_text": too_long})
        assert r_long.status_code == 422

        whitespace_only = "       "
        r_ws = client.post("/api/shock", json={"company_id": "A17", "feed_text": whitespace_only})
        assert r_ws.status_code == 400


def test_shock_rate_limiter_enforces_429():
    _shock_timestamps.clear()
    with TestClient(app) as client:
        for _ in range(30):
            _shock_timestamps.append(time.monotonic())
        r = client.post(
            "/api/shock",
            json={"company_id": "A17", "feed_text": "RBI rate hike +25 bps"},
        )
        assert r.status_code == 429
    _shock_timestamps.clear()


def test_ttl_cache_eviction_and_expiration():
    cache = TTLCache[str](max_entries=2, ttl_seconds=1)
    cache.set("K1", "v1")
    cache.set("K2", "v2")
    cache.set("K3", "v3")  # Evicts K1
    assert cache.get("K1") is None
    assert cache.get("K2") == "v2"
    time.sleep(1.05)
    assert cache.get("K2") is None


def test_llm_client_returns_none_without_api_key(monkeypatch):
    monkeypatch.delenv("GROQ_API_KEY", raising=False)
    res = asyncio.run(call_groq_json("system", "user"))
    assert res is None


def test_risk_engine_adjusts_a17_under_macro_shock():
    stressed = run_risk_engine(shock_delta_pct=-6)
    a17 = next(h for h in stressed.holdings if h.company_code.startswith("A17"))
    assert a17.target_weight_pct < 10.0
    assert a17.target_weight_pct >= 6.0


def test_empty_brier_predictions_returns_random_baseline():
    assert compute_brier_score([]) == 0.25
