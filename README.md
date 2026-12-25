# ERP-Model

A multi-company ERP monorepo. PostgreSQL is its sole database, accessed through Prisma. The first implementation milestone provides the application foundation, cookie-based authentication, authorization primitives, and a protected dashboard shell. Further ERP modules are intentionally staged rather than represented as nonfunctional demos.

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

5. To provision the four development tenants, set `SEED_COMPANIES_JSON` in the root `.env` to the four-entry JSON example in `.env.example`, supplying a unique password of at least 12 characters for each administrator, then run `npm run db:seed`. The seed refuses to run outside `NODE_ENV=development`, hashes passwords, creates company-scoped Super Admin roles and memberships, and requires a password change at first login. Re-running it syncs changed configured passwords, clears login lockouts, and revokes refresh sessions when a password changes.
6. Start both applications: `npm run dev`
7. Open <http://localhost:5173>. The API runs at <http://localhost:3000>; API docs are at <http://localhost:3000/api/docs>.

## Company login pages

The company picker is available at <http://localhost:5173/login>. Each example tenant has a stable local sign-in URL:

- [Reliance Retail](http://localhost:5173/login/reliance-retail) — `/login/reliance-retail`
- [ICICI Bank](http://localhost:5173/login/icici-bank) — `/login/icici-bank`
- [Blinkit](http://localhost:5173/login/blinkit) — `/login/blinkit`
- [Xpressbees](http://localhost:5173/login/xpressbees) — `/login/xpressbees`

These are example tenant labels with local brand artwork. The company registry and reusable login page live under `apps/web/src/data`, `apps/web/src/components`, and `apps/web/src/pages`. The shared brand stylesheet is scoped to its picker or active company root; tenant logo and palette values are loaded from the public branding API.

### Industry workspaces and tenant branding

Each `Company` stores an independent `domainType` (`BANKING`, `RETAIL`, `QUICK_COMMERCE_QC`, or `LOGISTICS`) and tenant branding (`logoUrl`, colors, `portalTitle`, and `tagline`). The public `GET /api/v1/tenants/:slug/branding` response contains only those non-sensitive fields plus the domain type. Authenticated `/auth/me` responses carry the same branding, and the default workspace resolver uses `domainType`, never a company slug. Quick Commerce QC tenants open the QC workspace; other domain types do not match its frontend or API domain guard.

The four example tenants share one canonical logo-asset map keyed by company slug. The seed and frontend use it as the fixed logo mapping for those tenants; other tenants continue to use their configured `logoUrl`, so logo defaults are not inferred from `domainType`.

The frontend registry at `apps/web/src/workspaces/registry.tsx` lazy-loads the Banking, Retail, Logistics, or shared QC workspace from the authenticated domain type. Every workspace receives the authenticated `companyId`, exact `domainType`, tenant branding with domain defaults, and any permissions present on the authenticated user; missing permission data is treated as an empty (read-only) set. A direct route to another domain shows a 403 view with a link back to the authenticated tenant's workspace. The three supplied Banking/Retail/Logistics panels retain their included local sample-data mode; corresponding operational API endpoints are not part of this integration.

The QC route uses the ERP shell, ERP cookie/JWT session, company membership verification, `PermissionsGuard`, and a database-backed domain guard. `GET /api/v1/qc/workspace` returns the authenticated tenant's branding and granted permissions. QC order, picker assignment, cash-session, and audit-log APIs use PostgreSQL and scope every query and mutation to that verified `companyId`; each mutation and its audit record commit in one transaction. See `docs/ARCHITECTURE.md` for the data model and route details. Reports and Service remain explicitly labeled as not connected to live data.

When adding a tenant, provision its `domainType` and branding values in the tenant configuration or seed input; do not infer workspace type from the slug. Adding another `QUICK_COMMERCE_QC` tenant reuses the same QC workspace and requires no duplicated panel.

The URL slug is only a requested tenant. `POST /api/v1/auth/login` resolves it against an active `Company.slug` and requires an explicit `UserRole.companyId` membership before setting the existing HTTP-only cookies. The signed access and refresh tokens carry the resolved company ID; refresh, `/auth/me`, permission checks, password change, and the dashboard re-check or use that server-verified context. A browser-provided slug or `X-Company-ID` header cannot grant access.

The schema migration derives a slug for existing company rows. The four example labels are provisioned as database tenants only when the development seed is explicitly configured and run. Each configured administrator email must be unique; no default credentials are included. Company-scoped roles and `UserRole.companyId` memberships are created for each tenant.

For production custom domains, map the trusted request hostname to a company on the server. This local path-based picker is a tenant selection hint, not production tenant resolution.

### Tenant-security boundary

Authentication, role evaluation, dashboard reads, and the QC workspace context use verified company membership and application-level tenant checks. PostgreSQL row-level security is not enabled. Each future tenant-owned table must require `companyId`; queries and mutations must derive the active company from the authenticated request, validate tenant-owned relationships, and have cross-tenant authorization tests. Platform-wide administration needs a distinct authorization path rather than a tenant employee session.

The API reads `.env` from the monorepo root. Do not commit `.env` or use development credentials in a deployed environment.
To enable password recovery, also configure `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, and `SMTP_FROM`. The reset endpoint is unavailable until SMTP is configured; it does not expose a reset token in the API response.

## Useful commands

- `npm run typecheck` — TypeScript checks for each workspace
- `npm test` — workspace tests
- `npm run build` — production builds
- `npm run db:migrate` — apply Prisma development migrations
- `npm run db:seed` — idempotently provision the four configured local development companies and administrators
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
