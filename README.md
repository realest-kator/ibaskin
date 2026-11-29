# iBaskin Media

Faith-based media hub creating inspiring and uplifting content through books, Hey Woman Magazine, worship music, visual storytelling, and the iBaskin Foundation (*The Listening Ear*).

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack)
- **Database & Auth:** Supabase (PostgreSQL)
- **Payments:** Paystack (USD Checkout & Foundation Giving)
- **Email:** Resend API (Order confirmations & passwordless library OTP)
- **Media:** Cloudinary + Heyzine Flipbooks
- **Styling:** Tailwind CSS 4

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Run local development server
npm run dev

# 3. Type check & production build
npx tsc --noEmit
npm run build
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Database Setup

1. Create a Supabase project at [supabase.com](https://supabase.com).
2. Run [`supabase_ibaskin_schema.sql`](supabase_ibaskin_schema.sql) in the Supabase SQL Editor.
3. Configure `.env.local` using [`.env.example`](.env.example).
4. Access the admin dashboard at `/locker`.
