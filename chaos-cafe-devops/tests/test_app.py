import json
from app.main import app

def test_health_endpoint():
    client = app.test_client()
    response = client.get("/health")
    assert response.status_code == 200
    assert response.get_json()["status"] == "ok"

def test_status_endpoint_has_expected_state():
    client = app.test_client()
    response = client.get("/api/status")
    assert response.status_code == 200
    payload = response.get_json()
    assert payload["service"] == "chaos-cafe"
    assert payload["machine"] in {"ready", "slow", "down"}

def test_home_page_renders():
    client = app.test_client()
    response = client.get("/")
    assert response.status_code == 200
    assert b"CHAOS" in response.data

def test_metrics_endpoint():
    client = app.test_client()
    response = client.get("/metrics")
    assert response.status_code == 200
    assert b"chaos_cafe" in response.data
