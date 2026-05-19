# Deploying to Vercel + Neon

Step-by-step guide to ship the fitness tracker on Vercel
(frontend + serverless API) with Neon (Postgres database). Both have
generous free tiers and **no credit card** is required.

> Total time the first time: **~15-25 minutes**.

---

## What you'll get

- **Frontend** served from `https://<your-app>.vercel.app`.
- **Backend** (`/api/*`) running as a serverless Express app on the same
  domain (no CORS, no extra URLs).
- **Database**: Neon Postgres. Your existing `data.json` can be migrated in
  one `npm run migrate:neon` command.

The frontend code does not change between local and production — it uses
relative `/api/...` URLs. In dev, Vite proxies to `localhost:3001`. In prod,
Vercel routes `/api/*` to the serverless function.

---

## 1. Create a Neon database (5 min)

1. Go to <https://console.neon.tech/signup> and sign up with GitHub or email
   (no card needed).
2. Click **Create project**:
   - Name: `fitness-tracker` (anything works)
   - Postgres version: latest is fine
   - Region: pick **Mumbai** or **Singapore** for lowest latency from India
3. Once created, the dashboard shows a **Connection string** like:
   ```
   postgres://atharv:abc123...@ep-xxxx-xxxx.ap-south-1.aws.neon.tech/neondb?sslmode=require
   ```
   **Copy this whole string.** Use the **pooled** connection (Neon shows it
   by default). This is your `DATABASE_URL`.

That's the entire database setup. Free tier: 0.5 GB storage, autoscale to
zero when idle. Personal use stays free.

---

## 2. (Optional) Migrate data.json into Neon

Skip this if you don't care about your local food logs / weights / combos.

1. Create `fitness-tracker/.env.local` and paste your connection string:
   ```
   DATABASE_URL=postgres://atharv:abc123...@ep-xxxx-xxxx.ap-south-1.aws.neon.tech/neondb?sslmode=require
   ```
2. Run:
   ```powershell
   npm run migrate:neon
   ```
   You'll see lines like `-> Atharv (default)` for each user. Re-running is
   safe (idempotent) — it just overwrites with the latest data.

The `.env.local` file is git-ignored. Don't commit it.

---

## 3. Push the project to GitHub (5 min)

Vercel deploys from a Git repo. If your project isn't on GitHub yet:

1. Go to <https://github.com/new> → create a new private repo (no README,
   no .gitignore — your repo already has one).
2. From `fitness-tracker/`:
   ```powershell
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/fitness-tracker.git
   git push -u origin main
   ```

Already on GitHub? Skip this step.

---

## 4. Deploy on Vercel (5 min)

1. Go to <https://vercel.com/signup> and sign in with GitHub (no card).
2. Click **Add New → Project** → select your `fitness-tracker` repo.
3. Vercel auto-detects Vite. Verify:
   - Framework Preset: **Vite**
   - Build Command: `npm run build` (auto)
   - Output Directory: `dist` (auto)
4. **Expand "Environment Variables"** and add:
   - Name: `DATABASE_URL`
   - Value: paste your Neon connection string from Step 1
   - Apply to: Production, Preview, Development (all three)
5. Click **Deploy**.

After ~1-2 minutes you'll get a URL like:
```
https://fitness-tracker-yourname.vercel.app
```

Open it on your phone. Add to home screen — it behaves like a native app.

---

## 5. Day-to-day workflow

After the first deploy, every `git push` to `main` automatically deploys.
That's it. No CLI commands needed.

If you want to deploy manually with Vercel CLI:
```powershell
npm install -g vercel
vercel              # preview deploy
vercel --prod       # promote to production
```

For local dev, keep using `npm run dev` (Vite + the local Express server
backed by `data.json`). That hasn't changed.

---

## How the local vs prod split works

| | Local dev (`npm run dev`) | Production (Vercel) |
|--|--|--|
| Frontend | Vite on `localhost:5173` | Static files on Vercel CDN |
| Backend | `server/index.cjs` (Express) on `localhost:3001` | `api/index.js` as serverless function |
| Storage | `server/data.json` | Neon Postgres |
| Frontend code | Same. Uses relative `/api/...` URLs. | Same. |

If you want to test the production stack locally, run `vercel dev` (after
installing `vercel` CLI). It serves `api/index.js` against your real Neon
DB.

---

## Cost / free tier

Both Vercel and Neon Hobby/Free plans are genuinely free, no card.

- **Vercel Hobby**: 100 GB bandwidth/month, 100K serverless invocations,
  6,000 build-minutes/month. Plenty for personal use.
- **Neon Free**: 0.5 GB storage, autoscale-to-zero compute (you're not
  charged when idle), 190 compute hours/month. The fitness tracker uses
  **<1%** of any of these.

---

## Troubleshooting

**"Cannot connect to database" on first request**
Make sure `DATABASE_URL` is set in Vercel project settings → Environment
Variables for the `Production` environment. Re-deploy after adding it.

**Schema not created**
The first API call automatically creates tables (`ensureSchema()` runs on
demand). If you're staring at an error before any successful request, run
`npm run migrate:neon` locally to create the schema and seed user.

**`/api/...` returns HTML instead of JSON**
The vercel.json rewrites should already prevent this, but if you see it,
hard-refresh the deployment in Vercel dashboard.

**Local dev still works the same**
Yes — `server/index.cjs` and `data.json` are untouched. You can keep
working locally exactly like before; the new files (`api/`, `lib/`, etc.)
only kick in on Vercel.
