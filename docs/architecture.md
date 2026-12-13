# Custom Platform: Initial Architecture

## Application layers

- **React + Vite + Tailwind CSS**: browser interface in `apps/web`.
- **Node.js + TypeScript + Express**: JSON API in `apps/api`.
- **PostgreSQL**: relational records, constraints, and batch traceability.
- **Docker Compose**: local PostgreSQL service only. The API and frontend run with npm during development.

## Current data flow

1. The frontend submits a farmer or intake form to the API.
2. The API validates the payload and uses parameterized SQL.
3. An avocado-intake transaction creates an inventory batch and intake record together.
4. A production run locks and consumes one available avocado-fruit batch, then creates crude-oil and optional pomace lots in the same transaction.
5. A quality inspection is linked to an inventory batch. Failed inspections quarantine the batch; passed inspections make it available.
6. Customer orders record a customer, a product line, quantity, and unit price. They are draft records only and do not reserve stock or record dispatch.
7. PostgreSQL calculates intake net weight, accepted weight, and total amount and prevents invalid weight ranges.
8. The dashboard reads aggregate counts from the API.

## Key relationships

- A farmer can have many avocado intakes.
- Each intake has one inventory batch; that batch is the entry point for traceability.
- A production batch can consume multiple inventory batches and create multiple output batches.
- Quality inspections attach to inventory batches.
- Sales orders link to customers and have one or more product lines; current UI registers one line per order.
- Orders currently do not reserve inventory; invoices and payments are stored as operational records.

## Development boundaries

- Existing numbered ERPNext documents are retained as background material, not the implementation plan for this app.
- The database migration is a first schema baseline. Add new ordered migration files for later schema changes.
- Production, quality, and customer-order flows are implemented at a basic register level; payment tables remain schema-only.
- Do not deploy with real data until authentication, permissions, audit history, backup/restore, and operational monitoring are in place.
