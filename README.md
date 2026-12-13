# Avocado Factory Platform

A custom factory operations app built with React, TypeScript, Node.js, and PostgreSQL. This repository now develops the custom platform; the older ERPNext implementation notes remain under `docs/` as background reference.

## Current MVP

- Farmer directory
- Avocado intake with gross, tare, rejected, and accepted weights
- Automatic traceable inventory batch creation for accepted fruit
- Dry-matter capture and manually entered buying price
- Production run registration that consumes fruit and creates oil and optional pomace batches
- Quality inspection records; failed batches are quarantined
- Customer registration and draft sales orders
- PostgreSQL-backed operations dashboard with 7-day intake and oil production trends, inventory, order and quality indicators, and recent activity

The first production register records each run as completed, consumes a single avocado-fruit batch, and creates a crude-oil batch and optional pomace batch. Customer orders capture a single product line and do not reserve inventory or record dispatch. Basic farmer/customer invoice and payment tables remain schema-only. This is not a double-entry accounting ledger.

The dashboard's reporting endpoint reads directly from PostgreSQL; it does not use placeholder/demo metrics. Registering factory data populates its metrics, charts, activity feed, and batch list.

This is a local development starter, not a production-ready ERP. Login and role-based API permissions are implemented, but audit history, tested backups, security review, and production deployment still need to be completed before using real personal or financial data.

## Requirements

- Node.js 22.18+
- npm 10+
- Docker with Compose, or a PostgreSQL 17 database

## Start locally

1. Copy `.env.example` to `.env` and change the local PostgreSQL password.
2. Install JavaScript dependencies:

   ```sh
   npm install
   ```

3. Start PostgreSQL:

   ```sh
   docker compose up -d postgres
   ```

4. Create or update the tables. The migration runner applies any pending ordered migrations:

   ```sh
   npm run db:migrate
   ```

5. Create the first Admin account in an interactive terminal. The password prompt is hidden, the command only works while the user table is empty, and later accounts are created from the Admin screen:

   ```sh
   npm run create-admin --workspace @avocado/api
   ```

6. Start the API and frontend:

   ```sh
   npm run dev
   ```

7. Open <http://localhost:5173> and sign in with that account. The API listens on <http://localhost:3001>.

## Accounts and roles

There is no public signup. Admins create and deactivate accounts and assign one or more roles in **User management**. Passwords must be at least 12 characters.

Users who forget a password can submit their email and role from the sign-in page. The request appears in the Admin password-reset queue. After verifying the user, an Admin sets a temporary password and shares it securely outside the app; the user must replace it at their next sign-in. No reset email is sent.

- **Admin:** full access, including user management
- **Production Manager:** dashboard, inventory, production, and quality; may register production and inspections
- **Operations Manager:** dashboard, farmers, avocado intake, and orders; may also view inventory, production, and quality
- **Finance:** read-only access to the dashboard and operational records

The API enforces permissions independently of the frontend. Sessions use an HttpOnly cookie and CSRF token; login attempts are rate-limited.

## Project layout

```text
apps/
  api/       Express API, PostgreSQL access, and SQL migrations
  web/       React + Vite user interface with Tailwind CSS
docs/        Original ERPNext discovery and operations reference
```

The API validates incoming data and uses parameterized SQL. Database changes belong in a new, ordered file under `apps/api/migrations/`; do not edit an already-applied migration. Configure secrets in `.env`, never in source control.

## Validation

```sh
npm run typecheck
npm run build
npm test
```

## Suggested next implementation steps

1. Add audit history and password reset/change flows before shared or production use.
2. Add multi-stage production, production planning, and configurable products/yields.
3. Add quality limits, approval rules, and inspection-controlled release for each production stage.
4. Add order fulfillment, dispatch, inventory reservation, and farmer invoices/payments.
5. Add end-to-end traceability tests, import tooling, and tested backup/restore.

Confirm tax, privacy, and accounting requirements with local professionals. The basic invoice/payment tables are operational records, not a double-entry accounting ledger.
