# Architecture

## Current structure

```text
React + Vite
  ├── React Router routes
  ├── Zustand authentication state
  ├── Axios client with cookie credentials and refresh retry
  └── Protected dashboard shell
          │ REST/JSON
          ▼
NestJS API
  ├── global request validation, CORS, Helmet, and throttling
  ├── AuthModule (JWT strategy, guards, service, controller)
  ├── DashboardModule
  ├── MailModule
  └── PrismaModule
          │
          ▼
PostgreSQL 16
```

## Authentication and request handling

- API prefix: `/api/v1`.
- Access and refresh tokens are sent in HTTP-only cookies. Cookies use `SameSite=Strict`; `Secure` is enabled in production or when configured.
- The API validates DTOs globally, rejects unknown request properties, and restricts CORS to the configured web origin.
- Access JWT expiry is configured by `JWT_ACCESS_TTL`; refresh sessions are persisted as SHA-256 token hashes and rotated transactionally.
- The web client retries a request once after a 401 by attempting refresh. If refresh fails, the client clears authenticated state and protected routes return to login.

## Current data model

`Company`, `Branch`, `Department`, `User`, `Role`, `Permission`, `UserRole`, `RolePermission`, `RefreshToken`, `PasswordResetToken`, and `AuditLog`.

The organization models and role assignments are a foundation only. Tenant isolation is not yet a shared, mandatory boundary for domain data. Before adding business modules, the API needs explicit company membership checks, validated active-company context, company-scoped query patterns, and cross-company authorization tests. PostgreSQL row-level security may be considered after application-level isolation is designed and tested.

## Phase 2 architecture plan

1. Define company membership and branch assignment semantics without assuming that a role assignment alone grants membership.
2. Resolve a requested company from an authenticated user’s authorized memberships; reject missing, inactive, or unauthorized companies.
3. Keep `companyId` in every tenant-owned record and include it in all reads, writes, unique constraints, and relationship checks.
4. Add additive Prisma migrations only after reviewing the schema diff and generated SQL.
5. Add company and branch APIs with DTO validation, pagination for lists, service-level ownership checks, permission checks, and audit events.
6. Pass active company/branch context from the frontend on API requests and display the authorized context in the shell.
7. Test cross-company reads, updates, deletes, role grants, inactive entities, and branch-company mismatches.

No phase-2 schema or API changes have been applied yet.
