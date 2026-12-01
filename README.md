# Chaos Café — DevOps Learning Project

A tiny Flask status page that randomly reports the espresso machine as `ready`,
`slow`, or `down`. It has a separate `/health` liveness endpoint and a
Prometheus `/metrics` endpoint.

## Architecture

Browser -> Flask app in Docker -> Docker health check.
Git push -> GitHub Actions -> pytest -> Docker build -> Trivy scan -> GHCR.
Optional: Terraform provisions a local Docker network/container.
Optional: Prometheus scrapes app metrics and Grafana visualizes them.

## Requirements

- Git
- Docker Desktop for Windows (Linux containers)
- Python 3.12 (for local tests)
- Terraform 1.5+ (optional local infrastructure provisioning)

## Run locally with Python

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
pytest -q
python -m flask --app app.main run --host 127.0.0.1 --port 5000
```

Open http://127.0.0.1:5000, then test:
- http://127.0.0.1:5000/api/status
- http://127.0.0.1:5000/health
- http://127.0.0.1:5000/metrics

## Run with Docker Compose

```powershell
docker compose up --build -d
docker compose ps
docker compose logs -f
```

Open http://localhost:8080. Check health:

```powershell
Invoke-RestMethod http://localhost:8080/health
docker inspect --format='{{json .State.Health}}' chaos-cafe
```

Stop:

```powershell
docker compose down
```

A Docker health check marks a container healthy/unhealthy; Docker Compose does
not automatically restart a container merely because it is unhealthy. The
`restart: unless-stopped` policy restarts a container if its process exits.
For automatic restart on an unhealthy-but-still-running process, add an
external watchdog/health monitor or orchestrator. Do not claim this Compose
health check alone restarts unhealthy containers.

## GitHub Actions and GHCR

Create a GitHub repository and push this project to its `main` branch.
The workflow at `.github/workflows/ci.yml`:
1. Installs Python dependencies and runs pytest.
2. Builds a Docker image.
3. Scans the image with Trivy for HIGH and CRITICAL unfixed findings.
4. On pushes to main only, publishes `latest` and commit-SHA tags to GHCR.

The workflow uses the built-in `GITHUB_TOKEN`; ensure repository Actions settings
allow read/write package permissions. The image path is
`ghcr.io/OWNER/chaos-cafe`. Replace OWNER in manual commands with your GitHub
username or organization.

## Terraform local Docker deployment

Do not run Terraform and Compose on the same host port/container name at the
same time. Stop Compose first:

```powershell
docker compose down
cd terraform
terraform init
terraform fmt
terraform validate
terraform plan
terraform apply
```

Type `yes`. Open http://localhost:8080. Destroy:

```powershell
terraform destroy
```

## Optional Prometheus + Grafana

From the project root:

```powershell
docker compose -f compose.monitoring.yaml up --build -d
```

- App: http://localhost:8080
- Prometheus: http://localhost:9090
- Grafana: http://localhost:3000 (default first-run login admin / admin; change it immediately)

In Grafana, Prometheus is provisioned as a datasource. Try query:
`chaos_cafe_requests_total` or `chaos_cafe_machine_state`.

Stop:

```powershell
docker compose -f compose.monitoring.yaml down
```

## Deployment to a free host

The repository workflow publishes a container image to GHCR. A hosting provider
that supports deploying a prebuilt container image can pull that image. Check
the provider's current free-tier, sleep, bandwidth, and private-image rules before
choosing it; free plans change often. For a first local project, Compose is the
reliable baseline and GHCR publishing demonstrates registry delivery.

## CV wording (only after completing the relevant steps)

"Built a containerized café status application with Flask and Docker Compose;
implemented GitHub Actions CI to run pytest, build and scan images with Trivy,
and publish versioned images to GHCR. Added HTTP health checks, Terraform-based
local Docker provisioning, and optional Prometheus/Grafana monitoring."

Only list Terraform, GHCR, Trivy, Prometheus or Grafana on your CV after you have
actually run and verified those parts.


## 3D Café Walkthrough

The homepage now includes a Three.js 3D café interior. Scrolling moves the camera
forward through the café; pointer movement changes the viewing direction. The
espresso machine status panel fetches the Flask `/api/status` endpoint.

Three.js is loaded as an ES module from jsDelivr CDN, so the browser needs internet
access. Run the app through Flask/Docker HTTP hosting; do not open the template
directly with `file://`.

The 3D walkthrough is a browser-side visual experience. It does not change the
Flask `/health` liveness endpoint, Docker health check, tests, GitHub Actions,
Terraform configuration, or Prometheus metrics.
# CHAOS-Cafe
