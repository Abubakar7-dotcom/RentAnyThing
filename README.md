# RentAnything - Peer-to-Peer Rental Platform

A production-level web application for peer-to-peer item rentals, built with React, Next.js, PostgreSQL, and Prisma.

## 🚀 Project Status

**Phase 1 Progress: 10/60 tasks completed (16.7%)**

### ✅ Completed
- Frontend project setup (React + Vite + TypeScript)
- Backend project setup (Next.js + TypeScript)
- Tailwind CSS with custom design system
- Development tools (ESLint, Prettier, Husky)
- PostgreSQL setup (Docker Compose)
- Prisma ORM configuration
- Complete database schema (15 tables)

### 🔄 In Progress
- Database triggers and functions
- Seed data scripts
- Authentication system
- State management setup

## 📋 Prerequisites

- **Node.js**: v18 or later
- **npm**: v9 or later
- **Docker Desktop**: For PostgreSQL (or local PostgreSQL installation)
- **Git**: For version control

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + Vite 8
- **Language**: TypeScript 6
- **Styling**: Tailwind CSS 4
- **Routing**: React Router v7
- **State Management**: Context API + React Query (to be added)
- **Icons**: Lucide React

### Backend
- **Framework**: Next.js 16 (API Routes)
- **Language**: TypeScript 5
- **Database**: PostgreSQL 15
- **ORM**: Prisma 7
- **Authentication**: bcryptjs + express-session
- **Validation**: Zod 4

## 📁 Project Structure

```
rent-anything/
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── utils/           # Utility functions
│   │   ├── types/           # TypeScript type definitions
│   │   ├── contexts/        # React Context providers
│   │   └── theme.css        # Tailwind + custom styles
│   ├── .env.example         # Environment variables template
│   └── package.json
│
├── backend/                  # Next.js backend
│   ├── src/
│   │   ├── app/api/         # API routes
│   │   │   ├── auth/        # Authentication endpoints
│   │   │   ├── listings/    # Listing endpoints
│   │   │   ├── rentals/     # Rental endpoints
│   │   │   ├── users/       # User endpoints
│   │   │   └── admin/       # Admin endpoints
│   │   ├── lib/             # Shared libraries
│   │   ├── middleware/      # API middleware
│   │   └── types/           # TypeScript types
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── .env.example         # Environment variables template
│   └── package.json
│
├── .kiro/specs/             # Project specifications
│   └── rent-anything-platform/
│       ├── requirements.md  # 31 requirements, 390+ criteria
│       ├── design.md        # Architecture & design
│       ├── tasks.md         # 150+ implementation tasks
│       └── ui-reference.md  # UI design system
│
├── docker-compose.yml       # PostgreSQL container
├── DATABASE_SETUP.md        # Database setup guide
└── README.md                # This file
```

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd rent-anything
```

### 2. Install Dependencies

```bash
# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

### 3. Set Up Database

**Option A: Using Docker (Recommended)**

```bash
# Start PostgreSQL container
docker-compose up -d

# Verify it's running
docker ps
```

**Option B: Local PostgreSQL**

See [DATABASE_SETUP.md](./DATABASE_SETUP.md) for detailed instructions.

### 4. Configure Environment Variables

```bash
# Backend
cd backend
cp .env.example .env
# Edit .env with your database credentials

# Frontend
cd ../frontend
cp .env.example .env
# Edit .env with your API URL
```

### 5. Run Database Migrations

```bash
cd backend

# Generate Prisma Client
npm run db:generate

# Run migrations (creates all tables)
npm run db:migrate

# (Optional) Seed database with sample data
npm run db:seed
```

### 6. Start Development Servers

```bash
# Terminal 1: Start backend
cd backend
npm run dev
# Backend runs on http://localhost:3000

# Terminal 2: Start frontend
cd frontend
npm run dev
# Frontend runs on http://localhost:5173
```

### 7. Open in Browser

Navigate to [http://localhost:5173](http://localhost:5173)

## 📊 Database Schema

The platform uses 15 PostgreSQL tables:

- **users**: User accounts and authentication
- **listings**: Rental item listings
- **listing_images**: Listing photos
- **rentals**: Rental bookings
- **payments**: Payment transactions
- **deposit_transactions**: Deposit management
- **reviews**: User reviews and ratings
- **questions**: Q&A for listings
- **notifications**: In-app notifications
- **wishlist**: Saved listings
- **recently_viewed**: Viewing history
- **audit_logs**: Activity tracking

View complete schema: `backend/prisma/schema.prisma`

## 🧪 Testing

```bash
# Run frontend tests
cd frontend
npm test

# Run backend tests
cd backend
npm test

# Run E2E tests
npm run test:e2e
```

## 📝 Available Scripts

### Frontend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run lint` - Run ESLint
- `npm run format` - Format code with Prettier

### Backend

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run db:generate` - Generate Prisma Client
- `npm run db:migrate` - Run database migrations
- `npm run db:seed` - Seed database
- `npm run db:studio` - Open Prisma Studio

## 🎨 Design System

The platform uses a custom design system with:

- **Colors**: Primary (Sky), Secondary (Purple), Accent (Red)
- **Typography**: Inter font family
- **Spacing**: Consistent 4px grid system
- **Components**: Buttons, Cards, Inputs, Badges
- **Responsive**: Mobile-first design (320px, 768px, 1024px+)

See `frontend/src/theme.css` for complete design tokens.

## 📚 Documentation

- **Requirements**: `.kiro/specs/rent-anything-platform/requirements.md`
- **Design**: `.kiro/specs/rent-anything-platform/design.md`
- **Tasks**: `.kiro/specs/rent-anything-platform/tasks.md`
- **UI Reference**: `.kiro/specs/rent-anything-platform/ui-reference.md`
- **Database Setup**: `DATABASE_SETUP.md`

## 🔐 Security

- Password hashing with bcrypt (cost factor 12)
- Session-based authentication (HTTP-only cookies)
- CSRF protection
- Input validation with Zod
- SQL injection prevention (Prisma ORM)
- XSS protection

## 🚢 Deployment

Deployment guides coming soon for:
- Frontend: Vercel
- Backend: Railway or Vercel
- Database: Railway PostgreSQL

## 📄 License

This project is private and proprietary.

## 👥 Team

Developed as part of Web Programming course project.

---

**Next Steps:**
1. Complete authentication system implementation
2. Build core UI components (Navbar, Footer, Sidebar)
3. Implement listing management features
4. Add rental booking functionality
5. Integrate payment simulation
6. Deploy to production

For detailed implementation tasks, see `.kiro/specs/rent-anything-platform/tasks.md`
