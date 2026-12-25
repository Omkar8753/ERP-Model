# Current project status

Last verified: 2026-12-25.

## What exists

- npm workspaces for the NestJS API, React/Vite web app, shared types, and shared utilities.
- PostgreSQL 16 as the sole database, accessed through Prisma. Four migrations cover the base schema, company slugs, domain/branding, and QC operations.
- Cookie-based authentication, refresh-token rotation persisted in PostgreSQL, password recovery, company membership checks, RBAC, and application-level domain checks.
- Public tenant branding endpoint, protected QC workspace-context endpoint, and a lazy-loaded frontend registry for Banking, Retail, Logistics, and Quick Commerce QC.
- A PostgreSQL `AuditLog` table with QC order, picker assignment, and cash-session mutations recorded transactionally.

## Verified checks

- The QC operations migration applied successfully; Prisma schema validation passed.
- API and web TypeScript checks passed.
- API and browser tests include tenant-scoped QC operations, transactional audit writes, and QC order/audit UI flow.
- Web production build passed. It reports dependency-comment and main-chunk-size warnings.
- Unauthenticated QC workspace-context requests return 401; API docs and local login routes return 200.

## Tenant isolation and current gaps

- Dashboard and QC workspace queries validate the authenticated company and membership. QC additionally checks the `QUICK_COMMERCE_QC` domain.
- PostgreSQL RLS is not configured. New tenant-owned tables must require `companyId`, validate same-company relationships, use company-prefixed indexes/uniques, and be protected by the existing application-level guards.
- QC order, picker, cash-session, and audit APIs/tables are implemented. QC Reports and Service screens remain explicitly labeled as not connected to live data; Banking/Retail/Logistics panels currently use local sample data.
- No MongoDB, Mongoose, or secondary database is configured or used by `apps/api` or `apps/web`.
- No company/branch CRUD endpoints or user/role administration UI/API.
- SMTP is environment-configured; password-reset email delivery depends on local SMTP settings.

See `docs/ARCHITECTURE.md` for the applied QC schema, migration, guarded endpoints, company-scoped relationships, and transactional audit design.
