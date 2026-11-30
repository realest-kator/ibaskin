# Request Flow Investigation — iBaskin Media

## Summary Answer

When a user submits a request from the frontend, it travels through a **Next.js App Router API route**, is written directly to **Supabase** (PostgreSQL) via the Supabase JS client, and is later retrieved by **admin-only API routes** that the admin dashboard pages call. There is no ORM layer — the app uses the Supabase JS client directly for all reads and writes. Every admin API route is protected by a JWT verified in `lib/adminAuth.ts`. There are **five types of user-facing submissions**, each with its own intake API route and corresponding admin read-back route.

---

## 1. User-Facing Request Types

### 1.1 Counseling Request ("The Listening Ear")
- **Frontend page:** `app/foundation/page.tsx` — renders `<CounselingRequestForm />` from `app/components/CounselingRequestForm.tsx`
- **What the user fills in:** name, email, message, optional preferred time
- **Client fetch call:** `POST /api/counseling`

### 1.2 Story Submission ("Submit a Story")
- **Frontend page:** `app/submit/page.tsx` — inline form, no separate component
- **What the user fills in:** author name, email, story title, category, optional excerpt, full story content
- **Client fetch call:** `POST /api/admin/ibaskin/submissions`  
  _(Note: the public submission POST shares the same route file as the admin GET; the route is at `app/api/admin/ibaskin/submissions/route.ts`. The POST handler requires no auth token — anyone can call it.)_

### 1.3 Newsletter Subscription
- **Frontend component:** `app/components/NewsletterBlock.tsx` (embedded on multiple pages)
- **What the user fills in:** email address only
- **Client fetch call:** `POST /api/newsletter`

### 1.4 Catalog Purchase (Books / Magazines)
- **Frontend:** CartDrawer (`app/components/CartDrawer.tsx`) → checkout flow
- **Flow:** User adds items to cart → fills in name + email → `POST /api/paystack/initialize` (orderType: `"catalog"`) → redirected to Paystack → returns to `app/checkout/verify/page.tsx` → page calls `GET /api/paystack/verify`
- **What the user fills in:** name, email (cart contents already in context)

### 1.5 Donation / Foundation Gift
- **Frontend:** `app/components/FoundationGiveCard.tsx` on `app/foundation/page.tsx`
- **Flow:** User picks giving type (one-time or partner), amount, name, email → `POST /api/paystack/initialize` (orderType: `"donation"`) → Paystack redirect → `GET /api/paystack/verify`
- **What the user fills in:** giving type, amount (USD), name, email, optional note

### 1.6 Library Access (OTP — not a "new" submission, but a data flow)
- **Frontend:** `app/locker/` pages
- **Flow:** User enters email → `POST /api/auth/send-code` (stores OTP in `ibaskin_otp_codes`, emails code via Resend) → user enters code → `POST /api/auth/verify-code` (marks OTP used, returns all paid orders for that email)

---

## 2. API Routes That Receive Submissions

| Route | Method | Handler File | Purpose |
|---|---|---|---|
| `/api/counseling` | POST | `app/api/counseling/route.ts` | Accept counseling requests |
| `/api/admin/ibaskin/submissions` | POST | `app/api/admin/ibaskin/submissions/route.ts` | Accept story submissions (no auth required for POST) |
| `/api/newsletter` | POST | `app/api/newsletter/route.ts` | Newsletter sign-up |
| `/api/paystack/initialize` | POST | `app/api/paystack/initialize/route.ts` | Create pending order or donation record + init Paystack |
| `/api/paystack/verify` | GET | `app/api/paystack/verify/route.ts` | Confirm payment, mark paid, issue access token, send email receipt |
| `/api/paystack/webhook` | POST | `app/api/paystack/webhook/route.ts` | Paystack `charge.success` webhook (idempotent backup path) |
| `/api/auth/send-code` | POST | `app/api/auth/send-code/route.ts` | Generate & email OTP for library restore |
| `/api/auth/verify-code` | POST | `app/api/auth/verify-code/route.ts` | Verify OTP and return paid orders |

---

## 3. Storage Layer

### Database
**Supabase (PostgreSQL)** — defined in `supabase_ibaskin_schema.sql` at the project root.

### Client setup
`lib/supabase.ts` exports:
- `getSupabase()` — public anon-key client (browser-safe reads)
- `getSupabaseAdmin()` — service-role client (server-side writes & all admin operations)
- `isSupabaseConfigured()` — guard used in every route before touching the DB; returns a no-op success response if Supabase env vars are missing (graceful local dev degradation)

### Tables written by user submissions

| Table | Written by | Key columns |
|---|---|---|
| `ibaskin_counseling_requests` | `POST /api/counseling` | `requester_name`, `requester_email`, `message`, `preferred_time`, `status` (default `pending`) |
| `ibaskin_story_submissions` | `POST /api/admin/ibaskin/submissions` | `author_name`, `author_email`, `title`, `excerpt`, `content`, `category`, `status` (default `new`) |
| `newsletter_subscribers` | `POST /api/newsletter` | `email` — upserted on conflict |
| `ibaskin_orders` | `POST /api/paystack/initialize` (catalog) | `paystack_reference`, `customer_name`, `customer_email`, `amount_usd`, `items` (JSONB), `payment_status` (starts `pending`) |
| `ibaskin_donations` | `POST /api/paystack/initialize` (donation) | `paystack_reference`, `donor_name`, `donor_email`, `amount_usd`, `giving_type`, `payment_status` (starts `pending`) |
| `ibaskin_otp_codes` | `POST /api/auth/send-code` | `email`, `code`, `purpose`, `expires_at`, `used` |

### How orders/donations transition from `pending` → `paid`
Two paths exist (by design for resilience):
1. **Browser callback:** User returns to `/checkout/verify` → page calls `GET /api/paystack/verify` → route queries Paystack API, confirms `charge.success`, then calls `supabase.from("ibaskin_orders").update({ payment_status: "paid", access_token: ..., paid_at: ... })`.
2. **Webhook backup:** `POST /api/paystack/webhook` receives `charge.success` from Paystack server-to-server, verifies HMAC-SHA512 signature, and performs the same update idempotently (skips rows already marked `paid`).

Both paths also send a transactional email via **Resend** (`RESEND_API_KEY` env var).

---

## 4. Admin Auth

`lib/adminAuth.ts` — JWT-based, no Supabase Auth involved.

- **Login:** `POST /api/admin/auth/login` validates `ADMIN_EMAIL` + `ADMIN_PASSWORD` env vars using constant-time comparison, then signs a `HS256` JWT (`JWT_SECRET` env var) and sets it as an HTTP-only cookie named `cfg_admin_token`.
- **Guard:** Every admin API route calls `verifyAdminRequest(req)` which reads the cookie (or `Authorization: Bearer` header) and verifies the JWT.
- **Session duration:** 8 hours by default; 30 days if `rememberMe: true`.
- **Rate limiting:** In-memory per-IP; 5 failed attempts triggers a 15-minute lockout.

---

## 5. Admin API Routes That Read Back Submissions

All routes below require a valid admin JWT (via cookie or header).

| Route | Method | File | Returns |
|---|---|---|---|
| `/api/admin/ibaskin/counseling` | GET | `app/api/admin/ibaskin/counseling/route.ts` | All rows from `ibaskin_counseling_requests`, newest first |
| `/api/admin/ibaskin/counseling/[id]` | PATCH | `app/api/admin/ibaskin/counseling/[id]/route.ts` | Update `status` / `admin_notes` on a counseling request |
| `/api/admin/ibaskin/submissions` | GET | `app/api/admin/ibaskin/submissions/route.ts` | All rows from `ibaskin_story_submissions`, newest first |
| `/api/admin/ibaskin/submissions/[id]` | PATCH | `app/api/admin/ibaskin/submissions/[id]/route.ts` | Update `status` / `admin_notes` on a submission |
| `/api/admin/ibaskin/orders` | GET | `app/api/admin/ibaskin/orders/route.ts` | All rows from `ibaskin_orders`, newest first |
| `/api/admin/ibaskin/orders/[id]/grant-access` | POST | `app/api/admin/ibaskin/orders/[id]/grant-access/route.ts` | Manually mark an order paid, generate access token, email customer |
| `/api/admin/ibaskin/donations` | GET | `app/api/admin/ibaskin/donations/route.ts` | All rows from `ibaskin_donations` + computed `total_usd` of paid donations |
| `/api/admin/ibaskin/stats` | GET | `app/api/admin/ibaskin/stats/route.ts` | Dashboard summary: total/paid orders, revenue USD, donation total, pending submission count, pending counseling count |
| `/api/newsletter` | GET | `app/api/newsletter/route.ts` | All newsletter subscribers (admin-auth required for GET) |
| `/api/admin/ibaskin/settings` | GET / PUT | `app/api/admin/ibaskin/settings/route.ts` | Read/write site settings from `site_settings` table |

There is also content management via:
- `/api/admin/ibaskin/catalog`, `/api/admin/ibaskin/journal`, `/api/admin/ibaskin/watch`, `/api/admin/ibaskin/whats-new` — CRUD for site content (products, journal posts, videos, announcements), all requiring admin auth.

---

## 6. End-to-End Data Flow Diagram

```
USER ACTION                     API ROUTE                     SUPABASE TABLE
──────────────────────────────────────────────────────────────────────────────

Foundation page →               POST /api/counseling     →    ibaskin_counseling_requests
CounselingRequestForm.tsx                                      (status: "pending")
                                                                      ↓
                                                          Admin reads via GET /api/admin/ibaskin/counseling
                                                          Admin updates via PATCH /api/admin/ibaskin/counseling/[id]

Submit page →                   POST /api/admin/ibaskin  →    ibaskin_story_submissions
app/submit/page.tsx                  /submissions               (status: "new")
                                                                      ↓
                                                          Admin reads via GET /api/admin/ibaskin/submissions
                                                          Admin updates via PATCH /api/admin/ibaskin/submissions/[id]

Any page newsletter block →     POST /api/newsletter     →    newsletter_subscribers
NewsletterBlock.tsx                                            (upserted on email conflict)
                                                                      ↓
                                                          Admin reads via GET /api/newsletter

CartDrawer (catalog) →          POST /api/paystack       →    ibaskin_orders (pending)
                                     /initialize                      ↓
        ↓ (Paystack redirect)   GET  /api/paystack/verify →   ibaskin_orders (paid + access_token)
app/checkout/verify/page.tsx         ← OR →                    + email via Resend
                                POST /api/paystack/webhook           ↓
                                (server webhook backup)     Admin reads via GET /api/admin/ibaskin/orders
                                                          Admin grants manual access via POST .../grant-access

FoundationGiveCard →            POST /api/paystack       →    ibaskin_donations (pending)
(donation)                           /initialize                      ↓
        ↓ (Paystack redirect)   GET  /api/paystack/verify →   ibaskin_donations (paid)
                                     ← OR →                    + email via Resend
                                POST /api/paystack/webhook           ↓
                                                          Admin reads via GET /api/admin/ibaskin/donations

Library restore (locker) →      POST /api/auth/send-code →   ibaskin_otp_codes
                                POST /api/auth/verify-code    (reads ibaskin_orders on success)
```

---

## 7. Notable Findings and Recommendations

### Finding 1 — Public submission route under `/api/admin/`
`POST /api/admin/ibaskin/submissions` has no authentication on its POST handler. Any user (or script) can submit story entries. This is intentional by design (it's a public submission form), but the route path misleadingly sits under `/api/admin/`. Consider moving the public intake endpoint to `/api/submissions` and keeping only the authenticated GET/PATCH under `/api/admin/ibaskin/submissions`.

### Finding 2 — `newsletter_subscribers` table not in schema file
The `supabase_ibaskin_schema.sql` file does not define `newsletter_subscribers`. The `POST /api/newsletter` route writes to that table. If the table hasn't been created separately, newsletter sign-ups will silently fail (the route swallows Supabase errors on upsert — it logs the error but still returns `{ success: true }` to the user).

### Finding 3 — `site_settings` table not in schema file
`GET/PUT /api/admin/ibaskin/settings` reads/writes a `site_settings` table, which is also absent from `supabase_ibaskin_schema.sql`. This needs to be created manually.

### Finding 4 — `getSupabaseAdmin()` falls back to anon key
In `lib/supabase.ts`, when `SUPABASE_SERVICE_ROLE_KEY` is unset, `getSupabaseAdmin()` falls back to `NEXT_PUBLIC_SUPABASE_ANON_KEY`. All Supabase tables use Row Level Security (RLS) with separate public-insert and admin-write policies. With only the anon key, admin-write operations will be blocked by RLS unless the user is authenticated through Supabase Auth — which this app does not use. This means the service role key is required for the admin routes to function correctly.

### Finding 5 — Admin dashboard is a single page
`app/admin/page.tsx` calls `notFound()` immediately — there is no server-rendered admin UI. The actual admin dashboard is a client-side SPA that must live elsewhere (likely a separate deployment or inside the Next.js build behind a different path that wasn't listed). The API routes are fully implemented and working; only the dashboard UI was not found in this repo under `app/admin/`.
