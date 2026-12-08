# ERP implementation plan

The implementation is divided into delivery gates. Each phase should be built and verified against real persistence and authorization before the next phase expands the domain.

## Phase 1 — Platform foundation

- Establish npm workspaces for React/Vite, NestJS, and shared packages.
- Configure PostgreSQL, Prisma schema/migrations, local-only environment variables, and development seed.
- Implement password hashing, login lockout, short-lived JWT access cookie, rotating refresh JWT, logout/revocation, first-login password change, and protected routes.
- Implement time-limited password reset tokens delivered through explicitly configured SMTP.
- Add company-scoped roles and permissions, request validation, CORS allowlist, security headers, API throttling, and Swagger.
- Connect the responsive sign-in experience to the API and show database-backed organization metrics in a protected dashboard.
- Verify API unit tests, tenant permission scoping, web end-to-end flow, schema validation, and production builds.

## Phase 2 — Organization and access administration

- Add company and branch lifecycle APIs and forms with server-side tenant checks.
- Add company-specific users, departments, role management, permission assignment, and invitation flow.
- Apply pagination/filtering, audit events, input validation, and authorization tests to every management endpoint.

## Phase 3 — Inventory, warehouse, purchasing, and sales

- Add product/category/SKU master data, warehouse/location records, stock balances, and immutable stock movements.
- Implement purchase requests/orders/receipts and sales quotations/orders/invoices with status transitions.
- Use database transactions and tenant-scoped uniqueness/indexes for stock and document operations.

## Phase 4 — Finance and reporting

- Add decimal-safe chart of accounts, journal entry posting, receivables/payables, expenses, payments, and financial statements.
- Enforce balanced journal entries and immutable/approved financial records.
- Add report filters/exports and tested configurable tax calculations.

## Phase 5 — Human resources

- Add employee records, attendance, shifts, leave requests, payroll calculations, and payslips.
- Apply role-limited access to employee and compensation data and test sensitive-field isolation.

## Phase 6 — Extended ERP modules

- Deliver CRM, manufacturing, projects, assets, support, documents, quality, maintenance, supplier management, and integration adapters as separate modules.
- Keep external services behind explicit configuration and adapter interfaces; validate file upload and integration boundaries.

## Phase 7 — Release readiness

- Run security, tenant-isolation, permission, performance, accessibility, backup/restore, and end-to-end regression checks.
- Complete deployment configuration, operational logging/monitoring, data-retention guidance, and production runbooks.

## Current gate

Phase 1 is the active scope. Later phases remain planned and are not represented by placeholder workflows.
