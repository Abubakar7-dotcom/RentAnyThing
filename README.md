# RentAnything — Peer-to-Peer Rental Platform

A production-level web application for peer-to-peer item rentals. Users can list items they own for rent, browse and book items from other users, manage the full rental lifecycle, and leave reviews.

## Features

- **User Authentication** — Signup, login, session management (HTTP-only cookies, 24h expiry)
- **Role-Based Access Control** — Guest, User, Admin roles
- **Listing Management** — Create, edit, delete listings with up to 5 images
- **Browse & Search** — Full-text search, category filters, price range, sorting
- **Availability Calendar** — Real-time date conflict prevention
- **Rental Lifecycle** — Request → Approve/Reject → Active → Complete
- **Simulated Payments** — Rental cost + deposit management
- **Reviews & Ratings** — Star ratings, comments, helpfulness voting, owner responses
- **Notifications** — In-app notifications for all rental events
- **Q&A** — Questions and answers on listings
- **Wishlist & Recently Viewed** — Save and track listings
- **Admin Dashboard** — User management, listing moderation, rental oversight, audit logs, system health
- **Audit Logging** — Full activity trail for all user and admin actions

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19 + Vite 8 + TypeScript 6 |
| Styling | Tailwind CSS 4 |
| Routing | React Router v7 |
| State | Context API + React Query v5 |
| Backend | Next.js 16 (API Routes) |
| Database | PostgreSQL 15 + Prisma 7 |
| Auth | bcryptjs + express-session |
| Validation | Zod 4 |
| Testing | Vitest |
| CI/CD | GitHub Actions |
| Deployment | Vercel (frontend + backend) |

## Prerequisites

- **Node.js** v20 or later
- **npm** v10 or later
- **Docker Desktop** (for local PostgreSQL) — or a local PostgreSQL 15 installation
- **Git**

## Local Development Setup

### 1. Clone the repository

```bash
git clone https://github.com/Abubakar7-dotcom/RentAnyThing.git
cd RentAnyThing
```

### 2. Start the database

```bash
# Using Docker (recommended)
docker-compose up -d

# Verify it's running
docker ps
```

### 3. Install dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd ../frontend && npm install
```

### 4. Configure environment variables

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env — the defaults work with the Docker setup

# Frontend
cd ../frontend
cp .env.example .env
# Edit .env — VITE_API_URL=http://localhost:3000/api
```

### 5. Set up the database

```bash
cd backend

# Generate Prisma Client
npm run db:generate

# Run migrations (creates all 15 tables)
npm run db:migrate

# Seed with sample data
npm run db:seed
```

### 6. Start development servers

```bash
# Terminal 1 — Backend (http://localhost:3000)
cd backend && npm run dev

# Terminal 2 — Frontend (http://localhost:5173)
cd frontend && npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

**Default seed accounts:**

| Email | Password | Role |
|-------|----------|------|
| `admin@rentanything.com` | `Admin123!` | Admin |
| `user@rentanything.com` | `User123!` | User |

## Project Structure

```
RentAnyThing/
├── .github/
│   └── workflows/
│       ├── ci.yml          # Lint + test + build on every push
│       └── deploy.yml      # Deploy to Vercel on main/dev push
│
├── frontend/               # React + Vite SPA
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components (one per route)
│   │   ├── hooks/          # Custom React Query hooks
│   │   ├── types/          # TypeScript interfaces
│   │   ├── lib/            # Utilities (utils, sentry, router)
│   │   └── contexts/       # React Context providers
│   ├── vercel.json         # Vercel deployment config
│   └── vite.config.ts      # Vite + chunk splitting config
│
├── backend/                # Next.js API
│   ├── src/
│   │   ├── app/api/        # API route handlers
│   │   │   ├── auth/       # Login, signup, logout, session
│   │   │   ├── listings/   # Listing CRUD + availability
│   │   │   ├── rentals/    # Rental lifecycle
│   │   │   ├── reviews/    # Reviews + helpfulness + responses
│   │   │   ├── notifications/
│   │   │   ├── questions/
│   │   │   ├── payments/
│   │   │   ├── wishlist/
│   │   │   ├── upload/
│   │   │   └── admin/      # Admin-only endpoints
│   │   ├── lib/            # Shared services
│   │   │   ├── auditLog.ts
│   │   │   ├── notificationService.ts
│   │   │   ├── ratingAggregation.ts
│   │   │   ├── reviewValidation.ts
│   │   │   ├── sentry.ts
│   │   │   └── session.ts
│   │   └── middleware/     # Auth, request logging
│   ├── prisma/
│   │   ├── schema.prisma   # 15-table database schema
│   │   ├── migrations/     # SQL migration history
│   │   └── seed.ts         # Development seed data
│   ├── next.config.ts      # Security headers, compression
│   └── vercel.json         # Vercel deployment config
│
├── docker-compose.yml      # Local PostgreSQL
├── SECURITY_AUDIT.md       # Security audit report
└── README.md               # This file
```

## Database Schema

15 tables covering the full platform:

```
users               listings            listing_images
rentals             payments            deposit_transactions
reviews             review_helpful      questions
notifications       wishlist            recently_viewed
audit_logs
```

Full schema: `backend/prisma/schema.prisma`

## Available Scripts

### Backend

```bash
npm run dev              # Start dev server (port 3000)
npm run build            # Production build
npm run test             # Run tests in watch mode
npm run test:run         # Run tests once (CI)
npm run test:coverage    # Run tests with coverage report
npm run db:generate      # Regenerate Prisma Client
npm run db:migrate       # Run pending migrations (dev)
npm run db:migrate:prod  # Run migrations (production)
npm run db:seed          # Seed development data
npm run db:studio        # Open Prisma Studio (DB GUI)
npm run db:reset         # Reset database (dev only)
npm run lint             # Run ESLint
```

### Frontend

```bash
npm run dev              # Start dev server (port 5173)
npm run build            # Production build
npm run preview          # Preview production build locally
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix lint issues
npm run format           # Format with Prettier
```

## Testing

```bash
# Run all backend tests
cd backend && npm run test:run

# Run with coverage
cd backend && npm run test:coverage

# Run specific test file
cd backend && npx vitest run src/lib/__tests__/phase5.test.ts
```

Test files are co-located with source files or in `__tests__` directories.

## Deployment

### Prerequisites

1. Create accounts on [Vercel](https://vercel.com) and [Railway](https://railway.app) (or Supabase for DB)
2. Set up GitHub repository secrets (see below)

### GitHub Secrets Required

| Secret | Description |
|--------|-------------|
| `VERCEL_TOKEN` | Vercel API token |
| `VERCEL_ORG_ID` | Vercel organization ID |
| `VERCEL_FRONTEND_PROJECT_ID` | Vercel project ID for frontend |
| `VERCEL_BACKEND_PROJECT_ID` | Vercel project ID for backend |
| `DATABASE_URL` | Production PostgreSQL connection string |
| `VITE_API_URL` | Production backend URL |
| `VITE_SENTRY_DSN` | Sentry DSN (optional) |

### Deploy manually

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy frontend
cd frontend && vercel --prod

# Deploy backend
cd backend && vercel --prod
```

### Database migrations in production

```bash
cd backend
DATABASE_URL=<production-url> npx prisma migrate deploy
```

## Environment Variables

See `backend/.env.example` and `frontend/.env.example` for all available variables with descriptions.

## API Documentation

See `backend/src/app/api/admin/ADMIN_API.md` for the admin API reference.

Full API reference: `docs/API.md` (generated below).

## Security

- Passwords hashed with bcrypt (cost factor 12)
- Sessions stored in HTTP-only cookies (24h expiry)
- All inputs validated with Zod schemas
- SQL injection prevented by Prisma ORM (parameterized queries)
- XSS prevented by React's default output escaping
- Security headers on all responses (X-Frame-Options, X-Content-Type-Options, etc.)
- Rate limiting: 100 req/min general, 5 req/min on auth endpoints
- Full audit trail for all sensitive actions

See `SECURITY_AUDIT.md` for the complete security audit report.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit using Conventional Commits: `git commit -m "feat(scope): description"`
4. Push and open a Pull Request against `dev`
5. Ensure all CI checks pass before requesting review

### Commit Types

| Type | When to use |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `refactor` | Code restructuring |
| `test` | Adding/updating tests |
| `chore` | Maintenance, dependencies |

## License

Private — developed as a Web Programming course project.
