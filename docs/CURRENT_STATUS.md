# Current project status

Last verified: 2026-12-07.

## What exists

- npm workspaces for the NestJS API, React/Vite web app, shared types, and shared utilities.
- PostgreSQL 16 via Docker Compose and a Prisma schema/migration for companies, branches, departments, users, roles, permissions, sessions, password resets, and audit records.
- Cookie-based authentication with bcrypt password hashing, failed-login lockout, refresh-token rotation, password reset, and forced first-login password changes.
- A protected dashboard showing database-backed company, branch, and role-assignment counts.
- Development tests for authentication/permissions and browser flows for login and password recovery.

## Verified checks

- PostgreSQL container reported healthy.
- Prisma reported one migration applied and the database schema up to date.
- API and web TypeScript checks passed.
- API unit tests passed (2 suites, 8 tests before Phase 1 hardening).
- Web browser tests passed (3 tests before Phase 1 hardening).
- API and web builds passed.
- Running API returned 401 for unauthenticated protected routes and 200 for Swagger docs.
- Running web server returned 200 for the login route.

The browser tests mock API responses. They do not prove that login, refresh, SMTP, or dashboard operations work end-to-end against the live database.

## Known scope and gaps

- No company/branch CRUD endpoints or management screens.
- No complete tenant-context enforcement or PostgreSQL row-level security.
- Permission guard exists but is not yet applied to business-management routes.
- No users/roles administration UI or API.
- No inventory, purchasing, sales, accounting, tax, HR, payroll, or reporting workflows.
- SMTP is not configured in the local environment, so password-reset email delivery is unverified.
- Logout removes refresh sessions and clears cookies; an already-issued access token remains valid until its short expiry.

## Next gate

Phase 2 should start with explicit company membership and active-company context, backed by authorization tests. Then add company and branch CRUD, followed by user/role administration. Keep all schema changes additive and review generated migrations before applying them.
