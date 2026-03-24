# Demo E-Commerce App

A full-stack e-commerce application built with **React 19 (Vite)** and **Node.js 20 (Express)**, backed by **Azure SQL Database** with **Entra ID managed identity** authentication, deployed to **Azure Container Apps**.

[![Deploy to Azure](https://aka.ms/deploytoazurebutton)](https://portal.azure.com/#create/Microsoft.Template/uri/https%3A%2F%2Fraw.githubusercontent.com%2Fsandy12341%2FDemo-ecommerce-app%2Fmaster%2Fazuredeploy.json)

## Live URLs

| Endpoint | URL |
|---|---|
| **Client (React SPA)** | `https://ca-ecommerce-client.wonderfulsea-98eccb17.westus2.azurecontainerapps.io/` |
| **Server API** | `https://ca-ecommerce-server.wonderfulsea-98eccb17.westus2.azurecontainerapps.io/api/` |
| **GitHub Repo** | `https://github.com/sandy12341/Demo-ecommerce-app` (private) |

---

## Architecture

```
                         ┌─────────────────────────────────────────────┐
                         │   Azure Container Apps Environment          │
                         │   (cae-demo-ecommerce, West US 2)           │
                         │                                             │
  Browser ──HTTPS──►     │   ┌─────────────────────┐                   │
                         │   │ ca-ecommerce-client  │                   │
                         │   │ nginx + React SPA    │                   │
                         │   │ Port 80              │                   │
                         │   └─────────────────────┘                   │
                         │                                             │
  Browser ──HTTPS/CORS─► │   ┌─────────────────────┐   AAD Token       │
                         │   │ ca-ecommerce-server  │ ────────────►    │   ┌──────────────────┐
                         │   │ Express API          │                   │   │ Azure SQL DB     │
                         │   │ Port 3001            │                   │   │ ecommercedb      │
                         │   │ Managed Identity: ON │ ◄───────────     │   │ Standard S0      │
                         │   └─────────────────────┘                   │   │ Entra ID-only    │
                         │                                             │   └──────────────────┘
                         └─────────────────────────────────────────────┘
                                       ▲
                                       │ Image Pull
                         ┌─────────────┴───────────┐
                         │ Azure Container Registry │
                         │ acrdemoecommerce (Basic) │
                         │ ecommerce-server:v1      │
                         │ ecommerce-client:v5      │
                         └─────────────────────────┘
```

### Data Flow

1. User opens browser → HTTPS → `ca-ecommerce-client` (nginx serves `index.html` + JS bundle)
2. React SPA initializes → reads baked-in `VITE_API_URL` from the JS bundle
3. React calls `GET /api/products` → HTTPS (CORS) → `ca-ecommerce-server`
4. Express route handler calls `getPool()` → `DefaultAzureCredential` acquires AAD token
5. `mssql` driver connects to Azure SQL using `azure-active-directory-access-token` auth
6. SQL query executes → JSON response → browser renders product list
7. User adds items to cart (client-side state) → places order → `POST /api/orders` → `INSERT` into `Orders` + `OrderItems`

---

## Technical Components

### Frontend — React SPA

| Component | Detail |
|---|---|
| Framework | React 19 + TypeScript 5.7 |
| Build Tool | Vite 6.1 |
| HTTP Client | Axios 1.7 |
| Routing | React Router DOM 7.1 |
| Pages | Product listing, product detail, shopping cart |
| API Config | `VITE_API_URL` baked into JS bundle at Docker build time |

### Backend — Express API Server

| Component | Detail |
|---|---|
| Runtime | Node.js 20 + TypeScript 5.7 |
| Framework | Express 4.21 |
| Security | Helmet 8.0 (HTTP headers), CORS (all origins) |
| DB Driver | mssql 11.0 |
| Auth Library | @azure/identity 4.13 (`DefaultAzureCredential`) |

**API Endpoints:**

| Route | Methods | Description |
|---|---|---|
| `/api/health` | GET | Health check |
| `/api/products` | GET | List all products (with category name) |
| `/api/products/:id` | GET | Get product by ID |
| `/api/categories` | GET | List all categories |
| `/api/orders` | GET, POST | List / create orders |
| `/api/orders/:id` | GET | Get order with line items |

### Database — Azure SQL

| Component | Detail |
|---|---|
| Server | `sql-demo-ecommerce.database.windows.net` |
| Database | `ecommercedb` |
| SKU | Standard S0 (10 DTU) |
| Auth | Entra ID-only (SQL auth disabled) |
| DB User | `[ca-ecommerce-server]` (mapped to managed identity) |
| Roles | `db_datareader`, `db_datawriter` |

**Schema (5 tables):** `Categories`, `Products`, `Customers`, `Orders`, `OrderItems`

### Identity & Security

| Aspect | Implementation |
|---|---|
| Authentication | System-assigned Managed Identity on server container app |
| Token Acquisition | `DefaultAzureCredential` → `https://database.windows.net/.default` |
| SQL Auth | Disabled (Entra ID-only, enforced by policy) |
| HTTP Security | Helmet.js headers, HTTPS ingress on both containers |
| CORS | Enabled on server for cross-origin browser requests |

---

## Azure Infrastructure

| Resource | Name | SKU / Config |
|---|---|---|
| Resource Group | `rg-demo-ecommerce` | West US 2 |
| Azure SQL Server | `sql-demo-ecommerce` | Entra ID-only auth |
| Azure SQL Database | `ecommercedb` | Standard S0 (10 DTU) |
| Container Registry | `acrdemoecommerce` | Basic SKU |
| Container Apps Env | `cae-demo-ecommerce` | Consumption plan |
| Container App (Server) | `ca-ecommerce-server` | 0.5 CPU, 1Gi RAM, 0–10 replicas |
| Container App (Client) | `ca-ecommerce-client` | 0.5 CPU, 1Gi RAM, 0–10 replicas |

---

## Containerization

### Dockerfile.server (multi-stage)

| Stage | Base Image | Purpose |
|---|---|---|
| build | `node:20-alpine` | `npm ci` + TypeScript compile |
| production | `node:20-alpine` | `npm ci --omit=dev` + run `dist/index.js` |

### Dockerfile.client (multi-stage)

| Stage | Base Image | Purpose |
|---|---|---|
| build | `node:20-alpine` | `npm ci` + `vite build` with `ARG VITE_API_URL` |
| production | `nginx:alpine` | Serves static files on port 80 |

### nginx.conf

- Serves React SPA from `/usr/share/nginx/html`
- SPA routing via `try_files $uri $uri/ /index.html`
- 1-year cache on static assets (JS, CSS, images, fonts)
- No API proxy — browser calls the server container directly via CORS

---

## CI/CD Pipeline

Defined in `azure-pipelines.yml` for Azure DevOps (3 stages):

| Stage | Description |
|---|---|
| **BuildAndPush** | Builds both Docker images, pushes to ACR with `$(Build.BuildId)` + `latest` tags |
| **DeployStaging** | Updates both container apps with new revisions in the `staging` environment |
| **DeployProduction** | Same as staging, targets `production` with a manual approval gate |

**Trigger:** pushes to `main` branch.

> **Note:** The YAML pipeline definition exists but Azure DevOps service connections have not been configured yet.

---

## Project Structure

```
Demo-CI-CD/
├── .env.example              # Environment variable template
├── .gitignore
├── README.md
├── azure-pipelines.yml       # 3-stage CI/CD pipeline (Azure DevOps)
├── docker-compose.yml        # Local dev orchestration
├── Dockerfile.server         # Multi-stage Node.js build
├── Dockerfile.client         # Multi-stage Vite build + nginx
├── nginx.conf                # Static file server + SPA routing
├── db/
│   ├── schema.sql            # 5-table schema with FK + indexes
│   └── seed.sql              # Sample categories, products, customer
├── server/
│   ├── package.json          # Express + mssql + @azure/identity
│   ├── tsconfig.json
│   └── src/
│       ├── index.ts          # App entry, routes, middleware
│       ├── config/
│       │   └── db.ts         # Managed identity SQL connection
│       ├── routes/
│       │   ├── products.ts   # Product CRUD
│       │   ├── orders.ts     # Order CRUD
│       │   └── categories.ts # Category listing
│       └── middleware/
│           └── errorHandler.ts
└── client/
    ├── package.json          # React + Vite + Axios
    ├── tsconfig.json
    ├── vite.config.ts
    ├── index.html
    └── src/
        ├── main.tsx          # React root + BrowserRouter
        ├── App.tsx           # Route definitions
        ├── index.css         # Global styles
        ├── vite-env.d.ts
        ├── services/
        │   └── api.ts        # Axios client + TypeScript interfaces
        ├── components/
        │   ├── Navbar.tsx
        │   └── ProductCard.tsx
        └── pages/
            ├── HomePage.tsx      # Product grid
            ├── ProductDetail.tsx # Single product view
            └── CartPage.tsx      # Cart + checkout
```

---

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Azure CLI (`az`)
- An Azure subscription with Entra ID admin access

## Local Development

1. Copy `.env.example` to `.env` and configure:
   ```
   DB_SERVER=sql-demo-ecommerce.database.windows.net
   DB_NAME=ecommercedb
   ```
2. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
3. Run with Docker Compose:
   ```bash
   docker-compose up --build
   ```
4. Open `http://localhost:3000` in your browser.

## Database Setup

Run the SQL scripts against your Azure SQL Database using an Entra ID admin session:

```sql
-- Connect via Azure Portal Query Editor or sqlcmd with AAD auth
-- 1. Run db/schema.sql to create tables
-- 2. Run db/seed.sql to populate sample data
-- 3. Create the managed identity user:
CREATE USER [ca-ecommerce-server] FROM EXTERNAL PROVIDER;
ALTER ROLE db_datareader ADD MEMBER [ca-ecommerce-server];
ALTER ROLE db_datawriter ADD MEMBER [ca-ecommerce-server];
```

## Building & Deploying Container Images

```bash
# Build and push server image
az acr build --registry acrdemoecommerce --image ecommerce-server:v1 -f Dockerfile.server .

# Build and push client image (with baked-in API URL)
az acr build --registry acrdemoecommerce --image ecommerce-client:v5 \
  --build-arg VITE_API_URL=https://ca-ecommerce-server.wonderfulsea-98eccb17.westus2.azurecontainerapps.io \
  -f Dockerfile.client .
```

---

## Security Hardening — Zero Trust & GitHub Advanced Security

This section documents all security controls applied to the codebase, aligned with **Zero Trust** principles (*verify explicitly, use least-privilege access, assume breach*) and enforced through **GitHub Advanced Security** tooling.

### Zero Trust Controls

#### 1. Verify Explicitly

| Control | Implementation | Files |
|---|---|---|
| **Input Validation** | Every POST endpoint validates field type, length, and range before processing. ID parameters on GET routes are validated as positive integers. | `server/src/routes/products.ts`, `server/src/routes/orders.ts` |
| **CORS Allowlist** | Origin is verified against an explicit allowlist (`ALLOWED_ORIGINS` env var) instead of accepting all origins (`*`). Requests from unknown origins are rejected. | `server/src/index.ts` |
| **Entra ID-Only Auth** | SQL authentication is disabled. Every database connection is verified via AAD token acquired through `DefaultAzureCredential`. | `server/src/config/db.ts` |
| **Body Size Limit** | JSON payloads are capped at 100 KB to reject oversized or malicious requests. | `server/src/index.ts` |

#### 2. Least-Privilege Access

| Control | Implementation | Files |
|---|---|---|
| **Managed Identity** | The server container app uses a system-assigned managed identity — no credentials stored or rotated. | Azure infrastructure |
| **Minimal DB Roles** | The SQL user `[ca-ecommerce-server]` has only `db_datareader` + `db_datawriter` — no DDL, no admin access. | `db/schema.sql` |
| **Non-Root Containers** | The client container runs as the `nginx` user (not root). File ownership is explicitly set. | `Dockerfile.client` |
| **Parameterized Queries** | All SQL uses parameterized inputs via `mssql` — no dynamic concatenation, preventing SQL injection and limiting execution scope. | `server/src/routes/*.ts` |

#### 3. Assume Breach

| Control | Implementation | Files |
|---|---|---|
| **Security Headers (Express)** | Helmet with strict CSP (disallows inline scripts, restricts sources), HSTS (1 year, includeSubDomains, preload), and `x-powered-by` disabled. | `server/src/index.ts` |
| **Security Headers (nginx)** | `X-Frame-Options DENY`, `X-Content-Type-Options nosniff`, `X-XSS-Protection`, `Referrer-Policy strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geolocation denied), `server_tokens off`. | `nginx.conf` |
| **Patched Base Images** | Both Dockerfiles run `apk --no-cache upgrade` in the production stage to apply OS-level security patches. | `Dockerfile.server`, `Dockerfile.client` |
| **No Secrets in Git** | Verified via `git log --all --diff-filter=A` — no `.env` files or credentials in history. `.env.example` contains only placeholder keys. | `.gitignore`, `.env.example` |
| **Error Sanitization** | Production error responses return generic messages; stack traces are suppressed. | `server/src/middleware/errorHandler.ts` |

---

### GitHub Advanced Security Tools

#### CodeQL (Static Application Security Testing)

| Configuration | Detail |
|---|---|
| Workflow | `.github/workflows/codeql-analysis.yml` |
| Languages | JavaScript / TypeScript |
| Query Suite | `security-extended` (broader than default — covers additional CWEs) |
| Triggers | Push to `master`/`main`, pull requests, weekly cron (`0 6 * * 1`) |
| Scope | Detects injection, prototype pollution, path traversal, regex DoS, insecure randomness, and 100+ vulnerability patterns |

#### Dependabot (Automated Dependency Updates)

| Configuration | Detail |
|---|---|
| Config File | `.github/dependabot.yml` |
| Ecosystems | npm (server), npm (client), GitHub Actions |
| Schedule | Weekly (Mondays) |
| PR Limits | 10 per ecosystem (npm), 5 for GitHub Actions |
| Labels | Auto-labeled by component: `server`, `client`, `ci` |

#### Dependency Review (PR Gate)

| Configuration | Detail |
|---|---|
| Workflow | `.github/workflows/dependency-review.yml` |
| Trigger | Pull requests to `master`/`main` |
| Fail Threshold | Blocks PRs introducing **high** or **critical** severity vulnerabilities |
| License Deny List | `GPL-3.0`, `AGPL-3.0` (prevents copyleft license introduction) |

#### Secret Scanning

| Configuration | Detail |
|---|---|
| Status | Enabled by default on the private GitHub repo |
| Scope | All pushes and historical commits scanned for 200+ secret patterns (API keys, tokens, connection strings) |
| Push Protection | Blocks pushes containing detected secrets before they reach the remote |

---

### Audit Results Summary

| Check | Result |
|---|---|
| `npm audit` — server | **0 vulnerabilities** |
| `npm audit` — client | **0 vulnerabilities** |
| Git history scan for secrets | **Clean** — no credentials found |
| Parameterized SQL queries | **All queries parameterized** — no dynamic SQL |
| OWASP Top 10 coverage | Injection, Broken Access Control, Security Misconfiguration, Cryptographic Failures, SSRF all addressed |
