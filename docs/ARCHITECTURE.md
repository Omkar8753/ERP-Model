# Architecture

## Current structure

```text
React + Vite
  ├── React Router and domain workspace registry
  ├── Zustand authentication state
  ├── Axios client with cookie credentials and refresh retry
  └── Protected ERP shell and domain-scoped workspaces
          │ REST/JSON
          ▼
NestJS API
  ├── AuthModule (JWT strategy, guards, service, controller)
  ├── DashboardModule and TenantsModule
  ├── QC operations and tenant audit endpoints
  ├── global request validation, CORS, Helmet, and throttling
  └── PrismaModule
          │ Prisma Client + transaction-scoped audit helper
          ▼
PostgreSQL 16 (sole database)
```

PostgreSQL is the only configured database. The API connects through Prisma using `DATABASE_URL`; local development runs PostgreSQL 16 through Docker Compose. No secondary database is part of the application.

## Authentication and request handling

- API prefix: `/api/v1`.
- Access and refresh tokens are sent in HTTP-only cookies. Cookies use `SameSite=Strict`; `Secure` is enabled in production or when configured.
- The API validates DTOs globally, rejects unknown request properties, and restricts CORS to the configured web origin.
- Access JWT expiry is configured by `JWT_ACCESS_TTL`; refresh sessions are persisted as SHA-256 token hashes and rotated transactionally in PostgreSQL.
- The web client retries a request once after a 401 by attempting refresh. If refresh fails, the client clears authenticated state and protected routes return to login.
- Tenant membership, active company, required permissions, and QC domain type are checked in application code. These checks use the authenticated company context, not a company ID supplied as authorization.

## Current PostgreSQL data model

Prisma models: `Company`, `Branch`, `Department`, `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `RefreshToken`, `PasswordResetToken`, `AuditLog`, `QcOrder`, `QcPicker`, `QcPickerAssignment`, `QcCashSession`, and `QcCashEntry`.

- `Company` is the tenant root and stores `domainType` and tenant branding.
- `Branch` and `Department` require `companyId`.
- `Role`, `UserRole`, and `AuditLog` have nullable `companyId`; global roles and platform-level events are possible.
- `User` is global and has a unique email. `UserRole` links a user and role to a company.
- `RefreshToken` and `PasswordResetToken` are user-scoped.
- `AuditLog` is persisted in PostgreSQL. QC mutations write required `companyId` and actor fields through `writeAuditLog` in the same Prisma transaction as each operation.

There are no PostgreSQL row-level security policies in the schema or migrations. Tenant isolation is enforced by application-level guards and company-scoped queries; composite foreign keys additionally enforce same-company QC relationships and the optional `Department.branch` relation. QC models have company-prefixed indexes and uniqueness constraints.

## QC PostgreSQL operations

QC operations use the existing PostgreSQL database and `AuditLog`; no separate QC database is used.

- `QcOrder`: required `companyId`, external order reference, operational status, location reference, currency, monetary total (`Decimal`), and order timestamps. Use `@@unique([companyId, externalOrderId])` and an index beginning with `[companyId, status, placedAt]`.
- `QcPicker`: required `companyId`, company-local employee reference, display name, availability status, and timestamps. Make the employee reference unique per company.
- `QcPickerAssignment`: required `companyId`, order and picker references, assignment status, and assigned/completed timestamps. Use company-composite foreign keys so an assignment cannot reference another tenant's order or picker.
- `QcCashSession`: required `companyId`, location reference, business date, currency, opening/expected/counted amounts (`Decimal`), status, and open/close timestamps. Add a company/location/business-date uniqueness constraint.
- `QcCashEntry`: required `companyId`, cash-session reference, entry type, amount (`Decimal`), timestamp, and optional order reference. Keep entries append-only at the service layer and enforce same-company references.

Every QC read and mutation uses `companyId` and actor ID from the authenticated request and retains the existing JWT, `PermissionsGuard`, and QC domain-guard path. Each mutation writes an `AuditLog` row with required company and actor IDs in the same transaction. The tenant-scoped audit endpoint returns QC operational events only.

Applied migration `20261225163927_qc_operational_data` adds the QC enums and models, company-prefixed indexes and unique constraints, composite tenant foreign keys, and the `Department`/`Branch` composite relation. QC routes include `GET/POST /qc/orders`, `POST /qc/orders/:id/status`, `GET/POST /qc/pickers`, `POST /qc/assignments`, `POST /qc/assignments/:id/status`, `GET/POST /qc/cash-sessions`, `POST /qc/cash-sessions/:id/entries`, `POST /qc/cash-sessions/:id/close`, and `GET /qc/audit-logs`. Permission keys are seeded for each operation; the existing guards remain unchanged.

## Remaining architecture work

1. Retain the shared PostgreSQL database and company membership model.
2. Expand endpoint-level negative tenant-isolation coverage for each QC mutation and relationship.
3. Implement live operational APIs for the remaining Banking, Retail, Logistics, Reports, and Service screens before presenting them as persisted workflows.
