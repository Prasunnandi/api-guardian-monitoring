import time
import random
from typing import List, Optional
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(
    title="API Guardian — Automated Synthetic Monitoring & Latency Engine",
    description="Multi-Region API Observability, P50/P95/P99 Percentiles, SSL Auditing, and Outage Alerts",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ENDPOINTS_STORE = [
    {
        "endpoint_id": "EP-101",
        "service_name": "Core Auth Service",
        "method": "POST",
        "url_path": "/api/v2/oauth/token",
        "region": "us-east-1",
        "status_code": 200,
        "latency_p50_ms": 42,
        "latency_p95_ms": 118,
        "latency_p99_ms": 290,
        "uptime_pct_30d": 99.98,
        "ssl_days_remaining": 82,
        "health_status": "OPERATIONAL",
        "last_incident_detail": "None",
        "history": [
            {"time": "-60m", "latency": 45}, {"time": "-45m", "latency": 42},
            {"time": "-30m", "latency": 50}, {"time": "-15m", "latency": 41},
            {"time": "now", "latency": 42}
        ]
    },
    {
        "endpoint_id": "EP-102",
        "service_name": "Payment Gateway Webhook",
        "method": "POST",
        "url_path": "/api/v1/payments/charge",
        "region": "us-west-2",
        "status_code": 200,
        "latency_p50_ms": 88,
        "latency_p95_ms": 245,
        "latency_p99_ms": 610,
        "uptime_pct_30d": 99.95,
        "ssl_days_remaining": 45,
        "health_status": "OPERATIONAL",
        "last_incident_detail": "None",
        "history": [
            {"time": "-60m", "latency": 92}, {"time": "-45m", "latency": 86},
            {"time": "-30m", "latency": 89}, {"time": "-15m", "latency": 95},
            {"time": "now", "latency": 88}
        ]
    },
    {
        "endpoint_id": "EP-103",
        "service_name": "Catalog Search API",
        "method": "GET",
        "url_path": "/api/v3/products/search",
        "region": "eu-west-1",
        "status_code": 200,
        "latency_p50_ms": 28,
        "latency_p95_ms": 84,
        "latency_p99_ms": 165,
        "uptime_pct_30d": 99.99,
        "ssl_days_remaining": 120,
        "health_status": "OPERATIONAL",
        "last_incident_detail": "None",
        "history": [
            {"time": "-60m", "latency": 30}, {"time": "-45m", "latency": 28},
            {"time": "-30m", "latency": 27}, {"time": "-15m", "latency": 29},
            {"time": "now", "latency": 28}
        ]
    },
    {
        "endpoint_id": "EP-104",
        "service_name": "Customer Data Ingestion",
        "method": "POST",
        "url_path": "/api/v1/telemetry/events",
        "region": "ap-southeast-1",
        "status_code": 504,
        "latency_p50_ms": 420,
        "latency_p95_ms": 1850,
        "latency_p99_ms": 3400,
        "uptime_pct_30d": 98.42,
        "ssl_days_remaining": 14,
        "health_status": "DEGRADED_OUTAGE",
        "last_incident_detail": "Upstream Gateway Timeout in AP region; Redis buffer saturation",
        "history": [
            {"time": "-60m", "latency": 410}, {"time": "-45m", "latency": 890},
            {"time": "-30m", "latency": 1450}, {"time": "-15m", "latency": 2100},
            {"time": "now", "latency": 1850}
        ]
    },
    {
        "endpoint_id": "EP-106",
        "service_name": "Document OCR Parser",
        "method": "POST",
        "url_path": "/api/v1/documents/extract",
        "region": "us-east-2",
        "status_code": 429,
        "latency_p50_ms": 310,
        "latency_p95_ms": 1420,
        "latency_p99_ms": 2900,
        "uptime_pct_30d": 97.80,
        "ssl_days_remaining": 9,
        "health_status": "DEGRADED_OUTAGE",
        "last_incident_detail": "Upstream Rate Limit Exceeded; 429 Throttle Backpressure",
        "history": [
            {"time": "-60m", "latency": 280}, {"time": "-45m", "latency": 620},
            {"time": "-30m", "latency": 1100}, {"time": "-15m", "latency": 1540},
            {"time": "now", "latency": 1420}
        ]
    }
]

class ProbeRequest(BaseModel):
    url_path: str
    method: str = "GET"
    region: str = "us-east-1"

@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "API Guardian Observability & Synthetic Prober",
        "version": "1.0.0"
    }

@app.get("/api/v1/analytics/sla-summary")
def get_sla_summary():
    total = len(ENDPOINTS_STORE)
    operational = sum(1 for e in ENDPOINTS_STORE if e["health_status"] == "OPERATIONAL")
    degraded = total - operational
    avg_uptime = round(sum(e["uptime_pct_30d"] for e in ENDPOINTS_STORE) / total, 2)
    avg_p95 = round(sum(e["latency_p95_ms"] for e in ENDPOINTS_STORE) / total, 1)

    return {
        "total_monitored_endpoints": total,
        "operational_endpoints": operational,
        "degraded_outage_endpoints": degraded,
        "system_average_uptime_pct": avg_uptime,
        "global_average_p95_ms": avg_p95,
        "active_incidents": degraded
    }

@app.get("/api/v1/endpoints")
def list_endpoints():
    return ENDPOINTS_STORE

@app.get("/api/v1/endpoints/{endpoint_id}")
def get_endpoint(endpoint_id: str):
    ep = next((e for e in ENDPOINTS_STORE if e["endpoint_id"].upper() == endpoint_id.upper()), None)
    if not ep:
        raise HTTPException(status_code=404, detail="Endpoint not found")
    return ep

@app.post("/api/v1/synthetic/probe")
def run_synthetic_probe(req: ProbeRequest):
    # Simulated high-accuracy synthetic probe
    dns_time_ms = round(random.uniform(4.0, 12.0), 1)
    tcp_conn_ms = round(random.uniform(8.0, 22.0), 1)
    tls_handshake_ms = round(random.uniform(15.0, 35.0), 1)
    ttfb_ms = round(random.uniform(25.0, 65.0), 1)
    total_latency_ms = round(dns_time_ms + tcp_conn_ms + tls_handshake_ms + ttfb_ms, 1)

    return {
        "target": req.url_path,
        "method": req.method,
        "probe_region": req.region,
        "status_code": 200,
        "status_message": "OK",
        "breakdown": {
            "dns_lookup_ms": dns_time_ms,
            "tcp_connect_ms": tcp_conn_ms,
            "tls_handshake_ms": tls_handshake_ms,
            "ttfb_ms": ttfb_ms,
            "total_latency_ms": total_latency_ms
        },
        "ssl_certificate": {
            "issuer": "Let's Encrypt Authority X3",
            "valid_until": "2027-04-15",
            "days_remaining": 92,
            "tls_version": "TLS 1.3"
        }
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8003, reload=True)
