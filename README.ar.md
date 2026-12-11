<p align="center"><img src="/web/public/screenshots/warehouse-inventory-saas-koshino21.webp" width="400" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino"></p>
<div align="center" dir="rtl">

# 📦 warehouse | Koshino Inventory

**إدارة مخزون سحابية للشركات النامية**

[English](./README.md) · [فارسی](./README.fa.md) · **العربية**

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

[الميزات](#-الميزات) · [التقنيات](#-التقنيات) · [البدء السريع](#-البدء-السريع) · [النشر](#-النشر-في-الإنتاج)

</div>

---

## 🎯 ما هو warehouse؟

warehouse منصة **SaaS متعددة المستأجرين (Multi-Tenant)** جاهزة للإنتاج لإدارة المخزون. مبنيّة من الصفر بـ **المعمارية النظيفة (Clean Architecture)**، **مبادئ SOLID**، و**أمان متعدد الطبقات** — كما يجب أن يكون أي مشروع هندسي حقيقي.

سواء كنت تدير 50 عنصراً في مستودع واحد أو 50,000 عنصر عبر اثني عشر موقعاً، يتعامل warehouse معها بمعاملات ذرية ومستويات مخزون فورية وسجل تدقيق كامل.

---

## ✨ الميزات

### 📊 إدارة المخزون
- **مستودعات ورفوف متعددة** — تنظيم حسب المستودع أو الرف أو الخلية
- **تتبع فوري للمخزون** — خصم ذري مع أقفال على مستوى الصف
- **تحويلات ذرية** — نقل المخزون بين المستودعات بضمان الاتساق
- **سجل الحركات** — كل إدخال/إخراج/تحويل غير قابل للتغيير وقابل للتدقيق
- **تنبيهات المخزون المنخفض** — تحذيرات تلقائية عند الوصول للحد الأدنى

### 🏷 كتالوج المنتجات
- **منتجات بأصناف** — SKU، باركود، سمات مخصصة (لون، مقاس، إلخ)
- **شجرة الفئات** — عمق غير محدود مع منع الدورات
- **وحدات القياس** — كيلوغرام، لتر، قطعة، أو مخصصة
- **صور المنتجات** — صور متعددة مع ترتيب

### 🏢 معمارية SaaS الحقيقية
- **عزل كامل للبيانات** — ثلاث طبقات: Guard + Prisma Extension + قاعدة البيانات
- **أدوار لكل مؤسسة** — مالك، مدير، مشرف، مشغّل، مشاهد
- **دعوات الأعضاء** — دعوات آمنة قائمة على التوكن
- **تبديل المؤسسة** — يمكن للمستخدم الانتماء لعدة مؤسسات

### 🔐 المصادقة والأمان
- **بريد/كلمة مرور** مع تجزئة Argon2id
- **OAuth 2.0** — Google و GitHub
- **JWT مع تدوير Refresh** — إصدارات الجلسات تكشف سرقة التوكن
- **إبطال الجلسة** — تسجيل الخروج يبطل فوراً كل الـ access tokens
- **التحقق من البريد** و**إعادة تعيين كلمة المرور**
- **Rate Limiting** — مدعوم بـ Redis، لكل IP ولكل endpoint

### 📈 التقارير والتحليلات
- **لوحة التحكم** — مؤشرات الأداء الرئيسية في لمحة
- **قيمة المخزون** — تفصيل حسب المستودع والفئة
- **اتجاهات الحركة** — رسوم بيانية يومية/أسبوعية للإدخال مقابل الإخراج
- **تقرير المخزون المنخفض** — قائمة أولويات للعناصر التي تحتاج اهتماماً

### 🌍 التدويل
- **ثلاث لغات** — العربية، الفارسية، الإنجليزية
- **دعم RTL كامل** — استخدام خصائص CSS المنطقية
- **تنسيق حسب اللغة** — أرقام، تواريخ، عملة
- **المظهر الداكن / الفاتح / النظام**

---

## 🛠 التقنيات

### الواجهة الخلفية
- **الإطار**: NestJS 10 (TypeScript، ESM)
- **ORM**: Prisma 7 مع Driver Adapter
- **قاعدة البيانات**: PostgreSQL 16
- **التخزين المؤقت / الطوابير**: Redis 7
- **المصادقة**: JWT (jose) + Argon2id
- **التحقق**: Zod
- **التسجيل**: Pino
- **البريد**: Nodemailer

### الواجهة الأمامية
- **الإطار**: Next.js 16 (App Router, Turbopack)
- **UI**: TailwindCSS 4 + shadcn/ui (Base UI)
- **إدارة الحالة**: Zustand + TanStack Query
- **النماذج**: React Hook Form + Zod
- **التدويل**: next-intl
- **الرسوم البيانية**: Recharts
- **الأيقونات**: Lucide

### البنية التحتية
- **الحاويات**: Docker + Compose
- **الوكيل العكسي**: Nginx
- **SSL**: Let's Encrypt (تجديد تلقائي)

---

## 🏗 المعمارية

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
            ▼                                 ▼
   ┌─────────────────────┐              ┌──────────────────┐
   │   PostgreSQL 16     │              │    Redis 7       │
   └─────────────────────┘              └──────────────────┘
```

### طبقات المعمارية النظيفة

```
api/src/
├── core/                 # أساسيات مشتركة (مستقلة عن الإطار)
│   ├── domain/           # Entity, AggregateRoot, DomainEvent
│   ├── application/      # Result<T, E>, PaginatedResult
│   ├── infrastructure/   # Prisma, Redis, Mailer, Logger
│   └── shared/           # Guard, Pipe, Filter, Interceptor
├── modules/              # وحدات الميزات (Bounded Contexts)
│   ├── auth/
│   ├── tenant/
│   ├── warehouse/
│   ├── product/
│   ├── inventory/
│   └── report/
└── main.ts
```

كل وحدة تتبع نمط **Ports & Adapters**: النطاق يعرّف الواجهات (`*Port`)، البنية التحتية تنفذها (`Prisma*Repository`)، التطبيق ينسّق حالات الاستخدام، والعرض يكشف HTTP.

---

## 🚀 البدء السريع

### المتطلبات الأساسية
- Docker 24+
- Docker Compose v2
- Git

### ١. Clone والإعداد

```bash
git clone https://github.com/koshino-org/warehouse.git
cd warehouse

cp .env.example .env
cp api/.env.example api/.env
cp web/.env.example web/.env.local
```

### ٢. توليد الأسرار

```bash
openssl rand -hex 32       # لـ JWT
openssl rand -base64 24    # لكلمة مرور قاعدة البيانات
```

ضعها في ملفات `.env`.

### ٣. تشغيل البنية التحتية

```bash
docker compose up -d    # PostgreSQL + Redis + MailHog
```

### ٤. التثبيت والـ Migration

```bash
npm install
npm run db:generate
npm run db:migrate
```

### ٥. تشغيل Dev

```bash
npm run dev
```

| الخدمة | الرابط |
|---|---|
| 🖥️ الواجهة الأمامية | http://localhost:3000 |
| ⚙️ API | http://localhost:4000/api/v1 |
| 📧 MailHog (SMTP تجريبي) | http://localhost:8025 |
| 🗄️ Prisma Studio | `npx prisma studio` في `api/` |

### ٦. أول تسجيل دخول

1. اذهب إلى http://localhost:3000/ar/register
2. سجّل → افحص MailHog لبريد التحقق
3. اضغط الرابط → تحقق → سجّل الدخول
4. أنشئ مؤسستك الأولى وابدأ

---

## 💻 التطوير المحلي

### بنية Monorepo

```
warehouse/
├── api/          # الواجهة الخلفية NestJS
├── web/          # الواجهة الأمامية Next.js
├── deploy/       # Nginx + سكريبتات
├── docker-compose.yml
├── docker-compose.prod.yml
└── package.json
```

### الأوامر الرئيسية (في الجذر)

| الأمر | الوصف |
|---|---|
| `npm run dev` | تشغيل API و Web معاً |
| `npm run build` | بناء الاثنين |
| `npm run db:generate` | توليد Prisma Client |
| `npm run db:migrate` | تنفيذ migration |
| `npm run db:seed` | بيانات تجريبية |
| `npm run infra:up` | تشغيل Docker |
| `npm run infra:down` | إيقاف Docker |

### أوامر الواجهة الخلفية (في `api/`)

| الأمر | الوصف |
|---|---|
| `npm run start:dev` | وضع watch |
| `npm run start:prod` | إنتاج |
| `npx prisma studio` | واجهة DB الرسومية |
| `npx prisma migrate dev --name xxx` | Migration جديد |

### أوامر الواجهة الأمامية (في `web/`)

| الأمر | الوصف |
|---|---|
| `npm run dev` | dev server مع Turbopack |
| `npm run build` | بناء الإنتاج |
| `npm run start` | خدمة البناء |

---

## 🔐 متغيرات البيئة

### الخلفية (`api/.env`)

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

# JWT — 32 حرفاً على الأقل، استخدم `openssl rand -hex 32`
JWT_ACCESS_SECRET=<64 hex chars>
JWT_REFRESH_SECRET=<64 hex chars>
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=30d

# Cookies
COOKIE_DOMAIN=localhost
COOKIE_SECURE=false    # true في الإنتاج

# OAuth (اختياري)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:4000/api/v1/auth/oauth/google/callback
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:4000/api/v1/auth/oauth/github/callback

# SMTP — MailHog للتطوير
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_FROM="warehouse <noreply@warehouse.local>"
```

### الأمامية (`web/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> 🔒 **لا تُدرج أبداً ملفات `.env` في Git.** موجودة في `.gitignore`.

---

## 🛡 الأمان

الأمان **ليس ميزة تُضاف لاحقاً** — بل مدمج في كل طبقة.

| الطبقة | الإجراء |
|---|---|
| **المصادقة** | Argon2id، تدوير JWT، إصدارات الجلسات، OAuth state |
| **عزل المستأجر** | Guard + Prisma Extension + فشل آمن عند غياب context |
| **Rate Limiting** | Redis sliding window (auth: 5/دقيقة، API: 30/ثانية) |
| **الترويسات** | Helmet + Nginx HSTS، CSP، X-Frame-Options |
| **Cookies** | `HttpOnly`, `Secure`, `SameSite=Lax` |
| **منع enumeration** | استجابة موحدة للحسابات الموجودة/غير الموجودة |
| **SQL Injection** | استعلامات Prisma parametrized فقط |
| **CSRF** | Same-site cookies + OAuth state |

راجع [SECURITY.md](./SECURITY.md) لنموذج التهديد الكامل.

---

## 📡 نظرة عامة على API

كل الـ endpoints تحت `/api/v1`. كل الاستجابات تتبع غلافاً موحداً:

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

### المجموعات الرئيسية

| المجموعة | Endpoints |
|---|---|
| **Auth** | `POST /auth/register`, `/login`, `/refresh`, `/logout`, `GET /auth/me` |
| **OAuth** | `GET /auth/oauth/:provider`, `/callback` |
| **Tenants** | `POST /tenants`, `GET /tenants/me`, `POST /tenants/switch` |
| **Members** | `GET /tenants/members`, `POST /invite`, `PATCH /:id/role` |
| **Warehouses** | CRUD كامل + `/locations` |
| **Categories** | CRUD شجري |
| **Units** | CRUD |
| **Products** | CRUD + `/variants` + `/images` |
| **Inventory** | `/in`, `/out`, `/transfer`, `/movements`, `/limits` |
| **Reports** | `/dashboard`, `/inventory-value`, `/stock-movements`, `/low-stock` |

---

## 🚢 النشر في الإنتاج

دليل كامل في [`deploy/README.md`](./deploy/README.md). الملخص:

```bash
# على VPS Ubuntu 22.04 مع Docker:
git clone https://github.com/koshino-org/warehouse.git /opt/warehouse
cd /opt/warehouse

# ١. الإعداد
cp .env.production.example .env.production
cp api/.env.production.example api/.env.production
# حرّر واملأ بـ `openssl rand -hex 32`

# ٢. DNS: A record للنطاق → IP الخادم

# ٣. الحصول على شهادة SSL
bash deploy/scripts/init-letsencrypt.sh

# ٤. التشغيل
docker compose -f docker-compose.prod.yml up -d
```

Nginx مسؤول عن SSL termination، rate limiting، وتخزين الأصول مؤقتاً. Certbot يجدّد SSL كل 60 يوماً.

**النسخ الاحتياطي اليومي:**
```bash
0 3 * * * cd /opt/warehouse && bash deploy/scripts/backup.sh
```

---

## 🤝 المساهمة

نرحب بالمساهمات:

1. Fork → أنشئ فرع feature (`feat/your-feature`)
2. اتبع **Conventional Commits** (`feat:`، `fix:`، `docs:`، `refactor:`)
3. تأكد من نجاح `npm run lint` و `npm run build`
4. افتح PR بوصف واضح

### أسلوب الكود
- **SOLID** — سبب واحد للتغيير لكل فئة
- **Ports & Adapters** — النطاق لا يستورد من البنية التحتية أبداً
- **Result Pattern** — بدون throw في طبقة التطبيق
- **DI صريح** — `@Inject(TOKEN)` على كل معامل constructor (متطلب ESM)


## 📸 صور

<p align="center">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino21.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino22.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino23.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino24.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino25.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino26.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino27.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino28.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino29.webp" width="250" alt="نظام إدارة المخزون السحابي Warehouse – من تطوير Koshino">
</p>


## 📄 الترخيص

MIT © 2026 warehouse