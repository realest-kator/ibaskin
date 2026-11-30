# Requirements: Add Missing Database Tables to Schema

## Summary

Add three missing Supabase database tables (`newsletter_subscribers`, `site_settings`, `products`) to the project's schema definition. These tables are referenced in the codebase but do not exist in the current schema file, causing potential runtime errors and blocking production launch. The schema changes must be documented and committable to the Git repository.

---

## Functional Requirements

1. **Create `newsletter_subscribers` table**
   - Store email addresses and subscription metadata
   - Support subscription management (insert on new signup, query for admin)
   - Include timestamps for audit trail

2. **Create `site_settings` table**
   - Store site-wide configuration as key-value pairs
   - Support named settings records (e.g., "ibaskin", "global")
   - Allow admin updates to settings without schema changes

3. **Create `products` table**
   - Support the keepalive cron job which queries this table
   - Minimal structure sufficient for database readiness check (table existence and read access)

4. **Define Row Level Security (RLS) policies**
   - `newsletter_subscribers`: allow public insert, admin read
   - `site_settings`: allow admin full access
   - `products`: define read access for cron jobs

5. **Update schema file**
   - Add table definitions to `supabase_ibaskin_schema.sql`
   - Include CREATE TABLE, RLS enable, and policy statements
   - Ensure idempotent DDL (use `IF NOT EXISTS` and `ON CONFLICT` where appropriate)

---

## Non-Functional Requirements

- Schema syntax must be valid PostgreSQL/Supabase SQL
- All tables must include appropriate indexes for query performance
- Timestamps must use `TIMESTAMPTZ` for correctness across timezones
- Primary keys should use UUID or TEXT as appropriate
- Changes must be committable to Git without secrets or environment-specific values

---

## Acceptance Criteria

1. ✓ `newsletter_subscribers` table exists in schema file with:
   - `id` (UUID, primary key)
   - `email` (TEXT, unique, required)
   - `created_at` (TIMESTAMPTZ, defaults to NOW())
   - RLS policies for public insert and admin read

2. ✓ `site_settings` table exists in schema file with:
   - `id` (TEXT, primary key)
   - `settings` (JSONB, defaults to empty object)
   - `updated_at` (TIMESTAMPTZ, defaults to NOW())
   - Initial records for "ibaskin" and "global" settings
   - RLS policies for admin manage access

3. ✓ `products` table exists in schema file (minimum viable structure to support keepalive query)
   - At minimum: `id` (UUID or serial, primary key) and timestamp
   - RLS policies allowing cron read access

4. ✓ All CREATE TABLE statements use `IF NOT EXISTS` for idempotency

5. ✓ All INSERT statements use `ON CONFLICT DO NOTHING` where applicable for idempotency

6. ✓ Schema file is formatted consistently with existing schema DDL

7. ✓ Schema file is added to Git and can be committed without containing secrets

---

## Out of Scope

- Actual deployment of schema changes to production Supabase (deployment is a separate step)
- Creating or modifying other tables not referenced in the codebase audit
- Implementing application logic that uses these tables (that remains in API route code)
- Setting up Supabase replication, backups, or other infrastructure features
- Building a schema migration framework or tooling (single schema file update only)

---

## Assumptions

1. The schema file `supabase_ibaskin_schema.sql` is the authoritative schema definition for this project
2. Table structures inferred from code usage in `app/api/newsletter/route.ts`, `app/api/admin/ibaskin/settings/route.ts`, and `app/api/cron/keepalive/route.ts` are sufficient
3. The `products` table can be minimal if it serves only the keepalive cron check for database connectivity
4. RLS policies follow the same pattern as described in the production audit document
5. No data migration is required (new tables start empty)
