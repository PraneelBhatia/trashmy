# GCP deployment (trashmytech / Gemm4)

Uses **what you already have**: FastAPI, Playwright, Cerebras text, Gemini vision, Redis cache, Postgres persistence. No Modal required on GCP.

## Architecture

```mermaid
flowchart LR
  subgraph client
    Next[Next.js frontend]
  end
  subgraph gcp [Google Cloud]
    CR[Cloud Run API 4GiB]
    SQL[(Cloud SQL Postgres)]
    Redis[(Memorystore Redis)]
    SM[Secret Manager]
    Gemini[Gemini API]
  end
  subgraph external
    CB[Cerebras API]
  end
  Next -->|HTTPS + WSS| CR
  CR --> SQL
  CR --> Redis
  CR --> SM
  CR --> Gemini
  CR --> CB
```

| Component | GCP service | Notes |
|-----------|-------------|--------|
| API + WebSocket + Playwright | **Cloud Run** | 4 GiB RAM, 3600s timeout, session affinity for WS |
| Postgres | **Cloud SQL** | `DATABASE_URL` already wired in `db/connection.py` |
| Cache / rate limits | **Memorystore Redis** | `REDIS_URL` TCP — works with existing `redis_client.py` |
| Secrets | **Secret Manager** | Cerebras, Gemini, DB, Redis |
| CI/CD | **Cloud Build** | `deploy/gcp/cloudbuild.yaml` |
| Frontend | **Firebase Hosting** or **Cloud Run** | Point `NEXT_PUBLIC_API_URL` at Cloud Run URL |

## Why not Modal on GCP?

You have GCP. Run browsers **inside Cloud Run** with lean settings (`NUM_BROWSERS=1`, `BROWSER_CONCURRENCY=2`, crawl-then-swarm). One audit ≈ 1–2 GiB peak instead of 6+ GiB.

When you outgrow a single Cloud Run instance:

1. **Scale up**: Cloud Run `8Gi` / `max-instances=5` with Redis-backed job state (replace in-memory `tests_store`).
2. **Scale out workers**: **Compute Engine** `e2-standard-4` running the same Docker image as a worker pool, API stays on Cloud Run.
3. **Queue**: **Cloud Tasks** → worker HTTP endpoint (same codebase, `WORKER_MODE=true` later).

## Quick start

```bash
export PROJECT_ID=your-project
export REGION=us-central1

chmod +x deploy/gcp/setup.sh
./deploy/gcp/setup.sh

# First deploy
gcloud builds submit --config deploy/gcp/cloudbuild.yaml .
```

Get the service URL:

```bash
gcloud run services describe trashmytech-api --region=us-central1 --format='value(status.url)'
```

Frontend `.env.production`:

```env
NEXT_PUBLIC_API_URL=https://trashmytech-api-xxxxx-uc.a.run.app
NEXT_PUBLIC_WS_URL=wss://trashmytech-api-xxxxx-uc.a.run.app
```

## Cloud Run settings (defaults in cloudbuild.yaml)

| Setting | Value | Why |
|---------|-------|-----|
| Memory | 4 GiB | One Chromium + 2 contexts |
| CPU | 2 | Playwright + Cerebras I/O |
| Timeout | 3600s | Deep audits |
| Concurrency | 4 | Limit parallel audits per instance |
| Session affinity | on | WebSocket stickiness |
| `USE_MODAL` | false | Browsers run in-container |

## Cost-conscious MVP

- Cloud Run min-instances **0** (cold starts OK for demos)
- Cloud SQL **db-f1-micro** or skip DB initially (app degrades gracefully)
- Memorystore **1 GB Basic** or skip Redis (cache disabled)
- `ANALYSIS_MODE=lite` (no paid Google PageSpeed etc.)
- `SKIP_STEP_SCREENSHOTS=true`

## Local parity

Same Docker image as production:

```bash
docker build -t trashmytech-api -f backend/Dockerfile backend
docker run --rm -p 8000:8000 --env-file .env trashmytech-api
```
