# Database Setup Guide

## Option 1: Docker (Recommended for Development)

### Prerequisites
- Install Docker Desktop: https://www.docker.com/products/docker-desktop

### Setup Steps

1. **Create docker-compose.yml** (already created in project root)

2. **Start PostgreSQL container:**
   ```bash
   docker-compose up -d
   ```

3. **Verify database is running:**
   ```bash
   docker ps
   ```

4. **Connect to database:**
   ```bash
   docker exec -it rentanything-db psql -U postgres -d rentanything_dev
   ```

5. **Stop database:**
   ```bash
   docker-compose down
   ```

## Option 2: Local PostgreSQL Installation

### Windows Installation

1. **Download PostgreSQL:**
   - Visit: https://www.postgresql.org/download/windows/
   - Download PostgreSQL 15 or later
   - Run the installer

2. **During Installation:**
   - Set password for postgres user (remember this!)
   - Port: 5432 (default)
   - Locale: Default

3. **Create Development Database:**
   ```bash
   # Open Command Prompt or PowerShell
   psql -U postgres
   
   # In psql prompt:
   CREATE DATABASE rentanything_dev;
   CREATE DATABASE rentanything_test;
   \q
   ```

4. **Update .env file:**
   ```
   DATABASE_URL=postgresql://postgres:your_password@localhost:5432/rentanything_dev
   ```

## Option 3: Cloud Database (Production)

### Railway
1. Visit: https://railway.app
2. Create new project
3. Add PostgreSQL service
4. Copy connection string to .env

### Supabase
1. Visit: https://supabase.com
2. Create new project
3. Get connection string from Settings > Database
4. Copy to .env

## Verify Connection

After setup, verify connection:

```bash
cd backend
npm run db:test
```

## Next Steps

After database is running:
1. Run Prisma migrations: `npm run db:migrate`
2. Seed database: `npm run db:seed`
3. Start development server: `npm run dev`
