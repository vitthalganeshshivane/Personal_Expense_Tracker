<div align="center">

<img src="src/app/icon.jpg" alt="ledger.in icon" width="72" height="72" />

# ledger.in

**Personal Multi-Account Expense Tracker**

A Swiss-engineered, multi-tenant personal finance ledger built with **Next.js App Router**, **MongoDB**, **Mongoose**, and **Tailwind CSS** — designed around integer-paise precision, strict per-user data isolation, and effortless clarity.

[![Next.js](https://img.shields.io/badge/Next.js-16_App_Router-09090b?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![JavaScript](https://img.shields.io/badge/JavaScript-JSX-09090b?style=flat-square&logo=javascript&logoColor=f7df1e)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-09090b?style=flat-square&logo=mongodb&logoColor=10b981)](https://www.mongodb.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-09090b?style=flat-square&logo=tailwindcss&logoColor=38bdf8)](https://tailwindcss.com/)

</div>

---

## Overview

**ledger.in** helps you track exactly where your money sits, where it comes from, and where it goes — without commercial banking clutter or floating-point rounding bugs.

- **Collective & Individual Modes** — Switch seamlessly between your combined balance across all active accounts and any single account view without duplicating data.
- **Integer-Paise Precision** — Every monetary amount is validated, stored, and computed as integer paise (`1 INR = 100 paise`) and formatted to `₹XX,XX,XXX.XX` only at render time.
- **Multi-Tenant Isolation** — Every user signs up with their own credentials (`scrypt` password hashing + HMAC-SHA256 HTTP-only session cookies), and all accounts, transactions, and transfers are strictly scoped by `userId`.
- **Internal Account Transfers** — Move money between accounts atomically without inflating income or expense totals.
- **Gallery Daylight & Obsidian Dark Mode** — Built directly from [`DESIGN.md`](./DESIGN.md) with `Inter` + `JetBrains Mono`, `tabular-nums`, `1px` hairlines, and mobile-first responsive navigation.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 16 (App Router, Server & Client Components) |
| Language | JavaScript (ES Modules / JSX) |
| Styling | Tailwind CSS v4 + CSS Design Tokens |
| Database & ODM | MongoDB + Mongoose |
| Authentication | `node:crypto` (`scryptSync` + HMAC-SHA256 HTTP-only cookies) |
| Icons | Lucide React |

---

## Core Features

### 1. Multi-Account Ledger
- Create, rename, adjust opening balances, archive, or activate accounts (`HDFC Bank`, `SBI Bank`, `Cash`, etc.).
- Balances are always derived directly from the ledger:
  ```text
  Current Balance = Opening Balance + Total Received - Total Spent + Incoming Transfers - Outgoing Transfers
  ```
- Accounts with transaction or transfer history are protected from accidental deletion (`409 Conflict`); archive them instead to preserve historical integrity.

### 2. Transactions (`Received` & `Spent`)
- Record income (`received`) and expenses (`spent`) with flexible personal notes and dates.
- Edit or delete any transaction with automatic balance recalculation.
- Rejects zero/negative amounts, more than 2 decimal places, archived accounts, and expenses exceeding the selected account's available balance.
- Full search by note, filtering by account, type, and date range, sorting, and pagination.

### 3. Internal Transfers
- Transfer funds between any two active accounts.
- Never counted as income or expenses; collective balance remains invariant.
- Uses **MongoDB ACID sessions** on replica sets (e.g., MongoDB Atlas) and **single-document atomic writes + per-account async mutexes** on standalone MongoDB instances.

### 4. Settings & Export
- Toggle between **Daylight** and **Obsidian Dark** themes.
- Inspect live MongoDB connectivity and transaction-mode status (`/api/health`).
- Export a full JSON snapshot of your accounts, transactions, and transfers.

---

## Project Structure

```text
├── DESIGN.md                  # Visual identity & design token specification
├── jsconfig.json              # Path aliases (@/* -> ./src/*)
├── next.config.mjs
├── postcss.config.mjs
├── src/
│   ├── app/
│   │   ├── page.jsx           # Dashboard (Collective & Individual views)
│   │   ├── accounts/          # Account management
│   │   ├── transactions/      # Filterable transaction history
│   │   ├── transfers/         # Internal account transfers
│   │   ├── settings/          # Profile, theme, DB health & JSON export
│   │   ├── login/ & signup/   # Authentication views
│   │   └── api/               # REST route handlers (auth, dashboard, accounts, transactions, transfers, health)
│   ├── components/            # AppShell, ThemeProvider, Modals, Toast, Client Views
│   ├── lib/
│   │   ├── auth.js            # scrypt hashing & HMAC session cookies
│   │   ├── ledger.js          # Tenant-scoped balance derivation & CRUD
│   │   ├── money.js           # Integer-paise parsing & INR formatting
│   │   ├── mongodb.js         # Cached Mongoose connection & topology check
│   │   └── validation.js      # Input & date validation helpers
│   └── models/                # User, Account, Transaction, Transfer schemas
└── tests/
    └── financial.test.mjs     # Unit precision, 8 financial scenarios & tenant isolation suite
```

---

## Getting Started

### Prerequisites
- **Node.js** 20+
- **MongoDB** (local instance or [MongoDB Atlas](https://www.mongodb.com/atlas))

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```

```env
MONGODB_URI=mongodb://127.0.0.1:27017/expense_tracker
AUTH_SECRET=replace_with_a_long_random_secret_string
```

Generate a secure `AUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Run Locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000), create an account on `/signup`, and start tracking.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Next.js development server |
| `npm run build` | Create optimized production build |
| `npm run start` | Serve production build |
| `npm run test` | Run unit money & precision tests (`tests/financial.test.mjs`) |

---

## API Overview

All financial endpoints require a valid `ledger_session` HTTP-only cookie and enforce strict `userId` isolation:

- `GET /api/health` — Database connection & replica-set transaction support check
- `POST /api/auth/signup` · `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me`
- `GET /api/dashboard` — Collective or individual account summary + recent activity
- `GET, POST /api/accounts` · `PATCH, DELETE /api/accounts/[id]`
- `GET, POST /api/transactions` · `PATCH, DELETE /api/transactions/[id]`
- `GET, POST /api/transfers` · `DELETE /api/transfers/[id]`

---

## Deploying to Vercel

1. Create a free cluster on **MongoDB Atlas**, add a database user, and allow network access (`0.0.0.0/0`).
2. Import this repository on [Vercel](https://vercel.com).
3. Add `MONGODB_URI` and `AUTH_SECRET` under **Project Settings → Environment Variables**.
4. Deploy and verify `/api/health` returns `{"ok":true,"database":"connected"}`.
