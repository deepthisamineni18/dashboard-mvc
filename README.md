# Test Report Dashboard

A full-stack web application for browsing and interacting with test pipeline results. The dashboard provides a file-system-style interface to navigate fabricated test logs, view file contents, and download individual files or entire folders as compressed archives.

---

## Table of Contents

1. [Scope and Objectives](#scope-and-objectives)
2. [Design Rationale](#design-rationale)
3. [Project Structure](#project-structure)
4. [Setup Instructions](#setup-instructions)
5. [API Documentation](#api-documentation)
6. [Using the Dashboard](#using-the-dashboard)
7. [Running the Test Script](#running-the-test-script)
8. [AI Usage Policy](#ai-usage-policy)

---

## Scope and Objectives

**What we are building:**
A miniature file-system browser that simulates a centralised test pipeline results store. The application lets engineers navigate through pipeline runs, inspect individual test log files, view coverage reports, and download results — all through a polished web UI.

**Why:**
In typical CI/CD environments, test logs are scattered across Jenkins/GitLab artefact stores, S3 buckets, or pod stdout — making post-run debugging slow and frustrating. This dashboard centralises the data behind a single, searchable UI.

**Scope boundaries:**
- The back-end fabricates a realistic (but synthetic) file system on startup — no real CI system integration.
- Six service pipelines are simulated: `auth-service`, `data-ingestion-service`, `payment-gateway`, `notification-service`, `inventory-service`, and `api-gateway`.
- Authentication and multi-user support are out of scope.

---

## Design Rationale

### Back-end: Node.js + Express

Express was chosen for its minimal footprint and first-class streaming support. The download endpoint must stream tar.gz archives of arbitrary folder depth without buffering the entire archive in memory; Express's `res.pipe()` and the `archiver` library make this straightforward.

The fabricated file system is written to `/data` inside the container at startup. Using the real OS file system (rather than an in-memory structure) means the existing `fs`, `path`, and `archiver` primitives just work — no custom virtual-FS layer needed.

Path traversal is mitigated by resolving every requested path under `DATA_ROOT` and rejecting any resolved path that escapes it.

### Front-end: React (Create React App) + Nginx

React was chosen to give the UI a component-driven architecture, enabling clean separation between routing, state, and presentational concerns. The app is built into static assets and served by Nginx, which also proxies `/api/*` to the backend container — so the browser always talks to a single origin and CORS is never an issue in the deployed setup.

Key front-end decisions:
- **Yellow folder icons** with glow effects for intuitive visual hierarchy
- **File-type badges** (`.log`, `.json`, `.sh`, `.txt`) so engineers can identify file types at a glance without reading filenames
- **Stats bar** showing folder/file counts and type breakdown per directory
- **Syntax-highlighted log viewer** with per-keyword PASS/FAIL/WARN/INFO colouring
- **Inline right-click context menu** for Open / Download / Copy Path
- **URL hash navigation** using `window.history.replaceState` so folder paths survive page refresh and are bookmarkable without encoding slashes as `%2F`

### Containerisation: Docker + Docker Compose

Each service has its own `Dockerfile` following minimal-image principles:
- Backend: `node:20-alpine` — small base, installs only production dependencies.
- Frontend: multi-stage build — `node:20-alpine` for `npm run build`, then `nginx:1.25-alpine` to serve static assets.

`docker-compose.yml` defines a health check on the backend so the frontend container only starts once the API is ready. A named Docker volume (`trd-data`) persists the fabricated file system across container restarts.

---

## Project Structure

```
dashboard-mvc/
├── backend/
│   ├── config/
│   │   └── index.js               # Environment config
│   ├── controllers/
│   │   └── fileController.js      # Route handler logic
│   ├── middleware/
│   │   └── errorHandler.js        # Global error handling
│   ├── models/
│   │   ├── fileSystem.js          # File system read helpers
│   │   └── seeder.js              # Fabricated test data generator
│   ├── routes/
│   │   └── fileRoutes.js          # Express route definitions
│   ├── server.js                  # Express entry point
│   ├── package.json
│   └── Dockerfile
├── frontend/
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.jsx                # Root component, routing, state
│   │   ├── api.js                 # API client helpers
│   │   ├── index.js
│   │   ├── index.css
│   │   └── components/
│   │       ├── Header.jsx         # Breadcrumb nav, search, view toggle
│   │       ├── Sidebar.jsx        # Pipeline quick-nav
│   │       ├── FileItems.jsx      # GridCard + ListRow + headers
│   │       ├── FileModal.jsx      # File content viewer modal
│   │       ├── Icons.jsx          # Yellow folder SVG + file-type icons
│   │       ├── ContextMenu.jsx    # Right-click menu
│   │       └── Toast.jsx          # Notification toasts
│   ├── nginx.conf                 # Nginx config + API proxy rules
│   ├── package.json
│   └── Dockerfile
├── docker-compose.yml
├── test_dashboard.sh              # API validation script
└── README.md
```

---

## Setup Instructions

### Prerequisites

- Docker ≥ 24.0
- Docker Compose ≥ 2.20
- Ports 3000 and 4000 must be free on the host

### Quick start

```bash
# Clone / unzip the project
cd dashboard-mvc

# Build images and start all services
docker compose up --build

# The dashboard is available at:
#   http://localhost:3000   (frontend)
#   http://localhost:4000   (backend API)
```

To run in the background:

```bash
docker compose up --build -d
```

To stop and remove containers (data volume is preserved):

```bash
docker compose down
```

To also remove the data volume:

```bash
docker compose down -v
```

### Building images manually (for Docker Hub push)

```bash
# Backend
docker build -t <your-dockerhub-username>/test-report-dashboard-backend:latest ./backend

# Frontend
docker build -t <your-dockerhub-username>/test-report-dashboard-frontend:latest ./frontend

# Push
docker push <your-dockerhub-username>/test-report-dashboard-backend:latest
docker push <your-dockerhub-username>/test-report-dashboard-frontend:latest
```

---

## API Documentation

All endpoints are served by the backend on port 4000. When accessed through the frontend container (port 3000), use `/api/...` — Nginx proxies these transparently.

### Base URL

- Direct: `http://localhost:4000`
- Via frontend proxy: `http://localhost:3000`

---

### `GET /api/list`

List the contents of a directory.

**Query Parameters**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `path`    | string | No       | Directory path relative to `/data`. Defaults to `/`. |

**Response** — `200 OK`, JSON array of item objects:

```json
[
  {
    "name": "auth-service",
    "path": "/test_pipeline_results/auth-service",
    "isFolder": true,
    "size": null,
    "modified": "2024-03-15T08:30:42.000Z"
  },
  {
    "name": "integration_test.log",
    "path": "/test_pipeline_results/auth-service/run_20240315_083042/integration_tests/oauth2_flow_test.log",
    "isFolder": false,
    "size": 712,
    "modified": "2024-03-15T08:35:20.000Z"
  }
]
```

Items are sorted: folders first, then files, both alphabetically.

**Error Responses**

| Status | Condition |
|--------|-----------|
| 400    | `path` points to a file, not a directory |
| 404    | `path` does not exist |
| 500    | Server-side error |

**Example**

```bash
curl "http://localhost:4000/api/list?path=/test_pipeline_results"
```

---

### `GET /api/file`

Return the plain-text content of a file.

**Query Parameters**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `path`    | string | Yes      | File path relative to `/data`. |

**Response** — `200 OK`, `Content-Type: text/plain`, raw file content.

**Example**

```bash
curl "http://localhost:4000/api/file?path=/test_pipeline_results/auth-service/run_20240315_083042/unit_tests/auth_token_test.log"
```

---

### `GET /api/download`

Download a file or a folder as a compressed archive.

**Query Parameters**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `path`    | string | Yes      | Path to a file or directory relative to `/data`. |

**Response**

- **File**: `200 OK`, `Content-Type: application/octet-stream`, binary file content.
- **Folder**: `200 OK`, `Content-Type: application/gzip`, streamed `.tar.gz` archive. No temporary file is created on disk.

**Example**

```bash
# Download a single log file
curl -O -J "http://localhost:4000/api/download?path=/test_pipeline_results/payment-gateway/run_20240317_092200/unit_tests/stripe_adapter_test.log"

# Download an entire run folder as tar.gz
curl -O -J "http://localhost:4000/api/download?path=/test_pipeline_results/notification-service/run_20240317_120000"
```

---

### `GET /api/stat`

Return metadata for a single file or folder.

**Query Parameters**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `path`    | string | No       | Path relative to `/data`. Defaults to `/`. |

**Response** — `200 OK`, JSON object:

```json
{
  "name": "job_summary.json",
  "path": "/test_pipeline_results/auth-service/run_20240315_083042/job_summary.json",
  "isFolder": false,
  "size": 423,
  "modified": "2024-03-15T08:40:00.000Z"
}
```

---

### `GET /api/search`

Recursively search for files and folders whose names contain the given query string (case-insensitive).

**Query Parameters**

| Parameter | Type   | Required | Description |
|-----------|--------|----------|-------------|
| `q`       | string | Yes      | Search query. Empty string returns `[]`. |
| `path`    | string | No       | Root directory to search within. Defaults to `/`. |

**Response** — `200 OK`, JSON array of up to 50 matching item objects (same schema as `/api/list`).

**Example**

```bash
curl "http://localhost:4000/api/search?q=kafka"
curl "http://localhost:4000/api/search?q=job_summary&path=/test_pipeline_results/payment-gateway"
```

---

## Using the Dashboard

| Action | How |
|--------|-----|
| Navigate into a folder | Click the folder (yellow icon) |
| Navigate up | Click **Back** or a breadcrumb segment in the header |
| View a file | Click the file icon — content opens in a modal with syntax highlighting for PASS/FAIL/WARN/INFO |
| Download a file | Click the ↓ icon in list view, the **Download** button in the file modal, or right-click → Download |
| Download a folder | Click **Download Folder** in the toolbar, or right-click any folder → Download (.tar.gz) |
| Switch views | Grid / List toggle buttons (top-right of header) |
| Search | Type in the search box in the header — results appear as a live dropdown |
| Right-click menu | Right-click any file or folder for Open / Download / Copy Path |
| Jump to a pipeline | Click a service name in the left sidebar |
| Bookmark / refresh | Current folder path is stored in the URL hash — refresh or share the URL and it restores exactly |

---

## Running the Test Script

```bash
# Ensure the stack is running first
docker compose up --build -d

# Wait ~15 seconds for the backend health check to pass, then:
chmod +x test_dashboard.sh
./test_dashboard.sh

# Point at a different host/port if needed:
./test_dashboard.sh http://localhost:4000
```

The script validates:
- Back-end connectivity
- `/api/list` for root, service folders, and individual runs
- `/api/file` for multiple distinct log files (content-level assertions)
- `/api/download` for both file and folder (tar.gz) downloads
- `/api/stat` for file and folder metadata
- `/api/search` for present and absent query terms
- Unique content in every fabricated file (no copy-paste duplicates)

---

## AI Usage Policy

This project was developed with assistance from **Claude (Anthropic)**, specifically Claude Sonnet 4.6 via Claude.ai.

### How AI was used

| Area | Usage |
|------|-------|
| Fabricated test data | Generated realistic, unique log content for 6 different microservices — each with distinct test names, failure modes, and metrics that reflect real engineering scenarios |
| Backend architecture | Advised on path traversal mitigation, streaming tar.gz with `archiver`, and health-check patterns for Docker Compose |
| Frontend UI | Generated the complete React component tree: icons with yellow folders and file-type badges, stats bar, syntax-highlighted log viewer, grid/list toggle, search dropdown, right-click context menu |
| Bug fix | Diagnosed and fixed a URL hash encoding bug where `encodeURIComponent` converted `/` to `%2F` in folder paths, breaking navigation. Fixed using `window.history.replaceState` |
| Test script | Helped structure the `assert_*` helper pattern and coverage of all API endpoints |
| Documentation | Assisted in drafting API docs, design rationale, and README |

### Prompts and responses

**Prompt 1 (initial):**
> Please read my full assignment (project spec + screenshot) and build the complete project. Names of folders and files should be realistic and content should be different — I noticed many files and folders are exactly the same.

**Response 1:** Claude read the assignment in full and produced all project files including:
- `backend/server.js` with 5 API endpoints and a fabrication function that writes 6 distinct service pipelines, each with uniquely-named test suites, realistic failure messages, performance benchmark outputs, PCI scan results, and coverage reports.
- Complete React frontend with all required components.
- Both `Dockerfile`s, `docker-compose.yml`, `test_dashboard.sh`, and `README.md`.

**Prompt 2 (UI improvement):**
> This UI is not impressive. Create folders in yellow and files in file image format. Does it satisfy all lines mentioned in the assignment? If not, modify it.

**Response 2:** Claude audited the assignment checklist against the existing implementation, then:
- Redesigned `Icons.jsx` with golden/amber folder SVGs and proper file-type badge icons (`.log` purple, `.json` green, `.sh` terminal-green, `.txt` slate)
- Added a stats bar showing per-directory type breakdown
- Improved hover effects with accent-colored glows and edge highlights
- Made sidebar active state use the yellow/amber palette to match folder icons

**Prompt 3 (bug fix — URL hash encoding):**
> Navigating into subfolders was encoding slashes as `%2F` in the URL hash, causing broken navigation on refresh.

**Response 3:** Claude identified that `window.location.hash = encodeURIComponent(p)` was the root cause and replaced it with `window.history.replaceState(null, '', '#' + p)`, which preserves slashes as-is. Also resolved a secondary ESLint `no-restricted-globals` error by prefixing with `window.`.

### Integrity statement

All code was reviewed, understood, and verified by the submitter. AI assistance accelerated implementation but did not replace engineering judgement. The architectural choices (Node/Express, React + Nginx, streaming downloads, Docker health checks) were evaluated and selected consciously.
