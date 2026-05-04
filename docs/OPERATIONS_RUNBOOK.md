# Operations Runbook — RentAnything Platform

## Common Issues and Solutions

### API returns 500 errors

1. Check Sentry for the error details and stack trace
2. Check Vercel function logs: Vercel dashboard → Functions → View logs
3. Verify `DATABASE_URL` is set and the database is reachable
4. Check `GET /api/admin/system-health` for DB status

### Database connection failures

1. Check Railway dashboard — verify the PostgreSQL service is running
2. Verify `DATABASE_URL` in Vercel environment variables
3. Check connection pool limits (Railway free tier: 25 connections)
4. Restart the Railway service if needed

### Frontend shows blank page

1. Check browser console for errors
2. Verify `VITE_API_URL` points to the correct backend URL
3. Check CORS — `FRONTEND_URL` in backend env must match the frontend origin exactly
4. Check Vercel deployment logs for build errors

### Session not persisting (users logged out immediately)

1. Verify `SESSION_SECRET` is set in backend env
2. Verify `FRONTEND_URL` matches the actual frontend origin (no trailing slash)
3. Check that cookies are not blocked by browser settings

### Prisma migration fails in production

1. Check the migration SQL for syntax errors
2. Verify `DATABASE_URL` has the correct credentials
3. Check if the migration conflicts with existing data
4. Run `npx prisma migrate status` to see pending migrations

---

## Emergency Procedures

### Take the site offline

1. In Vercel dashboard → Settings → Domains → remove the domain
2. Or set a maintenance page by deploying a static HTML file

### Restore from database backup

Railway provides automated daily backups:
1. Railway dashboard → PostgreSQL service → Backups
2. Select the backup to restore
3. Click Restore
4. Re-run any migrations that occurred after the backup

### Rotate session secret

1. Generate a new secret: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`
2. Update `SESSION_SECRET` in Vercel environment variables
3. Redeploy the backend
4. **Note:** All existing sessions will be invalidated — users will need to log in again

### Revoke admin access

1. Log in as another admin
2. Go to Admin Dashboard → Users
3. Find the user and change their role to USER

---

## Backup and Restore

### Database backups

Railway automatically backs up the database daily. Retention: 7 days (free tier).

For additional backups:
```bash
# Manual backup
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql

# Restore
psql $DATABASE_URL < backup-20260504.sql
```

### File uploads

If using local storage (development), back up the `backend/uploads/` directory.

If using Cloudinary (production), files are stored in Cloudinary's cloud — no additional backup needed.

---

## Scaling

### Database

If connection pool limits are hit:
1. Upgrade Railway PostgreSQL plan
2. Or add PgBouncer for connection pooling

### Backend

Vercel serverless functions scale automatically. No action needed.

### Frontend

Vercel CDN serves the static frontend globally. No action needed.

---

## Monitoring Checklist

Run weekly:
- [ ] Check Sentry for new errors
- [ ] Review UptimeRobot uptime report
- [ ] Check `GET /api/admin/system-health` metrics
- [ ] Review audit logs for suspicious activity
- [ ] Run `npm audit` in backend and frontend

Run monthly:
- [ ] Review and rotate `SESSION_SECRET`
- [ ] Check for dependency updates (`npm outdated`)
- [ ] Review database size and query performance
- [ ] Test backup restore procedure
