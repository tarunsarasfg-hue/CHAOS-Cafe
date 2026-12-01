import os
import random
from datetime import datetime, timezone

from flask import Flask, jsonify, render_template
from prometheus_client import Counter, Gauge, generate_latest, CONTENT_TYPE_LATEST

app = Flask(__name__)

REQUESTS = Counter("chaos_cafe_requests_total", "Total HTTP requests", ["endpoint"])
MACHINE_STATE = Gauge("chaos_cafe_machine_state", "Machine state: ready=2, slow=1, down=0")
STATUS_CHOICES = [
    {"state": "ready", "message": "All systems brewing. Your coffee is on its way.", "code": 2},
    {"state": "slow", "message": "The barista is moving at espresso-turtle speed.", "code": 1},
    {"state": "down", "message": "The coffee machine needs a tiny existential break.", "code": 0},
]

def current_status():
    # Random on each request to make the chaos visible and memorable.
    return random.choice(STATUS_CHOICES)

@app.get("/")
def home():
    REQUESTS.labels("/").inc()
    status = current_status()
    MACHINE_STATE.set(status["code"])
    return render_template(
        "index.html",
        status=status,
        checked_at=datetime.now(timezone.utc).strftime("%H:%M:%S UTC"),
    )

@app.get("/api/status")
def api_status():
    REQUESTS.labels("/api/status").inc()
    status = current_status()
    MACHINE_STATE.set(status["code"])
    return jsonify({
        "service": "chaos-cafe",
        "machine": status["state"],
        "message": status["message"],
        "checked_at": datetime.now(timezone.utc).isoformat(),
    })

@app.get("/health")
def health():
    # Liveness check: confirms the web process can answer HTTP requests.
    REQUESTS.labels("/health").inc()
    return jsonify({"status": "ok", "service": "chaos-cafe"}), 200

@app.get("/metrics")
def metrics():
    return generate_latest(), 200, {"Content-Type": CONTENT_TYPE_LATEST}

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.getenv("PORT", "5000")))
