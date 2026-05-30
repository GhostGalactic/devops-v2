# devops-v2

Node.js + Express application deployed with Docker, GitHub Actions CI/CD, and Nextcloud for cloud storage. Part of the SO2 final project at Universidad Mariano Galvez.

**Live:** https://devops-v2.onrender.com

---

## Stack

| Layer | Technology |
|-------|-----------|
| Runtime | Node.js 20 + Express |
| Containerization | Docker (multi-stage build) |
| Orchestration | Docker Swarm |
| Reverse proxy | Nginx |
| Database | PostgreSQL 16 |
| CI/CD | GitHub Actions |
| Registry | Docker Hub |
| Cloud | Render.com |
| Storage | Nextcloud (WebDAV) |
| Monitoring | Prometheus + Grafana |

## Architecture

```
Client
  └── Nginx :80
        └── Express :3000
              └── PostgreSQL :5432

GitHub → Actions → Docker Hub → Render.com
                               └── Nextcloud (deploy logs)
```

## Local setup

```bash
git clone https://github.com/lelrxuch/devops-v2.git
cd devops-v2
cp .env.example .env
docker compose up -d
```

App runs at `http://localhost`. Grafana at `http://localhost:3001`.

## Environment variables

| Variable | Description |
|----------|-------------|
| `NODE_ENV` | Runtime environment |
| `PORT` | App port (default 3000) |
| `DATABASE_URL` | PostgreSQL connection string |
| `NEXTCLOUD_URL` | Nextcloud WebDAV endpoint |
| `NEXTCLOUD_USER` | Nextcloud username |
| `NEXTCLOUD_PASS` | Nextcloud password or app token |

## API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Dashboard |
| GET | `/health` | Health check |
| GET | `/api/info` | System information |
| GET | `/api/metrics` | Runtime metrics |

## Nextcloud integration

The app writes a deploy log entry to Nextcloud on every startup via WebDAV. Configure `NEXTCLOUD_URL`, `NEXTCLOUD_USER`, and `NEXTCLOUD_PASS` in your environment. The integration is optional — the app runs normally without it.

Free Nextcloud hosting options: [Nextcloud.com](https://nextcloud.com/sign-up/) (2GB free) or self-hosted.

## CI/CD

Three-stage pipeline triggered on every push to `main`:

1. **Build and Test** — install deps, lint, build image, health check
2. **Publish** — push versioned image to Docker Hub
3. **Deploy** — trigger Render.com redeploy, verify response

Required secrets: `DOCKER_USERNAME`, `DOCKER_TOKEN`, `RENDER_SERVICE_ID`, `RENDER_API_KEY`, `RENDER_APP_URL`.

---

Universidad Mariano Galvez de Guatemala — Sistemas Operativos II — 2025
