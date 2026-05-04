# Deployment Guide — RentAnything Platform

## Overview

The platform deploys to:
- **Frontend** → Vercel (static SPA)
- **Backend** → Vercel (Next.js serverless functions)
- **Database** → Railway PostgreSQL (or Supabase / Neon)

CI/CD is handled by GitHub Actions (`.github/workflows/`).

---

## First-Time Production Setup

### 1. Database (Railway)

1. Create a Railway account at [railway.app](https://railway.app)
2. New Project → Add PostgreSQL
3. Copy the `DATABASE_URL` from the connection tab
4. Run migrations:
   ```bash
   cd backend
   DATABASE_URL=<your-url> npx prisma migrate deploy
   ```

### 2. Backend (Vercel)

1. Install Vercel CLI: `npm i -g vercel`
2. From the `backend/` directory:
   ```bash
   vercel
   ```
3. Follow the prompts to link to your Vercel account
4. Set environment variables in Vercel dashboard → Settings → Environment Variables:

   | Variable | Value |
   |----------|-------|
   | `DATABASE_URL` | Railway PostgreSQL URL |
   | `SESSION_SECRET` | Strong random string (64+ chars) |
   | `FRONTEND_URL` | Your frontend Vercel URL |
   | `NODE_ENV` | `production` |
   | `SENTRY_DSN` | (optional) Sentry DSN |

5. Deploy to production:
   ```bash
   vercel --prod
   ```

### 3. Frontend (Vercel)

1. From the `frontend/` directory:
   ```bash
   vercel
   ```
2. Set environment variables:

   | Variable | Value |
   |----------|-------|
   | `VITE_API_URL` | Your backend Vercel URL + `/api` |
   | `VITE_APP_NAME` | `RentAnything` |
   | `VITE_SENTRY_DSN` | (optional) Sentry DSN |

3. Deploy:
   ```bash
   vercel --prod
   ```

### 4. GitHub Actions Secrets

Add these secrets to your GitHub repository (Settings → Secrets → Actions):

```
VERCEL_TOKEN
VERCEL_ORG_ID
VERCEL_FRONTEND_PROJECT_ID
VERCEL_BACKEND_PROJECT_ID
DATABASE_URL
VITE_API_URL
VITE_SENTRY_DSN
```

After this, every push to `main` triggers an automatic deployment.

---

## Deployment Workflow

```
Developer pushes to feature branch
    ↓
GitHub Actions CI runs (lint + test + build)
    ↓
PR merged to dev
    ↓
GitHub Actions deploys to staging (Vercel preview)
    ↓
PR merged to main
    ↓
GitHub Actions runs migrations + deploys to production
```

---

## Manual Deployment

```bash
# Backend
cd backend
vercel --prod

# Frontend
cd frontend
vercel --prod

# Run migrations only
cd backend
DATABASE_URL=<prod-url> npx prisma migrate deploy
```

---

## Rollback Procedure

### Vercel rollback

```bash
# List recent deployments
vercel ls

# Roll back to a specific deployment
vercel rollback <deployment-url>
```

Or use the Vercel dashboard → Deployments → click any previous deployment → Promote to Production.

### Database rollback

Prisma migrations are forward-only. To "roll back":
1. Create a new migration that reverses the change
2. Deploy the new migration

For emergency data recovery, restore from the daily backup (see Operations Runbook).

---

## Environment Variables Reference

### Backend

| Variable | Required | Description |
|----------|----------|-------------|
| `DATABASE_URL` | ✅ | PostgreSQL connection string |
| `SESSION_SECRET` | ✅ | Secret for signing session cookies |
| `FRONTEND_URL` | ✅ | Allowed CORS origin |
| `NODE_ENV` | ✅ | `production` \| `development` \| `test` |
| `SESSION_COOKIE_NAME` | — | Default: `rentanything.sid` |
| `SESSION_MAX_AGE` | — | Default: `86400000` (24h) |
| `STORAGE_TYPE` | — | `local` \| `cloudinary` |
| `CLOUDINARY_CLOUD_NAME` | prod | Cloudinary cloud name |
| `CLOUDINARY_API_KEY` | prod | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | prod | Cloudinary API secret |
| `SENTRY_DSN` | — | Sentry error tracking DSN |

### Frontend

| Variable | Required | Description |
|----------|----------|-------------|
| `VITE_API_URL` | ✅ | Backend API base URL |
| `VITE_APP_NAME` | — | Default: `RentAnything` |
| `VITE_SENTRY_DSN` | — | Sentry error tracking DSN |

---

## Health Check

The backend exposes `GET /api/health` for uptime monitoring.

Configure UptimeRobot (free tier):
1. Create account at [uptimerobot.com](https://uptimerobot.com)
2. Add monitor → HTTP(s)
3. URL: `https://your-backend.vercel.app/api/health`
4. Interval: 5 minutes
5. Alert contacts: your email
