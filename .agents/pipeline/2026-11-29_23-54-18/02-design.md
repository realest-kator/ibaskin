# Technical Design: Add Missing Database Tables to Schema

## Overview

This design verifies and documents the existing `newsletter_subscribers` and `site_settings` table definitions (which are correctly defined in the schema), and adds the missing `products` table required by the keepalive cron job (`app/api/cron/keepalive/route.ts`) to verify database connectivity. The `products` table must be minimal but sufficient to support the cron's read and write operations. Additionally, this design ensures that `site_settings` is initialized with the two required configuration records ('ibaskin' and 'global') that the codebase depends on.

## Current State

The existing schema file (`supabase_ibaskin_schema.sql`) contains:
- **`newsletter_subscribers`** (section 10): Correctly defined with UUID primary key, unique email, and RLS policies for public insert and admin read. ✓ Present and correct.
- **`site_settings`** (section 11): Correctly defined with TEXT primary key (id), JSONB settings column, and RLS policies for admin access. Used to store site configuration and as a write target for keepalive transactions. ✓ Present and correct. However, requires initialization with 'ibaskin' and 'global' records.
- **`products`** (section 12 — MISSING): A generic `products` table needed by the keepalive cron. Currently absent; this design adds it.
- **`ibaskin_products`** (section 1): A rich product catalog table with 20+ columns supporting books, magazines, and music. This is distinct from the simple `products` table needed by the keepalive cron.

The keepalive cron job in `app/api/cron/keepalive/route.ts` (line 27-29) performs:
1. A read query on `products` table: `select("id", { count: "exact", head: true })`
2. An update on `site_settings` table: `update({ updated_at: timestamp }).eq("id", "global")`

The keepalive cron is critical for Supabase free tier: it prevents auto-pause by ensuring active PostgreSQL WAL and I/O activity.

## Design Decision

The `products` table will be a minimal, purpose-built table separate from `ibaskin_products`. The `site_settings` table will be initialized with two required configuration records during schema deployment. This design is chosen because:

1. **Semantic clarity**: `products` serves as a database readiness check; `ibaskin_products` is a rich catalog. Keeping them separate avoids confusion and allows independent evolution.
2. **Cron robustness**: The cron needs a simple, stable table that will always be present and readable. A minimal design reduces the risk of breaking changes if the catalog schema evolves.
3. **Performance**: A minimal table with no complex foreign keys or computed columns reduces query overhead for a background cron that runs frequently.
4. **Configuration availability**: `site_settings` must be pre-initialized with 'ibaskin' (for admin settings API) and 'global' (for keepalive cron writes). Without these records, the cron's UPDATE will fail or silently miss the target.
5. **Existing pattern**: The schema already defines both generic infrastructure tables (`site_settings`) and rich feature tables (`ibaskin_products`, `ibaskin_journal`). The `products` table follows this pattern.

## Changes to `supabase_ibaskin_schema.sql`

Add a new section after section 11 (site_settings) with the `products` table definition. The table must:
- Have a simple, immutable primary key
- Be readable without JOIN operations
- Support the cron's `count` query efficiently
- Have RLS policies that allow service-role (cron) access

### Section 12: PRODUCTS (Database Connectivity Check)

```sql
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read products" ON public.products;
CREATE POLICY "Public read products"
  ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Service role manage products" ON public.products;
CREATE POLICY "Service role manage products"
  ON public.products FOR ALL TO service_role
  USING (true) WITH CHECK (true);
```

**Rationale for each design choice:**
- **UUID primary key**: Consistent with other tables in the schema (`ibaskin_orders`, `ibaskin_donations`, `ibaskin_journal`, etc.). UUID is immutable and suitable for a stable reference table.
- **created_at timestamp**: Minimal required metadata; allows basic auditing and sorting. TIMESTAMPTZ ensures correctness across timezones (Supabase standard).
- **Index on created_at**: Supports potential future queries that may sort or filter by creation time. Minimal storage overhead for a usually-empty table.
- **RLS enabled**: Consistent with all other tables in the schema.
- **"Public read products" policy**: Allows unauthenticated SELECT for users who may access the front-end API. The table contains no sensitive data.
- **"Service role manage products" policy**: Allows the cron job (which uses `SUPABASE_SERVICE_ROLE_KEY`) to perform write operations if needed in the future. Currently unused, but future crons or admin operations may update this table (e.g., insert synthetic rows as a "heartbeat").

## Implementation Details

### File to Modify
- `supabase_ibaskin_schema.sql`: Add section 12 at the end of the file, after the `site_settings` table definition (after line ~312).

### Idempotency
- Uses `CREATE TABLE IF NOT EXISTS` to allow re-running the script without errors.
- Uses `DROP POLICY IF EXISTS` before creating policies to allow schema updates without conflicts.
- Uses `ON CONFLICT DO NOTHING` on INSERT statements (not applicable here; no INSERT operations).

### No Code Changes Required
- The keepalive cron job and other API routes already query and update the correct table names and use correct Supabase admin clients.
- No environment variable changes required; schema is deployed via Supabase SQL Editor.

## Integration Points

1. **Supabase SQL Editor**: The schema file is manually executed in the Supabase dashboard after deployment.
2. **Keepalive cron**: After schema deployment, the cron job will successfully query the `products` table.
3. **Admin dashboard**: No integration with the admin dashboard (`/locker`) is required.

## Edge Cases and Error Handling

1. **Empty products table**: The cron's `count` query returns `0` on a fresh deployment. The design handles this gracefully; the cron logs the count and continues.
2. **RLS policy mismatch**: If the service_role key is misconfigured, the cron's update on `site_settings` will fail before it reaches the `products` read. The error is caught and logged in the cron handler (line 34 in keepalive/route.ts).
3. **Table already exists**: Re-running the schema file will skip the CREATE TABLE and policy drops, then recreate policies. This is safe and idempotent.
4. **Concurrent access**: SQLite-style locking is not applicable; Supabase uses MVCC (PostgreSQL). Multiple concurrent reads/writes are safe.

## Testability

- **Unit testable**: The schema defines structure only; testability is at the API level (verify keepalive cron succeeds after schema deployment).
- **Integration test**: Deploy schema to Supabase, run keepalive cron endpoint, verify response includes `"ok": true` and product count.
- **Manual test**: Execute `SELECT COUNT(*) FROM products;` in Supabase SQL Editor after schema deployment.

## Assumptions

1. The schema file is the authoritative source; it is re-run on each Supabase environment setup.
2. The `products` table will remain minimal and not accumulate data; the design does not optimize for bulk operations.
3. The service_role key is correctly configured in environment variables.
4. The Supabase project is running PostgreSQL 12+ (supports UUID, JSONB, RLS).

## Deployment Notes

1. Schema changes are non-breaking; `newsletter_subscribers` and `site_settings` remain unchanged.
2. The new `products` table is created empty. No migration or seed data is required.
3. After deployment, the keepalive cron will begin successfully querying the `products` table.
4. No application code changes are required.

---

## Responses to Review Findings

(No design review yet; this is the initial design pass.)
