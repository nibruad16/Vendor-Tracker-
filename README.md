# Bayntech Vendor Tracker

Production-grade Progressive Web App for field sales teams. Reps log vendor visits on mobile (including offline), sync when online, and track personal performance.

## Features

- **PWA** — installable on phone, offline page caching via Serwist service worker
- **Offline visits** — IndexedDB queue syncs automatically when back online
- **Auth** — register with name, phone, password; login with phone + password
- **Dashboard** — visits today, acceptance rate, recent visits, pending sync count
- **Form** — log business name, sector, area, contact, status, notes
- **Profile** — edit name, phone, password
- **Google Sheets** — each saved visit appends a row to your spreadsheet (optional)

## Folder structure

```
src/
  app/
    (auth)/          Login & register
    (app)/           Dashboard, form, profile (with bottom nav)
    api/             Auth, visits, sync, profile endpoints
    manifest.ts      PWA manifest
  components/        UI, NavBar, offline banner, sync provider
  lib/               Database, auth, session, offline queue, validations
public/icons/        Generated PWA icons
sw.ts                Service worker source
data/                SQLite database (created at runtime)
```

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

Copy `.env.example` to `.env.local` and set a strong secret:

```
AUTH_SECRET=your-random-secret-at-least-32-characters-long
```

### Google Sheets (optional)

When configured, every visit is appended as a new row in your spreadsheet.

1. Create a Google Sheet and add a tab named `Visits` (or set `GOOGLE_SHEETS_TAB`)
2. In [Google Cloud Console](https://console.cloud.google.com/), create a project and enable **Google Sheets API**
3. Create a **Service Account**, download the JSON key
4. Share the spreadsheet with the service account email (Editor access)
5. Add to `.env.local`:
   - `GOOGLE_SHEETS_ID` — from the sheet URL (`/d/THIS_PART/edit`)
   - `GOOGLE_SHEETS_TAB` — tab name (default: `Visits`)
   - `GOOGLE_SERVICE_ACCOUNT_JSON` — paste the full JSON on one line

Visits still save to the app if Sheets is not configured or temporarily fails.

## Production build

```bash
npm run build
npm start
```

PWA service worker is **enabled in production** (`npm run build` + `npm start`). It is disabled during `npm run dev` for easier debugging.

### Install on phone

1. Deploy with HTTPS (e.g. Vercel, Railway, VPS with SSL)
2. Open the site in Chrome (Android) or Safari (iOS)
3. Use **Add to Home Screen** / **Install app**

## Tech stack

- Next.js 15 (App Router)
- TypeScript
- Tailwind CSS 4
- SQLite (better-sqlite3)
- Serwist (PWA)
- Jose (JWT sessions)
- Zod (validation)
- bcryptjs (password hashing)
- googleapis (Google Sheets export)

## Notes

- SQLite file is stored in `data/vendor-tracker.db`
- For multi-server production, migrate to PostgreSQL or similar
