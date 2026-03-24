# Demo E-Commerce App

A full-stack e-commerce application built with **React 19 (Vite)** and **Node.js 20 (Express)**, backed by **Azure SQL Database** with **Entra ID managed identity** authentication, deployed to **Azure Container Apps**.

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
