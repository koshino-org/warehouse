<p align="center"><img src="/web/public/screenshots/warehouse-inventory-saas-koshino11.webp" width="400" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino"></p>
<div align="center" dir="rtl">

# 📦 انبار | Warehouse Inventory

**مدیریت انبار ابری برای کسب‌وکارهای در حال رشد**

**فارسی** · [English](./README.md) · [العربية](./README.ar.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![NestJS](https://img.shields.io/badge/NestJS-10-E0234E?logo=nestjs&logoColor=white)](https://nestjs.com/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)

[ویژگی‌ها](#-ویژگیها) · [تکنولوژی‌ها](#-تکنولوژیها) · [شروع سریع](#-شروع-سریع) · [استقرار](#-استقرار-در-پروداکشن)

</div>

---

## 🎯 انبار چیست؟

انبار یک **پلتفرم SaaS چند‌مستأجری (Multi-Tenant)** آماده‌ی پروداکشن برای مدیریت انبار است. ساخته‌شده با **معماری تمیز (Clean Architecture)**، **اصول SOLID**، و **امنیت چندلایه** — همان چیزی که یک پروژه‌ی واقعی و حرفه‌ای باید باشد.

چه ۵۰ قلم کالا در یک انبار داشته باشید، چه ۵۰,۰۰۰ قلم در دوازده شعبه — انبار با تراکنش‌های اتمیک، موجودی لحظه‌ای، و تاریخچه‌ی کامل حرکات پشتیبانی می‌کند.

---

## ✨ ویژگی‌ها

### 📊 مدیریت انبار
- **چند انبار و چند قفسه** — سازماندهی بر اساس انبار، قفسه یا سلول
- **موجودی لحظه‌ای** — کاهش اتمیک با قفل در سطح ردیف
- **انتقال اتمیک** — جابه‌جایی بین انبارها با تضمین یکپارچگی
- **دفتر حرکات** — هر ورود/خروج/انتقال غیرقابل‌تغییر و قابل حسابرسی
- **هشدار موجودی کم** — هشدار خودکار هنگام رسیدن به حداقل

### 🏷 کاتالوگ محصولات
- **محصولات با تنوع (Variant)** — SKU، بارکد، ویژگی‌های سفارشی (رنگ، سایز و…)
- **درخت دسته‌بندی** — عمق نامحدود با جلوگیری از چرخه
- **واحدهای اندازه‌گیری** — کیلوگرم، لیتر، عدد یا سفارشی
- **تصاویر محصول** — چند تصویر با ترتیب

### 🏢 معماری واقعی SaaS
- **جداسازی کامل داده** — سه لایه: Guard + Prisma Extension + پایگاه‌داده
- **نقش‌های هر سازمان** — مالک، مدیر، سرپرست، اپراتور، بازدیدکننده
- **دعوت اعضا** — دعوت‌نامه‌ی امن با توکن
- **تغییر سازمان فعال** — کاربر می‌تواند عضو چند سازمان باشد

### 🔐 احراز هویت و امنیت
- **ایمیل/رمز** با هش Argon2id
- **OAuth 2.0** — گوگل و گیت‌هاب
- **JWT با چرخش Refresh** — نسخه‌بندی نشست، سرقت توکن را تشخیص می‌دهد
- **ابطال نشست** — خروج، فوراً همه‌ی access token ها را باطل می‌کند
- **تأیید ایمیل** و **بازیابی رمز عبور**
- **Rate Limiting** — مبتنی بر Redis، بر اساس IP و endpoint

### 📈 گزارش‌ها و تحلیل
- **داشبورد** — KPI های حیاتی در یک نگاه
- **ارزش موجودی** — تفکیک بر اساس انبار و دسته
- **روند حرکات** — نمودار روزانه/هفتگی ورود در مقابل خروج
- **گزارش موجودی کم** — لیست اولویت‌دار اقلامی که نیاز به توجه دارند

### 🌍 چندزبانه
- **سه زبان** — فارسی، عربی، انگلیسی
- **پشتیبانی کامل RTL** — استفاده از ویژگی‌های منطقی CSS
- **قالب‌بندی وابسته به زبان** — اعداد، تاریخ، واحد پول
- **حالت تاریک / روشن / سیستم**

---

## 🛠 تکنولوژی‌ها

### بک‌اند
- **فریم‌ورک**: NestJS 10 (TypeScript، ESM)
- **ORM**: Prisma 7 با Driver Adapter
- **پایگاه‌داده**: PostgreSQL 16
- **کش / صف**: Redis 7
- **احراز هویت**: JWT (jose) + Argon2id
- **اعتبارسنجی**: Zod
- **لاگ**: Pino
- **ایمیل**: Nodemailer

### فرانت‌اند
- **فریم‌ورک**: Next.js 16 (App Router, Turbopack)
- **UI**: TailwindCSS 4 + shadcn/ui (Base UI)
- **State**: Zustand + TanStack Query
- **فرم‌ها**: React Hook Form + Zod
- **چندزبانه**: next-intl
- **نمودارها**: Recharts
- **آیکون‌ها**: Lucide

### زیرساخت
- **کانتینرها**: Docker + Compose
- **پروکسی معکوس**: Nginx
- **SSL**: Let's Encrypt (تمدید خودکار)

---

## 🏗 معماری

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

### لایه‌های معماری تمیز

```
api/src/
├── core/                 # پایه‌های مشترک (مستقل از فریم‌ورک)
│   ├── domain/           # Entity, AggregateRoot, DomainEvent
│   ├── application/      # Result<T, E>, PaginatedResult
│   ├── infrastructure/   # Prisma, Redis, Mailer, Logger
│   └── shared/           # Guard, Pipe, Filter, Interceptor
├── modules/              # ماژول‌های ویژگی (Bounded Contexts)
│   ├── auth/
│   ├── tenant/
│   ├── warehouse/
│   ├── product/
│   ├── inventory/
│   └── report/
└── main.ts
```

هر ماژول از الگوی **Ports & Adapters** پیروی می‌کند: دامنه اینترفیس (`*Port`) تعریف می‌کند، زیرساخت آن را پیاده‌سازی می‌کند (`Prisma*Repository`)، application use case ها را هماهنگ می‌کند، و presentation HTTP را نمایان می‌کند.

---

## 🚀 شروع سریع

### پیش‌نیاز
- Docker 24+
- Docker Compose v2
- Git

### ۱. Clone و تنظیمات

```bash
git clone https://github.com/koshino-org/warehouse.git
cd warehouse

cp .env.example .env
cp api/.env.example api/.env
cp web/.env.example web/.env.local
```

### ۲. تولید Secret ها

```bash
openssl rand -hex 32       # برای JWT
openssl rand -base64 24    # برای رمز پایگاه‌داده
```

در فایل‌های `.env` بگذارید.

### ۳. راه‌اندازی زیرساخت

```bash
docker compose up -d    # PostgreSQL + Redis + MailHog
```

### ۴. نصب و Migration

```bash
npm install
npm run db:generate
npm run db:migrate
```

### ۵. اجرای Dev

```bash
npm run dev
```

| سرویس | آدرس |
|---|---|
| 🖥️ فرانت‌اند | http://localhost:3000 |
| ⚙️ API | http://localhost:4000/api/v1 |
| 📧 MailHog (SMTP تست) | http://localhost:8025 |
| 🗄️ Prisma Studio | `npx prisma studio` در `api/` |

### ۶. اولین ورود

1. بروید به http://localhost:3000/fa/register
2. ثبت‌نام → ایمیل تأیید را در MailHog ببینید
3. لینک را کلیک → تأیید → ورود
4. اولین سازمان را بسازید و شروع کنید

---

## 💻 توسعه‌ی محلی

### ساختار Monorepo

```
warehouse/
├── api/          # بک‌اند NestJS
├── web/          # فرانت Next.js
├── deploy/       # Nginx + اسکریپت‌ها
├── docker-compose.yml
├── docker-compose.prod.yml
└── package.json
```

### دستورات اصلی (در ریشه)

| دستور | توضیح |
|---|---|
| `npm run dev` | اجرای همزمان API و Web |
| `npm run build` | ساخت هر دو |
| `npm run db:generate` | تولید Prisma Client |
| `npm run db:migrate` | اجرای migration |
| `npm run db:seed` | داده‌ی نمونه |
| `npm run infra:up` | راه‌اندازی Docker |
| `npm run infra:down` | خاموش کردن Docker |

### دستورات بک‌اند (در `api/`)

| دستور | توضیح |
|---|---|
| `npm run start:dev` | حالت watch |
| `npm run start:prod` | پروداکشن |
| `npx prisma studio` | رابط گرافیکی DB |
| `npx prisma migrate dev --name xxx` | Migration جدید |

### دستورات فرانت‌اند (در `web/`)

| دستور | توضیح |
|---|---|
| `npm run dev` | dev server با Turbopack |
| `npm run build` | build پروداکشن |
| `npm run start` | سرو کردن build |

---

## 🔐 متغیرهای محیطی

### بک‌اند (`api/.env`)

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

# JWT — حداقل ۳۲ کاراکتر، با `openssl rand -hex 32`
JWT_ACCESS_SECRET=<64 hex chars>
JWT_REFRESH_SECRET=<64 hex chars>
JWT_ACCESS_TTL=15m
JWT_REFRESH_TTL=30d

# Cookies
COOKIE_DOMAIN=localhost
COOKIE_SECURE=false    # true در پروداکشن

# OAuth (اختیاری)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_CALLBACK_URL=http://localhost:4000/api/v1/auth/oauth/google/callback
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
GITHUB_CALLBACK_URL=http://localhost:4000/api/v1/auth/oauth/github/callback

# SMTP — MailHog برای dev
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_FROM="warehouse <noreply@warehouse.local>"
```

### فرانت‌اند (`web/.env.local`)

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

> 🔒 **هرگز فایل‌های `.env` را commit نکنید.** در `.gitignore` هستند.

---

## 🛡 امنیت

امنیت **ویژگی نیست که بعداً اضافه شود** — در هر لایه رعایت می‌شود.

| لایه | اقدام |
|---|---|
| **احراز هویت** | Argon2id، چرخش JWT، نسخه‌بندی نشست، OAuth state |
| **جداسازی مستأجر** | Guard + Prisma Extension + شکست امن در نبود context |
| **Rate Limiting** | Redis sliding window (auth: 5/min، API: 30/s) |
| **هدرها** | Helmet + Nginx HSTS، CSP، X-Frame-Options |
| **Cookies** | `HttpOnly`, `Secure`, `SameSite=Lax` |
| **جلوگیری از enumeration** | پاسخ یکسان برای حساب موجود/ناموجود |
| **SQL Injection** | فقط کوئری‌های parameterized Prisma |
| **CSRF** | Same-site cookies + OAuth state |

برای مدل تهدید کامل به [SECURITY.md](./SECURITY.md) مراجعه کنید.

---

## 📡 مرور API

همه‌ی endpoint ها زیر `/api/v1` هستند. تمام پاسخ‌ها الگوی استاندارد دارند:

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

### گروه‌های اصلی

| گروه | Endpoint |
|---|---|
| **Auth** | `POST /auth/register`, `/login`, `/refresh`, `/logout`, `GET /auth/me` |
| **OAuth** | `GET /auth/oauth/:provider`, `/callback` |
| **Tenants** | `POST /tenants`, `GET /tenants/me`, `POST /tenants/switch` |
| **Members** | `GET /tenants/members`, `POST /invite`, `PATCH /:id/role` |
| **Warehouses** | CRUD کامل + `/locations` |
| **Categories** | CRUD درختی |
| **Units** | CRUD |
| **Products** | CRUD + `/variants` + `/images` |
| **Inventory** | `/in`, `/out`, `/transfer`, `/movements`, `/limits` |
| **Reports** | `/dashboard`, `/inventory-value`, `/stock-movements`, `/low-stock` |

---

## 🚢 استقرار در پروداکشن

راهنمای کامل در [`deploy/README.md`](./deploy/README.md). خلاصه:

```bash
# روی VPS Ubuntu 22.04 با Docker نصب‌شده:
git clone https://github.com/koshino-org/warehouse.git /opt/warehouse
cd /opt/warehouse

# ۱. تنظیمات
cp .env.production.example .env.production
cp api/.env.production.example api/.env.production
# ویرایش و پر کردن با `openssl rand -hex 32`

# ۲. DNS: A record دامنه → IP سرور

# ۳. دریافت گواهی SSL
bash deploy/scripts/init-letsencrypt.sh

# ۴. اجرا
docker compose -f docker-compose.prod.yml up -d
```

Nginx مسئول SSL termination، rate limiting، و کش assets است. Certbot هر ۶۰ روز SSL را تمدید می‌کند.

**پشتیبان‌گیری روزانه:**
```bash
0 3 * * * cd /opt/warehouse && bash deploy/scripts/backup.sh
```

---

## 🤝 مشارکت

از مشارکت استقبال می‌کنیم:

1. Fork → شاخه‌ی feature بسازید (`feat/your-feature`)
2. از **Conventional Commits** پیروی کنید (`feat:`، `fix:`، `docs:`، `refactor:`)
3. مطمئن شوید `npm run lint` و `npm run build` پاس می‌شوند
4. PR با توضیح واضح باز کنید

### اصول کدنویسی
- **SOLID** — یک دلیل برای تغییر در هر کلاس
- **Ports & Adapters** — دامنه هرگز از زیرساخت import نمی‌کند
- **Result Pattern** — بدون throw در لایه‌ی application
- **DI صریح** — `@Inject(TOKEN)` روی هر پارامتر constructor (الزام ESM)


## 📸 تصاویر

<p align="center">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino11.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino12.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino13.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino14.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino15.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino16.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino17.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
    <img src="/web/public/screenshots/warehouse-inventory-saas-koshino18.webp" width="250" alt="سیستم مدیریت انبار ابری Warehouse – ساخته‌شده توسط Koshino">
</p>

## 📄 مجوز

MIT © 2026 warehouse