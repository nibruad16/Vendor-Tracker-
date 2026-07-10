# Bayntech Vendor Tracker

Production-grade PWA for field sales teams with role-based hierarchy (Manager → Director → Sales).

## Features

- **PWA** — installable on phone, offline caching, visit queue sync
- **Roles** — manager, director, sales with separate dashboards
- **Supabase** — free PostgreSQL database (users, visits, notifications)
- **Google Sheets** — optional export with manager/director/rep columns
- **Admin** — `/admin/create-manager` to create managers securely

## Quick start (local)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### First-time setup

1. Copy `.env.example` → `.env.local` and fill Supabase keys
2. Run SQL in `supabase/schema.sql` in Supabase SQL Editor
3. Verify: `npm run test:supabase` and `npm run test:schema`
4. Create a manager: open `/admin/create-manager` (use `ADMIN_SECRET` from `.env.local`)
5. Register director at `/register/director` with manager code
6. Register sales at `/register/sales` with director code

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `AUTH_SECRET` | Yes | JWT session secret (32+ chars) |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Yes | Supabase anon key |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Supabase service role (server only) |
| `ADMIN_SECRET` | Yes | Protects `/admin/create-manager` |
| `GOOGLE_SHEETS_ID` | Optional | Spreadsheet ID |
| `GOOGLE_SHEETS_TAB` | Optional | Tab name (default: `Visits`) |
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Optional | Full JSON key (use on Vercel) |
| `GOOGLE_SERVICE_ACCOUNT_JSON_PATH` | Optional | Local path to JSON key file |

## Google Sheets export

When configured, each visit appends a row with:

`Visit ID | Manager Name | Manager Code | Director Name | Director Code | Rep Name | Rep Phone | Business | Sector | Area | ...`

1. Create a Google Sheet with tab `Visits`
2. Enable Google Sheets API + service account in Google Cloud
3. Share sheet with service account email (Editor)
4. Set env vars and run: `npm run test:sheets`

## Deploy to Vercel (free)

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Vendor Tracker ready for deploy"
git remote add origin YOUR_GITHUB_REPO_URL
git push -u origin main
```

### 2. Import on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repository
3. Framework: **Next.js** (auto-detected)
4. Click **Deploy** (first build may fail until env vars are set)

### 3. Add environment variables

In Vercel → Project → **Settings** → **Environment Variables**, add:

- `AUTH_SECRET`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `ADMIN_SECRET`
- `GOOGLE_SHEETS_ID` (optional)
- `GOOGLE_SHEETS_TAB` (optional)
- `GOOGLE_SERVICE_ACCOUNT_JSON` — paste full service account JSON **on one line**

**Important for Vercel:** use `GOOGLE_SERVICE_ACCOUNT_JSON`, not a file path.

### 4. Redeploy

Vercel → **Deployments** → **Redeploy** after adding env vars.

### 5. Install on phones

1. Open your Vercel URL on the phone (HTTPS)
2. Chrome (Android): Menu → **Install app**
3. Safari (iOS): Share → **Add to Home Screen**

PWA service worker runs in production builds only.

## Scripts

| Command | Purpose |
|---------|---------|
| `npm run dev` | Local development |
| `npm run build` | Production build |
| `npm run test:supabase` | Test Supabase connection |
| `npm run test:schema` | Verify database tables |
| `npm run test:sheets` | Test Google Sheets export |
| `npm run seed:org` | Seed test manager + director (dev only) |

## Tech stack

- Next.js 15, TypeScript, Tailwind CSS 4
- Supabase (PostgreSQL)
- Serwist (PWA)
- Jose (JWT sessions), bcryptjs, Zod
- googleapis (Sheets export)

## URLs

| Page | Path |
|------|------|
| Login | `/login` |
| Register | `/register` |
| Register sales | `/register/sales` |
| Register director | `/register/director` |
| Create manager (admin) | `/admin/create-manager` |
| Dashboard | `/dashboard` |
