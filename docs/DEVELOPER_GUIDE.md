# Developer Guide — RentAnything Platform

## Project Structure

```
RentAnyThing/
├── .github/workflows/      # CI/CD pipelines
├── frontend/               # React + Vite SPA
├── backend/                # Next.js API
├── docs/                   # Documentation
├── docker-compose.yml      # Local PostgreSQL
└── SECURITY_AUDIT.md
```

---

## Architecture Overview

### Frontend

Single-page application built with React + Vite. All routing is client-side via React Router v7.

**State management:**
- **Server state** — React Query (`@tanstack/react-query`). All API calls go through custom hooks in `src/hooks/`.
- **Auth state** — `AuthContext` in `src/contexts/`. Persisted to `localStorage`.
- **UI state** — Local `useState` within components.

**Key conventions:**
- One hook file per domain: `useListings.ts`, `useRentals.ts`, `useReviews.ts`, `useAdmin.ts`, etc.
- Pages in `src/pages/`, reusable components in `src/components/`
- All API calls use `credentials: 'include'` for session cookies
- API base URL from `import.meta.env.VITE_API_URL`

### Backend

Next.js 16 App Router, API-only mode. All routes under `src/app/api/`.

**Request flow:**
```
Request → requireAuth() → requireAdmin() (if needed) → Zod validation → Prisma query → Response
```

**Key conventions:**
- Every route handler generates a `correlationId` for tracing
- Dynamic params use `{ params }: { params: Promise<{ id: string }> }` (Next.js 16)
- Always `await prisma.$disconnect()` in `finally` block
- Use `Logger.info/warn/error` from `@/lib/errorHandler`
- Throw `NotFoundError`, `AuthorizationError`, `ConflictError` from `@/lib/errors`
- Zod validation: use `.error.issues` not `.error.errors`

---

## Coding Conventions

### TypeScript

- Strict mode enabled in both frontend and backend
- Prefer `interface` over `type` for object shapes
- Export types from central files (`src/types/`)
- No `any` — use `unknown` and narrow with type guards

### Naming

| Thing | Convention | Example |
|-------|-----------|---------|
| Files | kebab-case | `review-validation.ts` |
| Components | PascalCase | `ReviewModal.tsx` |
| Hooks | camelCase with `use` prefix | `useListingReviews` |
| API routes | kebab-case directories | `/api/admin/audit-logs` |
| DB columns | snake_case (mapped by Prisma) | `daily_price` → `dailyPrice` |

### Git

Conventional Commits format: `type(scope): description`

```
feat(reviews): add helpfulness voting
fix(auth): prevent session fixation
docs(api): update review endpoints
test(rentals): add date overlap property tests
```

---

## Database

### Schema

15 tables. See `backend/prisma/schema.prisma` for the full schema.

Key relationships:
- `User` → `Listing` (one-to-many, owner)
- `Listing` → `Rental` (one-to-many)
- `Rental` → `Payment` (one-to-one)
- `Review` → `ReviewHelpful` (one-to-many, votes)

### Migrations

```bash
# Create a new migration
cd backend && npm run db:migrate

# Apply migrations in production
cd backend && npm run db:migrate:prod

# Reset (dev only — destroys all data)
cd backend && npm run db:reset
```

### Triggers

The database has two automatic triggers:
1. `update_updated_at_column` — updates `updated_at` on every row change
2. `update_listing_rating_on_review` — recalculates `averageRating` and `reviewCount` on the listing whenever a review is inserted, updated, or deleted

---

## Testing

### Framework

Vitest (backend). Tests are co-located with source files or in `__tests__` directories.

### Running tests

```bash
cd backend

# All tests (watch mode)
npm run test

# All tests (single run — for CI)
npm run test:run

# With coverage
npm run test:coverage

# Specific file
npx vitest run src/lib/__tests__/phase5.test.ts
```

### Test structure

```
backend/src/
├── lib/
│   ├── __tests__/
│   │   ├── reviewValidation.test.ts   # Unit: Zod schemas
│   │   ├── ratingAggregation.test.ts  # Unit: business logic (Property 13)
│   │   ├── phase5.test.ts             # Unit + integration: reviews
│   │   └── phase6.test.ts             # Unit + integration: admin
│   └── ratingAggregation.test.ts
└── app/api/reviews/__tests__/
    ├── route.test.ts                  # Integration: notification integration
    └── phase5-integration.test.ts    # Integration: review endpoints
```

### Property-Based Testing

13 correctness properties are defined in `design.md`. Key ones implemented:

- **Property 1** — Password validation (all requirements checked)
- **Property 6** — Rental cost = `(dailyPrice × days) + deposit`
- **Property 10** — Date overlap: `(newStart ≤ existingEnd) AND (newEnd ≥ existingStart)`
- **Property 13** — Average rating = `ROUND(SUM(ratings) / COUNT, 1)`

---

## Adding a New API Endpoint

1. Create the directory: `backend/src/app/api/<resource>/route.ts`
2. Follow the standard pattern:

```typescript
import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { requireAuth } from '@/middleware/auth';
import { Logger } from '@/lib/errorHandler';

const prisma = new PrismaClient();

export async function GET(request: NextRequest) {
  const correlationId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

  try {
    const authError = requireAuth(request);
    if (authError) return authError;

    // ... business logic ...

    Logger.info('Resource fetched', { correlationId });
    return NextResponse.json({ success: true, data: result }, { status: 200 });
  } catch (error) {
    Logger.error('Failed to fetch resource', error, { correlationId });
    return NextResponse.json(
      { success: false, error: { code: 'INTERNAL_ERROR', message: 'Failed', correlationId } },
      { status: 500 }
    );
  } finally {
    await prisma.$disconnect();
  }
}
```

3. Add a corresponding hook in `frontend/src/hooks/`
4. Write tests in `__tests__/`

---

## Adding a New Frontend Page

1. Create `frontend/src/pages/MyPage.tsx`
2. Wrap with `DashboardLayout` (authenticated pages) or use plain layout
3. Add route in `frontend/src/lib/router.tsx`
4. Wrap with `<ProtectedRoute>` if auth required

---

## Deployment Process

See `README.md` → Deployment section.

### Environment variables

All secrets are stored in GitHub repository secrets and injected at build time. Never commit `.env` files.

### Rollback

```bash
# Vercel — roll back to previous deployment
vercel rollback

# Database — migrations are forward-only
# To roll back a migration, create a new migration that reverses the change
```

---

## Monitoring

- **Error tracking:** Sentry (set `SENTRY_DSN` env var)
- **Uptime:** Configure UptimeRobot to ping `GET /api/health` every 5 minutes
- **Logs:** Structured logs via `Logger` class in `backend/src/lib/errorHandler.ts`
- **Admin health:** `GET /api/admin/system-health` — DB status, uptime, counts

---

## Common Issues

### "PrismaClientInitializationError"
The database is not running. Start it with `docker-compose up -d`.

### "Cannot find module '@/lib/...'"
Run `npx prisma generate` in the backend directory.

### Frontend shows blank page after build
Check `VITE_API_URL` is set correctly in `.env`.

### Session not persisting
Ensure `credentials: 'include'` is set on all fetch calls and `FRONTEND_URL` matches the actual frontend origin in the backend `.env`.
