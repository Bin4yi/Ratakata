# Deploy Ratakata to Google Cloud Run

Region: **asia-south1** (Mumbai, the closest Cloud Run region to Sri Lanka). API keys live in **Secret Manager**, never in the image.

## 0. What you need

- A Google Cloud project with billing on, and the [Google Cloud CLI](https://cloud.google.com/sdk/docs/install) (`gcloud`).
- Your Gemini API key (https://aistudio.google.com/apikey), plus the Meta and OpenAI keys used as fallbacks.
- Docker Desktop (only for testing the image locally).

Pick your project ID once (the examples use `my-ratakata`).

## 1. One-time setup

**PowerShell**

```powershell
$PROJECT = "my-ratakata"
$REGION  = "asia-south1"
gcloud auth login
gcloud config set project $PROJECT
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
gcloud artifacts repositories create ratakata --repository-format=docker --location=$REGION
```

**bash**

```bash
PROJECT=my-ratakata; REGION=asia-south1
gcloud auth login
gcloud config set project $PROJECT
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com
gcloud artifacts repositories create ratakata --repository-format=docker --location=$REGION
```

## 2. Store the API keys in Secret Manager

**PowerShell** (the key is read from the prompt, so it does not stay in your shell history)

```powershell
$gem = Read-Host "Gemini API key" -AsSecureString
[System.Net.NetworkCredential]::new("", $gem).Password | gcloud secrets create GEMINI_API_KEY --data-file=-
$meta = Read-Host "Meta API key" -AsSecureString
[System.Net.NetworkCredential]::new("", $meta).Password | gcloud secrets create META_API_KEY --data-file=-
$oai = Read-Host "OpenAI API key" -AsSecureString
[System.Net.NetworkCredential]::new("", $oai).Password | gcloud secrets create OPENAI_API_KEY --data-file=-
```

**bash**

```bash
read -s -p "Gemini API key: " GEM; echo -n "$GEM" | gcloud secrets create GEMINI_API_KEY --data-file=-
read -s -p "Meta API key: " META; echo -n "$META" | gcloud secrets create META_API_KEY --data-file=-
read -s -p "OpenAI API key: " OAI; echo -n "$OAI" | gcloud secrets create OPENAI_API_KEY --data-file=-
```

Let Cloud Run read them (both shells):

```powershell
$NUM = gcloud projects describe $PROJECT --format="value(projectNumber)"
gcloud secrets add-iam-policy-binding GEMINI_API_KEY --member="serviceAccount:$NUM-compute@developer.gserviceaccount.com" --role=roles/secretmanager.secretAccessor
gcloud secrets add-iam-policy-binding META_API_KEY  --member="serviceAccount:$NUM-compute@developer.gserviceaccount.com" --role=roles/secretmanager.secretAccessor
gcloud secrets add-iam-policy-binding OPENAI_API_KEY --member="serviceAccount:$NUM-compute@developer.gserviceaccount.com" --role=roles/secretmanager.secretAccessor
```

## 3. Build and deploy

```powershell
gcloud builds submit --config cloudbuild.yaml
```

`cloudbuild.yaml` builds the Docker image, pushes it to Artifact Registry and deploys the `ratakata` service with the secrets attached. When it finishes, it prints the service URL.

Set the public URL (used in QR codes on maker pages):

```powershell
$URL = gcloud run services describe ratakata --region $REGION --format="value(status.url)"
gcloud run services update ratakata --region $REGION --update-env-vars PUBLIC_URL=$URL
```

## 4. Check it

```powershell
Invoke-RestMethod "$URL/api/health"
```

You should see `"demoMode": false`, both providers with `"keyPresent": true`, and `"trends": {"sample": false}`. Keys are never shown.

Prove the fallback: `gcloud run services update ratakata --region $REGION --update-env-vars AI_FORCE_FAIL=meta`, ask the coach a question, open the debug drawer (Settings → "Show AI details"): it says **openai**. Remove the variable afterwards with `--remove-env-vars AI_FORCE_FAIL`.

## 5. Demo-only deployment (no keys)

```powershell
gcloud run deploy ratakata-demo --source . --region $REGION --allow-unauthenticated --set-env-vars DEMO_MODE=true
```

## Database

The image contains a **seeded SQLite** database (`/app/prisma/demo.db`) — fine for a demo, but Cloud Run instances are stateless, so data written there disappears when an instance stops and is not shared between instances. For production:

1. Create a Cloud SQL for PostgreSQL instance.
2. Change `provider = "sqlite"` to `provider = "postgresql"` in `prisma/schema.prisma` (the only change; JSON is stored as text).
3. Store the connection string as a secret and add `--set-secrets=DATABASE_URL=DATABASE_URL:latest` (and `--add-cloudsql-instances`).
4. Run `npx prisma db push` once against the new database.

## Test the image locally

```powershell
docker build -t ratakata .
docker run --rm -p 8080:8080 -e DEMO_MODE=true ratakata
# open http://localhost:8080
```

## Cost notes

Cloud Run with `--min-instances=0` costs nothing when idle. Each AI request is billed by Google (Gemini), or by Meta or OpenAI when they are used as fallbacks; Demo Mode makes no paid calls.
