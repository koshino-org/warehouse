<p align="center"><img src="/web/public/screenshots/warehouse-inventory-saas-koshino.webp" width="400" alt="Warehouse cloud inventory management SaaS – built by Koshino"></p>
<div align="center">

# 📦 warehouse Inventory

**Cloud inventory management for growing businesses**

[فارسی](./README.fa.md) · **English** · [العربية](./README.ar.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

[Features](#-features) · [Tech Stack](#-tech-stack) · [Quick Start](#-quick-start) · [Docs](#-api-overview) · [Deploy](#-production-deployment)

</div>

---

## 🎯 What is warehouse?

warehouse is a **production-grade, multi-tenant SaaS** for inventory management. Built from the ground up with **Clean Architecture**, **SOLID principles**, and **defense-in-depth security** — the kind of project that shows real engineering discipline.

Whether you're tracking 50 items in one warehouse or 50,000 across a dozen locations, warehouse handles it with atomic transactions, real-time stock levels, and complete audit trails.

---

## ✨ Features

### 📊 Inventory Management
- **Multi-warehouse & multi-location** — organize by warehouse, shelf, or bin
- **Real-time stock tracking** — atomic decrements with row-level locking
- **Atomic transfers** — move stock between warehouses with guaranteed consistency
- **Stock movements ledger** — every in/out/transfer is immutable and auditable
- **Low stock alerts** — automatic warnings when stock hits minimum

### 🏷 Product Catalog
- **Products with variants** — SKU, barcode, custom attributes (color, size, etc.)
- **Category tree** — unlimited depth with cycle prevention
- **Units of measure** — kg, L, pcs, or custom
- **Product images** — multi-image support with ordering

### 🏢 True Multi-Tenancy (SaaS)
- **Complete data isolation** — enforced at guard + extension + database layers
- **Per-tenant roles** — OWNER, ADMIN, MANAGER, OPERATOR, VIEWER
- **Member invitations** — secure token-based invitations
- **Tenant switching** — users can belong to multiple organizations

### 🔐 Authentication & Security
- **Email/password** with Argon2id hashing
- **OAuth 2.0** — Google and GitHub
- **JWT with refresh rotation** — session versioning detects token theft
- **Session revocation** — logout invalidates all access tokens instantly
- **Email verification** + **password reset** flows
- **Rate limiting** — Redis-backed, per-IP and per-endpoint

### 📈 Reports & Analytics
- **Dashboard** — live KPIs at a glance
- **Inventory value** — breakdown by warehouse and category
- **Movement trends** — daily/weekly stock-in vs stock-out charts
- **Low stock report** — prioritized list of items needing attention

### 🌍 Internationalization
- **3 languages** — Persian (فارسی), Arabic (العربية), English
- **Full RTL support** — logical CSS properties throughout
- **Locale-aware formatting** — numbers, dates, currency
- **Dark / Light / System** themes

---

## 🛠 Tech Stack

<table>
<tr><td valign="top" width="50%">

### Backend
- **Framework**: NestJS 10 (TypeScript, ESM)
- **ORM**: Prisma 7 with driver adapters
- **Database**: PostgreSQL 16
- **Cache / Queue**: Redis 7
- **Auth**: JWT (jose) + Argon2id
- **Validation**: Zod
- **Logging**: Pino
- **Email**: Nodemailer

</td><td valign="top" width="50%">

### Frontend
- **Framework**: Next.js 16 (App Router, Turbopack)
- **UI**: TailwindCSS 4 + shadcn/ui (Base UI)
- **State**: Zustand + TanStack Query
- **Forms**: React Hook Form + Zod
- **i18n**: next-intl
- **Charts**: Recharts
- **Icons**: Lucide

</td></tr>
<tr><td valign="top" width="50%">

### Infrastructure
- **Containers**: Docker + Compose
- **Reverse proxy**: Nginx
- **SSL**: Let's Encrypt (auto-renewal)
- **CI/CD**: Docker multi-stage builds

</td><td valign="top" width="50%">

### Security & Quality
- **Password hashing**: Argon2id
- **Session tracking**: versioned JWTs
- **CSRF**: Same-site cookies + state parameter
- **Tenant isolation**: guard + Prisma extension + PostgreSQL
- **Rate limiting**: Redis sliding window

</td></tr>
</table>

---

## 🏗 Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                         Nginx (SSL)                          │
│                    https://warehouse.example.com                │
└────────────┬─────────────────────────────────┬───────────────┘
             │                                 │
             ▼                                 ▼
   ┌──────────────────┐              ┌──────────────────┐
   │  Next.js (web)   │              │   NestJS (api)   │
   │   :3000          │              │   :4000          │
   └────────┬─────────┘              └────────┬─────────┘
            │                                 │
            │      ┌──────────────────────────┴──────┐
            │      │                                  │
            ▼      ▼                                  ▼
   ┌─────────────────────┐                  ┌──────────────────┐
   │   PostgreSQL 16     │                  │    Redis 7       │
   │   (row-level        │                  │   (sessions,     │
   │    tenancy)         │                  │    rate limit)   │
   └─────────────────────┘                  └──────────────────┘
```

### Clean Architecture Layers

```
api/src/
├── core/                 # Shared primitives (framework-agnostic)
│   ├── domain/           # Entity, AggregateRoot, DomainEvent
│   ├── application/      # Result<T, E>, PaginatedResult
│   ├── infrastructure/   # Prisma, Redis, Mailer, Logger
│   └── shared/           # Guards, Pipes, Filters, Interceptors
├── modules/              # Feature modules (Bounded Contexts)
│   ├── auth/             # ← domain / application / infrastructure / presentation
│   ├── tenant/
│   ├── warehouse/
│   ├── product/
│   ├── inventory/
│   └── report/
└── main.ts
```

Every module follows **Ports & Adapters**: domain defines interfaces (`*Port`), infrastructure implements them (`Prisma*Repository`), application orchestrates use cases, presentation exposes HTTP.

---

## 🚀 Quick Start

### Prerequisites
- Docker 24+
- Docker Compose v2
- Git

### 1. Clone & configure

```bash
git clone https://github.com/koshino-org/warehouse.git
cd warehouse

cp .env.example .env
cp api/.env.example api/.env
cp web/.env.example web/.env.local
```

### 2. Generate secrets

```bash
# For JWT secrets
openssl rand -hex 32

# For database passwords
openssl rand -base64 24
```

Paste these into your `.env` files.

### 3. Start infrastructure

```bash
docker compose up -d    # PostgreSQL + Redis + MailHog
```

### 4. Install & migrate

```bash
npm install
npm run db:generate
npm run db:migrate
```

### 5. Run dev servers

```bash
npm run dev
```

| Service | URL |
|---|---|
| 🖥️ Frontend | http://localhost:3000 |
| ⚙️ API | http://localhost:4000/api/v1 |
| 📧 MailHog (test SMTP) | http://localhost:8025 |
| 🗄️ Prisma Studio | `npx prisma studio` in `api/` |

### 6. First login

1. Go to http://localhost:3000/register
2. Sign up → check MailHog for verification email
3. Click the link → verify → login
4. Create your first organization → start managing inventory

---

## 💻 Local Development

### Monorepo structure

```
warehouse/
├── api/          # NestJS backend
├── web/          # Next.js frontend
├── packages/
│   └── shared/   # Shared types (future)
├── deploy/       # Nginx + scripts
├── docker-compose.yml          # dev
├── docker-compose.prod.yml     # prod
├── turbo.json
└── package.json
```

### Available scripts (root)

| Command | Description |
|---|---|
| `npm run dev` | Run API + Web concurrently |
| `npm run build` | Build both |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:migrate` | Run pending migrations |
| `npm run db:seed` | Seed demo data |
| `npm run infra:up` | Start Docker (PG + Redis + MailHog) |
| `npm run infra:down` | Stop Docker |

### Backend scripts (in `api/`)

| Command | Description |
|---|---|
| `npm run start:dev` | Watch mode |
| `npm run start:prod` | Production |
| `npx prisma studio` | DB GUI |
| `npx prisma migrate dev --name xxx` | New migration |

### Frontend scripts (in `web/`)

| Command | Description |
|---|---|
| `npm run dev` | Turbopack dev server |
| `npm run build` | Production build |
| `npm run start` | Serve production build |

---

## 🔐 Environment Variables

### Backend (`api/.env`)

```env
# App
NODE_ENV=development
PORT=4000
APP_URL=http://localhost:3000
API_URL=http://localhost:4000

# Database
DATABASE_URL=postgresql://warehouse:warehouse_dev_pass@localhost:5432/warehouse_inventory?schema=public

# Redis
REDIS_URL=redis://localhost:6379

# JWT — min 32 chars, use `openssl rand -hex 32`
JWT_ACCESS_SECRET=<64 hex chars>
JWT_REFRESH_SECRET=<64 hex chars>
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=30d

# Cookies
COOKIE_DOMAIN=localhost
COOKIE_SECURE=false    # true in production

# OAuth (optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:4000/api/v1/auth/oauth/google/callback
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:4000/api/v1/auth/oauth/github/callback

# SMTP — MailHog for dev
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_FROM="warehouse <noreply@warehouse.local>"
```

### Frontend (`web/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> 🔒 **Never commit `.env` files.** They're in `.gitignore`.

---

## 🛡 Security

Security is **not a feature added later** — it's baked into every layer.

| Layer | Measure |
|---|---|
| **Authentication** | Argon2id, JWT rotation, session versioning, OAuth state |
| **Tenant isolation** | Guard + Prisma extension + fail-closed on missing context |
| **Rate limiting** | Redis sliding window (auth: 5/min, API: 30/s) |
| **Headers** | Helmet + Nginx strict HSTS, CSP, X-Frame-Options |
| **Cookies** | `HttpOnly`, `Secure`, `SameSite=Lax` |
| **User enumeration** | Same response for existing/non-existing accounts |
| **SQL injection** | Prisma parameterized queries only |
| **CSRF** | Same-site cookies + OAuth state parameter |

See [SECURITY.md](./SECURITY.md) for the full threat model and reporting process.

---

## 📡 API Overview

All endpoints are under `/api/v1`. Every response follows a standard envelope:

```json
{
  "success": true,
  "statusCode": 200,
  "message": "OK",
  "data": { ... },
  "meta": { "page": 1, "limit": 20, "total": 42, "totalPages": 3 },
  "traceId": "01HX..."
}
```

### Main resource groups

| Group | Endpoints |
|---|---|
| **Auth** | `POST /auth/register`, `/login`, `/refresh`, `/logout`, `GET /auth/me` |
| **OAuth** | `GET /auth/oauth/:provider`, `/callback` |
| **Tenants** | `POST /tenants`, `GET /tenants/me`, `POST /tenants/switch` |
| **Members** | `GET /tenants/members`, `POST /invite`, `PATCH /:id/role` |
| **Warehouses** | Full CRUD + `/locations` |
| **Categories** | Tree-based CRUD |
| **Units** | CRUD |
| **Products** | CRUD + `/variants` + `/images` |
| **Inventory** | `/in`, `/out`, `/transfer`, `/movements`, `/limits` |
| **Reports** | `/dashboard`, `/inventory-value`, `/stock-movements`, `/low-stock` |

Full OpenAPI spec: `GET /api/v1/docs` (Swagger UI — coming soon)

---

## 🚢 Production Deployment

Full guide in [`deploy/README.md`](./deploy/README.md). TL;DR:

```bash
# On a fresh Ubuntu 22.04 VPS with Docker installed:
git clone https://github.com/koshino-org/warehouse.git /opt/warehouse
cd /opt/warehouse

# 1. Configure
cp .env.production.example .env.production
cp api/.env.production.example api/.env.production
# edit both, fill secrets with `openssl rand -hex 32`

# 2. DNS: point your domain A record to this server's IP

# 3. Get SSL certificate
bash deploy/scripts/init-letsencrypt.sh

# 4. Launch
docker compose -f docker-compose.prod.yml up -d
```

Nginx handles SSL termination, rate limiting, and static asset caching. Certbot auto-renews SSL every 60 days.

**Backup** runs daily via cron:
```bash
0 3 * * * cd /opt/warehouse && bash deploy/scripts/backup.sh
```

---

## 🤝 Contributing

We welcome contributions! Please:

1. Fork → create a feature branch (`feat/your-feature`)
2. Follow **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`)
3. Ensure `npm run lint` and `npm run build` pass
4. Open a PR with a clear description

### Code style
- **SOLID** — one reason to change per class
- **Ports & Adapters** — domain never imports from infrastructure
- **Result pattern** — no thrown exceptions in application layer
- **Explicit DI** — `@Inject(TOKEN)` on every constructor parameter (ESM requirement)


## 📸 Screenshots

<p align="center">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino1.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino2.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino3.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino4.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino5.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino6.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino7.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino8.webp" width="250" alt="Warehouse cloud inventory management SaaS – built by Koshino">
</p>

## 📄 License

MIT © 2026 warehouse
