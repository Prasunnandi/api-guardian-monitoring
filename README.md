# API Guardian — Synthetic API Observability & Latency Engine

[![License: MIT](https://img.shields.io/badge/License-MIT-cyan.svg)](LICENSE)
[![Python](https://img.shields.io/badge/Python-v3.11-3776ab.svg)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-v0.110-009688.svg)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/React-v18.x-blue.svg)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v3.x-38bdf8.svg)](https://tailwindcss.com/)
[![Dataset: Kaggle](https://img.shields.io/badge/Dataset-Kaggle%20Synthetic%20APM-orange.svg)](data/kaggle_synthetic_api_monitoring_benchmark.csv)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED.svg)](https://www.docker.com/)

API Guardian is an automated API synthetic monitoring and edge observability platform. Engineered for Site Reliability Engineers (SREs) and DevOps teams, it performs proactive global endpoint probing, calculates real-time latency percentiles (P50, P95, P99), audits SSL certificate lifespans, and automatically triggers incident webhooks upon service degradation.

---

## 📸 System Dashboard & Synthetic Latency Grid

![API Guardian Dashboard](docs/screenshots/dashboard.png)

---

## 🌟 Key Capabilities & Standout Features

- **Multi-Region Synthetic Probing**: Emits periodic health probes from 4 edge regions (`us-east-1`, `us-west-2`, `eu-west-1`, `ap-southeast-1`) validating status codes and response integrity.
- **Latency Percentile Telemetry**: Continuous computation of P50, P95, and P99 latency percentiles to detect micro-outages and tail-latency regressions.
- **Diagnostic Network Waterfall**: Inspects granular network timing: DNS resolution, TCP SYN/ACK handshake, TLS 1.3 negotiation, and Time-to-First-Byte (TTFB).
- **Proactive SSL Certificate Auditing**: Tracks expiration countdowns and flags certificates nearing expiration ($<30$ days) to prevent outage risks.
- **Automated Incident Webhook Dispatch**: Triggers alerts to PagerDuty and Slack when endpoints breach latency SLOs or return 5xx errors.

---

## 🏛 Architecture Overview

```mermaid
graph TD
    Client[React + Tailwind SRE Operations Console]
    API[Python FastAPI Observability Broker]
    EdgeProber[Global Synthetic Probers us-east, us-west, eu-west, ap-southeast]
    TargetAPIs[Production Core Auth, Payments, Search, Telemetry APIs]
    Alerts[(PagerDuty & Slack Incident Webhooks)]

    Client -->|Run On-Demand Probes| API
    API -->|Trigger Probes| EdgeProber
    EdgeProber -->|HTTP / TLS Synthetic Pings| TargetAPIs
    EdgeProber -->|Latency Percentiles & SLOs| API
    API -->|Outage Degraded Event| Alerts
```

---

## 📊 Dataset Benchmark

The repository includes a curated benchmark in [`data/kaggle_synthetic_api_monitoring_benchmark.csv`](data/kaggle_synthetic_api_monitoring_benchmark.csv) covering:
- `endpoint_id`: Unique endpoint token (e.g., `EP-101`)
- `service_name` & `url_path`: API microservice and route
- `region`: Global probing point
- `status_code`: HTTP response status (200, 504, 429)
- `latency_p50_ms`, `latency_p95_ms`, `latency_p99_ms`: Latency percentiles
- `uptime_pct_30d`: Monthly availability SLA percentage
- `ssl_days_remaining`: Certificate expiration countdown
- `health_status` & `last_incident_detail`: Diagnostic outage root cause

---

## 🔌 API Reference

| Endpoint | Method | Description |
| :--- | :--- | :--- |
| `/health` | `GET` | Health check & probe daemon status |
| `/api/v1/analytics/sla-summary` | `GET` | Aggregated uptime SLA, global P95 latency, and active incidents |
| `/api/v1/endpoints` | `GET` | List all monitored API services with live metrics |
| `/api/v1/endpoints/{endpoint_id}` | `GET` | Retrieve detailed telemetry history for an endpoint |
| `/api/v1/synthetic/probe` | `POST` | Execute on-demand synthetic HTTP probe with diagnostic timing waterfall |

---

## 🚀 Quickstart Guide

### Option 1: Docker Compose (Recommended)

```bash
docker-compose up --build
```
- Web Application: `http://localhost:3008`
- FastAPI Interactive Swagger: `http://localhost:8003/docs`

### Option 2: Local Development

#### 1. Backend Service
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8003
```

#### 2. Frontend Application
```bash
cd frontend
npm install
npm run dev
```

---

## 📄 License
This project is licensed under the MIT License.
