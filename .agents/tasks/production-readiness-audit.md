# Production Readiness Audit — iBaskin Media

**Date:** 2025-07-16  
**Verdict: NOT ready to go live.** Two hard blockers must be resolved before any real users hit the site. Without them, payments will silently fail and all data will be lost.

---

## BLOCKERS — Must fix before go-live

### BLOCKER 1 — Supabase is not connected (placeholder values in .env.local)

**File:** `.env.local`, lines 19–21

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

All three Supabase keys are still the template placeholders from `.env.example`. Every API route uses `isSupabaseConfigured()` (`lib/supabase.ts`, lines 7–14), which checks for `your-project` and `your-anon-key` in the values and returns `false` when it finds them.

**Impact across the codebase:**
- `POST /api/paystack/initialize` — returns HTTP 503 immediately (`initialize/route.ts`, lines 46–50). No payment can start.
- `POST /api/counseling` — silently returns `{ success: true }` with no DB write (`counseling/route.ts`, lines 23–25). Counseling requests are lost.
- `POST /api/newsletter` — skips the upsert, still returns 201 (`newsletter/route.ts`, lines 44–47). Subscribers are not stored.
- `POST /api/auth/send-code` — skips OTP insert, still tries to send email. Library restore will fail on verify step (`send-code/route.ts`, lines 30–32).
- `POST /api/auth/verify-code` — returns HTTP 503 (`verify-code/route.ts`, lines 23–26).
- All `/api/admin/*` routes return empty arrays instead of real data.
- `GET /access/[token]` — the server-side page renders a notFound() because it queries Supabase with the uninitialized client using a template URL (`access/[token]/page.tsx`, line 20). Every purchase access link is broken.

**Fix:** Log into Supabase, copy the real project URL and keys, and replace the three placeholder values in your production environment variables. For Vercel: Project Settings → Environment Variables.

---

### BLOCKER 2 — Paystack secret key is empty

**File:** `.env.local`, line 36

```
PAYSTACK_SECRET_KEY=
```

The key is an empty string. `POST /api/paystack/initialize` checks `if (!PAYSTACK_SECRET)` and returns HTTP 503 (`initialize/route.ts`, lines 41–44). No payment flow can start. The webhook at `webhook/route.ts` also uses this key to verify the HMAC-SHA512 signature; with an empty key it would compute `hash !== signature` for every real Paystack event and return 401.

**Fix:** Copy your live Paystack secret key (`sk_live_...`) from dashboard.paystack.com → Settings → API Keys and add it to `PAYSTACK_SECRET_KEY` in production environment variables.

---

### BLOCKER 3 — Missing database tables (newsletter_subscribers, site_settings, products)

The only schema file in the repo is `supabase_ibaskin_schema.sql`. Its header says:

> *Run this AFTER the base supabase_schema.sql in the Supabase SQL Editor.*

But `supabase_schema.sql` does not exist anywhere in the project. Three tables are referenced in code but not defined in `supabase_ibaskin_schema.sql`:

| Table | Used in | Missing from schema |
|---|---|---|
| `newsletter_subscribers` | `app/api/newsletter/route.ts` lines 18, 47 | Yes |
| `site_settings` | `app/api/admin/ibaskin/settings/route.ts` lines 27, 54; `app/api/cron/keepalive/route.ts` line 40 | Yes |
| `products` | `app/api/cron/keepalive/route.ts` line 27 | Yes |

**Impact:**
- Newsletter subscriptions will error on upsert (Supabase 404 on table).
- `/api/admin/ibaskin/settings` PUT will fail silently with a Supabase error.
- The keepalive cron will log a Supabase read error every run, and `writeTransactionActive` will always be `false` — meaning your Supabase free tier may still auto-pause.

**Fix:** Create these three tables in Supabase before go-live. Minimal DDL:

```sql
-- newsletter_subscribers
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public insert subscribers" ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);
CREATE POLICY "Admin read subscribers" ON public.newsletter_subscribers FOR SELECT TO authenticated USING (true);

-- site_settings
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY,
  settings JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin manage site_settings" ON public.site_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
INSERT INTO public.site_settings (id, settings) VALUES ('ibaskin', '{}') ON CONFLICT DO NOTHING;
INSERT INTO public.site_settings (id, settings) VALUES ('global', '{}') ON CONFLICT DO NOTHING;

-- products (keepalive ping target — can be an alias or a real table)
-- If you have a separate products table, create it. Otherwise redirect keepalive
-- to query ibaskin_products instead (change line 27 of cron/keepalive/route.ts).
```

---

### BLOCKER 4 — Resend API key is empty — no emails will send

**File:** `.env.local`, line 15

```
RESEND_API_KEY=
```

The key is blank. Every email in the system is guarded by `if (process.env.RESEND_API_KEY)` or `if (RESEND_API_KEY)`. When empty, all email sending is skipped silently:
- Order confirmation + access link email after payment (`verify/route.ts`, line 128)
- Donation receipt email (`verify/route.ts`, line 174)
- Library OTP code (`send-code/route.ts`, line 68) — instead, the code is `console.log`'d in server logs, which is a **security issue in production**
- Admin-triggered access grant email (`grant-access/route.ts`, line 55)

A buyer who pays successfully will receive no email and no access link. They would need to manually visit `/access/[token]` with the token from the URL, but only if they wrote it down before closing the browser.

**Fix:** Create a Resend account, verify `no-reply@ibaskin.media` as a sending domain, get the API key, and add it to `RESEND_API_KEY` in production.

---

## WARNINGS — Should fix but not critical

### WARNING 1 — Admin password stored in plaintext, hardcoded in env

**File:** `lib/adminAuth.ts`, lines 72–89; `.env.local` / `.env.example`

Admin credential validation (`validateAdminCredentials`) does a plain-string constant-time comparison against `process.env.ADMIN_PASSWORD`. The password is never hashed. `.env.example` even shows the literal default: `AdminPassword2026!`.

This is acceptable for a low-traffic single-admin dashboard only if:
1. The `.env.local` file is never committed to Git (check your `.gitignore`).
2. The production environment variable is set to a strong unique password.
3. The JWT secret is different from the example value.

**Check `.env.example`:** It currently contains the literal `JWT_SECRET=lOQJl81omoqgR63TUJNT1978ha5Nf9n5HZt7ffGmfNknkxtEBACIFYGJm_FY6rS3`. This secret must be different in production — do not reuse the example value. If it's already deployed with this key, rotate it.

---

### WARNING 2 — In-memory rate limiter resets on each serverless cold start

**File:** `app/api/admin/auth/login/route.ts`, lines 7–8

```typescript
const loginAttempts = new Map<string, { attempts: number; lockedUntil: number }>();
```

On Vercel and other serverless platforms, each function invocation may run in a fresh process. The in-memory Map is wiped on cold start, so an attacker can reset the lockout by waiting for a cold start. The rate limiter works fine for self-hosted or long-running servers, but provides weak protection on Vercel.

For real production hardening, store lockout state in Supabase or Redis. For now, it's better than nothing.

---

### WARNING 3 — Counseling route sends no admin notification email

**File:** `app/api/counseling/route.ts`

The route inserts the counseling request into `ibaskin_counseling_requests` but never sends a notification to `ADMIN_NOTIFICATION_EMAIL`. The admin must remember to check `/locker` manually.

`ADMIN_NOTIFICATION_EMAIL=iBaskinmedia@gmail.com` is defined in both env files but never read anywhere in the codebase (confirmed by grep — zero matches). The counseling form is for "The Listening Ear," where timely response matters. Consider adding a Resend notification to the admin email on new submissions.

Same gap applies to `POST /api/admin/ibaskin/submissions` (story submissions) — no admin email notification.

---

### WARNING 4 — NEXT_PUBLIC_APP_URL still set to localhost in .env.local

**File:** `.env.local`, line 2

```
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

Both `initialize/route.ts` (line 22) and `verify/route.ts` (line 24) have logic to skip the localhost value and fall back to `req.nextUrl.origin` on the server. So this won't break payments in production. However, `lib/brand.ts` (line 36) exposes `brand.appUrl` to client components with the localhost fallback, and the `grant-access` route uses `brand.appUrl` to construct the access link emailed to customers (`grant-access/route.ts`, line 48).

If `grant-access` is called from an admin action on the production server and `NEXT_PUBLIC_APP_URL` is `http://localhost:3000`, the email sent to the customer will contain a localhost link. Set `NEXT_PUBLIC_APP_URL=https://ibaskin.media` in production.

---

### WARNING 5 — NEXT_PUBLIC_SITE_URL also set to localhost

**File:** `.env.local`, line 3

```
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

`.env.example` has `NEXT_PUBLIC_SITE_URL=https://ibaskin.media`. Ensure the production environment uses the real domain.

---

### WARNING 6 — OTP code leaked to server logs when Resend is unconfigured

**File:** `app/api/auth/send-code/route.ts`, line 71

```typescript
console.log(`[iBaskin OTP] ${email} (${purpose}): ${code}`);
```

When `RESEND_API_KEY` is empty, the 6-digit OTP is printed to stdout (Vercel function logs). Anyone with access to Vercel logs can read OTP codes. Once Resend is configured (see Blocker 4), this code path won't execute — but until then it's a live risk.

---

### WARNING 7 — `getSupabaseAdmin()` falls back to anon key

**File:** `lib/supabase.ts`, lines 36–38

```typescript
const adminKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
```

If `SUPABASE_SERVICE_ROLE_KEY` is unset, the admin client silently uses the anon key. This means Row Level Security policies designed for `authenticated` role (e.g., `Admin manage ibaskin orders`) won't be bypassed and admin routes could fail silently or return empty data. The service role key must be explicitly set.

---

### WARNING 8 — No `Content-Security-Policy` header

**File:** `next.config.ts`

The security headers are good (HSTS, X-Frame-Options, X-Content-Type-Options, etc.), but there is no `Content-Security-Policy`. Given the site embeds Heyzine iframes and Cloudinary content, a CSP would meaningfully reduce XSS risk. Not a launch blocker, but worth adding.

---

### WARNING 9 — Cloudinary API secret exposed in .env.local (committed key risk)

**File:** `.env.local`, line 10

```
CLOUDINARY_API_SECRET=vbwBR5D-gw_xsB3-aW6UeTh9DPk
```

The Cloudinary API secret is in `.env.local`. If this file is ever committed to Git, the credential is fully compromised. Confirm `.gitignore` includes `.env.local`. Also consider whether this is a development or production Cloudinary account — if it's production, rotate the key after confirming it has never been committed.

---

## GOOD — Things that look fine

### Auth system
- JWT signing uses `jose` with HS256, not `jsonwebtoken` for verification. Tokens are verified server-side on every admin request via `verifyAdminRequest()`. HTTP-only, `SameSite: strict`, `Secure` cookies set correctly (`login/route.ts`, lines 73–82).
- `lib/adminAuth.ts` throws at startup if `JWT_SECRET` is missing in production (line 8–10). Clean fail-fast.
- `timingSafeEqual` from Node's `crypto` module is used for credential comparison — prevents timing attacks.

### Paystack webhook
- HMAC-SHA512 signature verification is correctly implemented and runs before any payload processing (`webhook/route.ts`, lines 23–28).
- The webhook is idempotent — it checks `payment_status !== "paid"` before updating, so duplicate deliveries are safe.
- The verify route (`verify/route.ts`) re-fetches the transaction from Paystack API server-to-server and validates that the amount paid matches the server-side order record (line 100). Client-side price tampering is not possible.

### Payment flow
- Prices are resolved server-side from Supabase/seed data, never trusted from the client request (`initialize/route.ts`, lines 86–115).
- Pending orders are written to Supabase *before* the Paystack redirect, so a payment succeeds even if the user never returns to the callback URL (the webhook will mark it paid).

### Access token system
- `/access/[token]` is a server-side rendered page that queries Supabase directly with the service role key and checks `payment_status = 'paid'` before rendering. The token is never stored in localStorage or cookies — link-based access only.
- Download route (`download/route.ts`) and reader route (`reader/route.ts`) both verify `orderId + token + payment_status=paid` before serving content. Item-level authorization is checked.
- Access expiry is enforced both on the page and in the download/reader routes.

### Admin route protection
- Every `/api/admin/*` route calls `verifyAdminRequest(req)` before doing any DB work. No admin routes are publicly accessible.

### Next.js config
- `poweredByHeader: false` suppresses the `X-Powered-By: Next.js` header.
- `reactStrictMode: true`.
- Security headers are applied globally.
- Image remote patterns are explicitly whitelisted.
- No obvious misconfigurations.

### Input validation
- Counseling, newsletter, and submission routes all validate required fields and reject empty/invalid input.
- Cart items have quantity and price sanitization server-side.

---

## Summary Checklist

| Item | Status |
|---|---|
| Supabase connected | ❌ BLOCKER — placeholder values |
| Paystack secret key | ❌ BLOCKER — empty |
| Missing DB tables (newsletter, site_settings, products) | ❌ BLOCKER |
| Resend API key | ❌ BLOCKER — emails won't send |
| NEXT_PUBLIC_APP_URL set to production domain | ⚠️ WARNING |
| NEXT_PUBLIC_SITE_URL set to production domain | ⚠️ WARNING |
| Admin password not committed to Git | ⚠️ Check .gitignore |
| JWT_SECRET rotated from example value | ⚠️ WARNING |
| Cloudinary keys not committed to Git | ⚠️ Check .gitignore |
| Webhook signature verification | ✅ |
| Payment amount validation | ✅ |
| Admin route auth | ✅ |
| Access token gating | ✅ |
| Security headers | ✅ (no CSP) |
