# VoyageVault — Travel Planner & Expense Management

A production-ready, resume-worthy full-stack application demonstrating **DBMS concepts** (joins, subqueries, triggers, normalization, indexing) alongside modern **Next.js**, **PostgreSQL**, **Prisma**, and **NextAuth**.

![Stack](https://img.shields.io/badge/Next.js-14-black) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-blue) ![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748)

## Features

- **Authentication** — signup/login, JWT sessions, protected routes
- **Travel planner** — trips, destinations, activities, itinerary timeline, hotels & transport schema
- **Expense management** — categories, budgets, auto totals via PostgreSQL triggers
- **Dashboard analytics** — charts, SQL join/subquery-powered stats
- **AI assistant** (lightweight) — itinerary, destinations, budget estimates (OpenAI optional)
- **Premium UI** — glassmorphism, gradients, Framer Motion, dark mode

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | Next.js 14 App Router, JavaScript, Tailwind CSS, Framer Motion, shadcn-style UI |
| Backend | Next.js API routes, Zod validation |
| Database | PostgreSQL, Prisma ORM |
| Auth | NextAuth.js (Credentials) |
| Deploy | Vercel |

## Project structure

```
travel-planner/
├── prisma/
│   ├── schema.prisma          # Normalized models + indexes
│   ├── seed.js                # Demo data
│   └── sql/
│       ├── triggers.sql       # PostgreSQL triggers
│       └── queries-examples.sql
├── src/
│   ├── app/
│   │   ├── api/               # REST endpoints
│   │   ├── (auth)/            # login, register
│   │   └── (dashboard)/       # dashboard, trips, expenses, itinerary, ai
│   ├── components/            # UI + layout + charts
│   └── lib/
│       ├── queries.js         # Raw SQL (joins & subqueries)
│       ├── prisma.js
│       └── auth-options.js
├── docs/DATABASE.md           # DBMS documentation
└── scripts/apply-triggers.js
```

## Quick start

### 1. Clone and install

```bash
cd travel-planner
npm install
```

### 2. Environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
DATABASE_URL="postgresql://..."
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"
```

### 3. Database

```bash
npx prisma migrate dev --name init
npm run db:triggers
npm run db:seed
```

### 4. Run

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Demo login** (after seed):

- Email: `demo@voyagevault.app`
- Password: `password123`

## DBMS highlights

| Concept | Location |
|---------|----------|
| Normalization (3NF) | `prisma/schema.prisma`, `docs/DATABASE.md` |
| INNER / LEFT JOIN | `src/lib/queries.js`, `prisma/sql/queries-examples.sql` |
| Subqueries | `src/lib/queries.js` → analytics API |
| Triggers | `prisma/sql/triggers.sql` |
| Indexes | `@@index` in Prisma schema |
| CRUD | `src/app/api/*` |

### Apply triggers

Triggers auto-update `trips.total_expense` and `trips.remaining_budget`:

```bash
npm run db:triggers
```

Or call `POST /api/setup/triggers` with header `x-setup-secret: <SETUP_SECRET>`.

## API overview

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register |
| GET/POST | `/api/trips` | List/create trips (`?join=true` for SQL join) |
| GET/PATCH/DELETE | `/api/trips/[id]` | Trip detail |
| GET/POST | `/api/expenses` | Expenses (paginated, filterable) |
| GET | `/api/analytics?type=overview` | Dashboard SQL analytics |
| POST | `/api/ai` | AI suggestions (`action`: itinerary, destinations, budget) |

## Deploy to Vercel

1. Push to GitHub.
2. Import project in [Vercel](https://vercel.com).
3. Add environment variables:
   - `DATABASE_URL` — use [Neon](https://neon.tech) or [Supabase](https://supabase.com) Postgres
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` — `https://your-app.vercel.app`
   - Optional: `OPENAI_API_KEY`
4. Build command (default via `vercel.json`): `prisma generate && next build`
5. After first deploy, run migrations against production DB:

   ```bash
   npx prisma migrate deploy
   npm run db:triggers
   ```

## Optional AI

Set `OPENAI_API_KEY` for live LLM responses. Without it, the app uses intelligent fallback suggestions.

## License

MIT — built for portfolios and academic DBMS demonstrations.
