# Demo E-Commerce App

A sample e-commerce application built with **Node.js (Express)** + **React (Vite)** backed by **Azure SQL Database**, deployed to **Azure Container Apps** with **Azure DevOps Pipelines** CI/CD.

## Architecture

```
┌──────────────┐     ┌──────────────┐     ┌──────────────────┐
│  React SPA   │────▶│  Express API │────▶│  Azure SQL DB    │
│  (nginx)     │     │  (Node.js)   │     │  (S0 - 10 DTU)   │
│  Port 80     │     │  Port 3001   │     │                  │
└──────────────┘     └──────────────┘     └──────────────────┘
    Container App        Container App         Azure SQL
```

## Project Structure

```
Demo-CI-CD/
├── client/              # React frontend (Vite + TypeScript)
├── server/              # Express backend (TypeScript)
├── db/                  # SQL scripts (schema + seed data)
├── docker-compose.yml   # Local multi-container dev
├── Dockerfile.server    # Server container image
├── Dockerfile.client    # Client container image
├── azure-pipelines.yml  # Azure DevOps CI/CD pipeline
├── .env.example         # Environment variable template
└── README.md
```

## Prerequisites

- Node.js 20+
- Docker & Docker Compose
- Azure CLI (`az`)
- GitHub CLI (`gh`)

## Local Development

1. Copy `.env.example` to `.env` and fill in your Azure SQL credentials.
2. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```
3. Run with Docker Compose:
   ```bash
   docker-compose up --build
   ```
4. Open http://localhost:3000 in your browser.

## Database Setup

Run the SQL scripts against your Azure SQL Database:
```bash
sqlcmd -S sql-demo-ecommerce.database.windows.net -d ecommercedb -U sqladmin -P <password> -i db/schema.sql
sqlcmd -S sql-demo-ecommerce.database.windows.net -d ecommercedb -U sqladmin -P <password> -i db/seed.sql
```

## Deployment

The app deploys to Azure Container Apps via Azure DevOps Pipelines. See `azure-pipelines.yml` for the full pipeline definition.
