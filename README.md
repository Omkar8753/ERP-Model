# ERP System

A multi-company ERP monorepo. The first implementation milestone provides the application foundation, PostgreSQL/Prisma setup, cookie-based authentication, authorization primitives, and a protected dashboard shell. Further ERP modules are intentionally staged rather than represented as nonfunctional demos.

See the [implementation plan](./docs/implementation-plan.md) for phase gates and scope.

## Requirements

- Node.js 20.19 or newer and npm
- Docker Desktop (or Docker Engine) for local PostgreSQL

## Local setup

1. Copy `.env.example` to `.env` and replace the placeholder values. Use a unique random `JWT_ACCESS_SECRET` of at least 32 characters.
2. Start the database: `docker compose up -d postgres`
3. Install dependencies: `npm install`
4. Generate the Prisma client and apply migrations:

   ```powershell
   npm run db:generate
   npm run db:migrate
   ```

5. To create a development-only first administrator, set `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`, and optionally `SEED_COMPANY_NAME` in `.env`, then run `npm run db:seed`. The seed refuses to run outside `NODE_ENV=development`, does not contain a baked-in password, and requires a password change at first login.
6. Start both applications: `npm run dev`
7. Open <http://localhost:5173>. The API runs at <http://localhost:3000>; API docs are at <http://localhost:3000/api/docs>.

The API reads `.env` from the monorepo root. Do not commit `.env` or use development credentials in a deployed environment.
To enable password recovery, also configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`. The reset endpoint is unavailable until SMTP is configured; it does not expose a reset token in the API response.

## Useful commands

- `npm run typecheck` — TypeScript checks for each workspace
- `npm test` — workspace tests
- `npm run build` — production builds
- `npm run db:migrate` — apply Prisma development migrations
- `npm run db:seed` — create the local development administrator and initial company
- `npx playwright install chromium` — install the browser needed by the web end-to-end test (first run only)

## Implementation checklist

- [x] Inspect workspace and create monorepo foundation
- [x] Phase 1: API, Prisma schema/initial migration, auth/RBAC, and development seed
- [x] Phase 1: web login, protected dashboard shell, and API connection
- [x] Phase 1: type checks, API tests, browser test, schema validation, and production builds
- [x] Apply initial migration and verify PostgreSQL schema is up to date (development seed was not rerun during the audit)
- [ ] Phase 2: company setup, branch setup, user/role management, departments, and master data
- [ ] Phase 3: inventory, warehouse, purchase, and sales
- [ ] Phase 4: finance, accounting, invoices, payments, and reports
- [ ] Phase 5: HR, attendance, leave, and payroll
- [ ] Phase 6: remaining ERP modules and integrations
- [ ] Phase 7: comprehensive testing, security review, performance, and deployment

## Security and scope

Authentication uses HTTP-only cookies. Configure HTTPS and `COOKIE_SECURE=true` in production and restrict `WEB_ORIGIN` to the trusted frontend origin. The development seed is not a public default account. This initial milestone is not a complete ERP release; financial, inventory, HR, and other domain workflows are added in later phases.
