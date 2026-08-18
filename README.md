# Matchly

A marketplace that matches sellers of *anything* — products or services, in
any category — to the clients who need them, and surfaces which SaaS tools
are most in demand (overall and by industry) as a byproduct of real activity
on the platform.

## How it works

- **Sellers** list products or services under any category (general goods
  and services, plus a dedicated set of SaaS/software categories).
- **Buyers** post what they need, tagged with a category, keywords, and
  optionally their industry.
- A lightweight **matching engine** (`src/lib/matching.ts`) scores every
  listing against every need — weighted on exact category match, tag
  overlap, and keyword overlap — and ranks the best matches on the
  **Matches** dashboard.
- Every SaaS-category need ever posted feeds the public **SaaS Demand
  Insights** page (`/insights`): which SaaS categories are requested most,
  and which category each industry wants most. This is derived entirely
  from real submissions — no external data or scraping involved.

## Stack

- Next.js 16 (App Router, Server Actions, Turbopack) + TypeScript
- Tailwind CSS v4
- Prisma ORM 6 + SQLite for local dev (swap to Postgres for production —
  see below)
- Auth: custom email/password with bcrypt password hashing and a signed
  JWT session cookie (no third-party auth service required)

## Getting started

```bash
npm install
cp .env.example .env        # then set a real JWT_SECRET
npm run db:push             # creates the local SQLite database from the schema
npm run db:seed             # optional: populates demo users/listings/needs
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

If you ran `db:seed`, you can log in as any of the demo accounts
(`alice@demo.matchly.app`, `bob@demo.matchly.app`, `carla@demo.matchly.app`,
`dan@demo.matchly.app`) with password `password123`.

### Other scripts

```bash
npm run lint        # ESLint
npm run build        # production build
npm run db:studio    # Prisma Studio, a GUI for the local database
```

## Moving to production

- **Database**: switch `provider = "sqlite"` to `provider = "postgresql"` in
  `prisma/schema.prisma` and point `DATABASE_URL` at a real Postgres
  instance — the schema is written to be compatible with both. Run
  `npx prisma db push` (or set up `prisma migrate` for versioned
  migrations) against the new database.
- **Secrets**: set a long random `JWT_SECRET` and never commit `.env`.
- **Categories**: `src/lib/categories.ts` is the single source of truth for
  both general product categories and the SaaS categories that power the
  insights dashboard — extend it as needed.

## Notes

- `npm audit` may flag `prisma`/`@prisma/client`; this repo intentionally
  pins them to `6.12.0`, the last release before a CLI-only dependency
  (`deepmerge-ts`) introduced a high-severity advisory. That advisory is in
  the Prisma CLI's config loader (a build-time tool), not in the
  `@prisma/client` runtime this app ships, so it does not affect the
  deployed application.
