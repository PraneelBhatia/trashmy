#!/usr/bin/env bash
# One-time GCP bootstrap for trashmytech (Gemm4).
# Usage: PROJECT_ID=my-gcp-project REGION=us-central1 ./deploy/gcp/setup.sh

set -euo pipefail

PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}"
REGION="${REGION:-us-central1}"
SERVICE="${SERVICE:-trashmytech-api}"

echo "==> Project: $PROJECT_ID  Region: $REGION"

gcloud config set project "$PROJECT_ID"

echo "==> Enabling APIs..."
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  sqladmin.googleapis.com \
  redis.googleapis.com \
  vpcaccess.googleapis.com

echo "==> Artifact Registry..."
gcloud artifacts repositories describe trashmytech \
  --location="$REGION" 2>/dev/null || \
gcloud artifacts repositories create trashmytech \
  --repository-format=docker \
  --location="$REGION" \
  --description="trashmytech API images"

echo "==> Cloud Build permissions for Cloud Run deploy..."
PROJECT_NUMBER="$(gcloud projects describe "$PROJECT_ID" --format='value(projectNumber)')"
CB_SA="${PROJECT_NUMBER}@cloudbuild.gserviceaccount.com"
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${CB_SA}" \
  --role="roles/run.admin" --quiet >/dev/null
gcloud projects add-iam-policy-binding "$PROJECT_ID" \
  --member="serviceAccount:${CB_SA}" \
  --role="roles/iam.serviceAccountUser" --quiet >/dev/null

echo ""
echo "==> Create secrets (paste values when prompted, or skip if they exist):"
for name in gemini-api-key cerebras-api-key database-url redis-url; do
  if gcloud secrets describe "$name" >/dev/null 2>&1; then
    echo "  secret $name already exists"
  else
    echo "  Creating secret: $name"
    read -r -p "  Value for $name (or empty to skip): " val
    if [[ -n "$val" ]]; then
      printf '%s' "$val" | gcloud secrets create "$name" --data-file=-
    fi
  fi
done

echo ""
echo "==> Optional: Cloud SQL (Postgres 15)"
echo "  gcloud sql instances create trashmytech-db \\"
echo "    --database-version=POSTGRES_15 --tier=db-f1-micro --region=$REGION"
echo "  gcloud sql databases create trashmytech --instance=trashmytech-db"
echo ""
echo "==> Optional: Memorystore Redis (Basic 1 GB)"
echo "  gcloud redis instances create trashmytech-cache \\"
echo "    --size=1 --region=$REGION --redis-version=redis_7_0"
echo "  REDIS_URL=redis://<host>:6379  (store in secret redis-url)"
echo ""
echo "==> Deploy:"
echo "  gcloud builds submit --config deploy/gcp/cloudbuild.yaml ."
echo ""
echo "==> Frontend (.env.production):"
echo "  NEXT_PUBLIC_API_URL=https://<cloud-run-url>"
echo "  NEXT_PUBLIC_WS_URL=wss://<cloud-run-url>"
