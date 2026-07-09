# CRUST – The Street Food | QR Restaurant Ordering System

## Overview
A QR-code-based restaurant ordering system. Customers scan a QR code at their table, browse the menu, and place orders. Staff manage incoming orders through an admin dashboard.

## Stack
- **Backend:** Node.js + Express (`server.js`) — serves the API and static frontend
- **Frontend:** Pre-built React SPA in `dist/` (compiled, no source)
- **Database / Auth:** Supabase (credentials baked into the compiled frontend bundle)

## Running locally on Replit
```bash
npm install
npm start
```
Server starts on port 5000. Set a `SESSION_SECRET` env var if needed.

## Vercel Deployment
The project is pre-configured for Vercel:

| File | Purpose |
|------|---------|
| `vercel.json` | Routes all traffic through the Express serverless handler |
| `.vercelignore` | Excludes `zipFile.zip`, Replit internals from the deployment |
| `server.js` | Exports `app` as the default export for Vercel; skips `listen()` on Vercel |

### Deploy steps
1. Push this repo to GitHub (or use `vercel --prod` via CLI)
2. Import the project in [vercel.com/new](https://vercel.com/new)
3. Framework preset: **Other**
4. No build step needed — `dist/` is already compiled
5. Click **Deploy**

### ⚠️ Known limitation — in-memory waiter calls
The `/api/waiter-call` store is held in memory inside `server.js`. On Vercel's serverless runtime each function invocation may be a fresh instance, so waiter-call notifications **may not persist reliably** across requests. For production use, replace the in-memory array with a Supabase table or similar persistent store.

## API routes
| Method | Path | Description |
|--------|------|-------------|
| `POST` | `/api/waiter-call` | Customer calls waiter from table |
| `GET` | `/api/waiter-calls` | Admin polls for pending calls |
| `PATCH` | `/api/waiter-call/:id/resolve` | Admin dismisses a call |
| `GET` | `*` | SPA fallback — serves `dist/index.html` |

## User preferences
