-- ============================================================================
-- iBASKIN MEDIA — SUPABASE SCHEMA ADDITIONS
-- Run this AFTER the base supabase_schema.sql in the Supabase SQL Editor.
-- ============================================================================

-- ============================================================================
-- 1. IBASKIN CATALOG PRODUCTS (Books, Magazines, Music)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_products (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT,
  category TEXT NOT NULL CHECK (category IN ('book', 'magazine', 'music')),
  price_usd NUMERIC(10, 2) NOT NULL DEFAULT 0,
  format TEXT NOT NULL DEFAULT 'digital' CHECK (format IN ('digital', 'physical', 'both')),
  cover_image TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  year_or_issue TEXT,
  heyzine_embed_url TEXT,
  download_file_url TEXT,
  external_url TEXT,
  badge TEXT,
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ibaskin_products_category ON public.ibaskin_products(category);
CREATE INDEX IF NOT EXISTS idx_ibaskin_products_active ON public.ibaskin_products(active);
ALTER TABLE public.ibaskin_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active ibaskin products" ON public.ibaskin_products;
CREATE POLICY "Public read active ibaskin products"
  ON public.ibaskin_products FOR SELECT USING (active = true);

DROP POLICY IF EXISTS "Admin write ibaskin products" ON public.ibaskin_products;
CREATE POLICY "Admin write ibaskin products"
  ON public.ibaskin_products FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 2. IBASKIN ORDERS (Catalog Purchases — Books / Magazines)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paystack_reference TEXT NOT NULL UNIQUE,
  order_type TEXT NOT NULL DEFAULT 'catalog',
  customer_name TEXT NOT NULL,
  customer_email TEXT NOT NULL,
  amount_usd NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
  items JSONB NOT NULL DEFAULT '[]'::JSONB,
  access_token TEXT UNIQUE,
  access_expires_at TIMESTAMPTZ,
  paid_at TIMESTAMPTZ,
  paystack_response JSONB,
  fulfillment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (fulfillment_status IN ('pending', 'delivered', 'cancelled')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ibaskin_orders_email ON public.ibaskin_orders(customer_email);
CREATE INDEX IF NOT EXISTS idx_ibaskin_orders_status ON public.ibaskin_orders(payment_status);
CREATE INDEX IF NOT EXISTS idx_ibaskin_orders_access_token ON public.ibaskin_orders(access_token);
ALTER TABLE public.ibaskin_orders ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert ibaskin orders" ON public.ibaskin_orders;
CREATE POLICY "Public insert ibaskin orders"
  ON public.ibaskin_orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage ibaskin orders" ON public.ibaskin_orders;
CREATE POLICY "Admin manage ibaskin orders"
  ON public.ibaskin_orders FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 3. IBASKIN DONATIONS (Foundation Give / Partner)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_donations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paystack_reference TEXT NOT NULL UNIQUE,
  giving_type TEXT NOT NULL DEFAULT 'one_time'
    CHECK (giving_type IN ('one_time', 'partner')),
  donor_name TEXT NOT NULL,
  donor_email TEXT NOT NULL,
  amount_usd NUMERIC(10, 2) NOT NULL,
  currency TEXT NOT NULL DEFAULT 'USD',
  payment_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (payment_status IN ('pending', 'paid', 'refunded', 'failed')),
  note TEXT,
  paid_at TIMESTAMPTZ,
  paystack_response JSONB,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ibaskin_donations_email ON public.ibaskin_donations(donor_email);
CREATE INDEX IF NOT EXISTS idx_ibaskin_donations_status ON public.ibaskin_donations(payment_status);
ALTER TABLE public.ibaskin_donations ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert ibaskin donations" ON public.ibaskin_donations;
CREATE POLICY "Public insert ibaskin donations"
  ON public.ibaskin_donations FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage ibaskin donations" ON public.ibaskin_donations;
CREATE POLICY "Admin manage ibaskin donations"
  ON public.ibaskin_donations FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 4. JOURNAL POSTS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_journal (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'FAITH',
  read_time TEXT NOT NULL DEFAULT '5 min read',
  excerpt TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  content JSONB NOT NULL DEFAULT '[]'::JSONB,
  published_at DATE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ibaskin_journal_status ON public.ibaskin_journal(status);
ALTER TABLE public.ibaskin_journal ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published journal" ON public.ibaskin_journal;
CREATE POLICY "Public read published journal"
  ON public.ibaskin_journal FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Admin manage ibaskin journal" ON public.ibaskin_journal;
CREATE POLICY "Admin manage ibaskin journal"
  ON public.ibaskin_journal FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 5. WATCH VIDEOS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_watch (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  episode TEXT NOT NULL DEFAULT '',
  category TEXT NOT NULL DEFAULT 'Faith',
  youtube_embed_url TEXT NOT NULL,
  youtube_url TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  thumbnail TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ibaskin_watch ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read active ibaskin watch" ON public.ibaskin_watch;
CREATE POLICY "Public read active ibaskin watch"
  ON public.ibaskin_watch FOR SELECT USING (active = true);

DROP POLICY IF EXISTS "Admin manage ibaskin watch" ON public.ibaskin_watch;
CREATE POLICY "Admin manage ibaskin watch"
  ON public.ibaskin_watch FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 6. WHAT'S NEW AT IBASKIN (Updates / Announcements)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_whats_new (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  tag TEXT NOT NULL DEFAULT 'Update',
  summary TEXT NOT NULL DEFAULT '',
  date DATE NOT NULL DEFAULT CURRENT_DATE,
  image TEXT,
  cta_label TEXT,
  cta_href TEXT,
  pinned BOOLEAN NOT NULL DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ibaskin_whats_new_status ON public.ibaskin_whats_new(status);
ALTER TABLE public.ibaskin_whats_new ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published whats new" ON public.ibaskin_whats_new;
CREATE POLICY "Public read published whats new"
  ON public.ibaskin_whats_new FOR SELECT USING (status = 'published');

DROP POLICY IF EXISTS "Admin manage ibaskin whats new" ON public.ibaskin_whats_new;
CREATE POLICY "Admin manage ibaskin whats new"
  ON public.ibaskin_whats_new FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 7. STORY SUBMISSIONS (Submit a Story)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_story_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name TEXT NOT NULL,
  author_email TEXT NOT NULL,
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT,
  category TEXT,
  status TEXT NOT NULL DEFAULT 'new'
    CHECK (status IN ('new', 'reviewed', 'published', 'archived')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ibaskin_story_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert ibaskin story submissions" ON public.ibaskin_story_submissions;
CREATE POLICY "Public insert ibaskin story submissions"
  ON public.ibaskin_story_submissions FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage ibaskin story submissions" ON public.ibaskin_story_submissions;
CREATE POLICY "Admin manage ibaskin story submissions"
  ON public.ibaskin_story_submissions FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 8. COUNSELING REQUESTS (The Listening Ear)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_counseling_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  requester_name TEXT NOT NULL,
  requester_email TEXT NOT NULL,
  message TEXT NOT NULL,
  preferred_time TEXT,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'scheduled', 'completed', 'archived')),
  scheduled_at TIMESTAMPTZ,
  admin_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.ibaskin_counseling_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert ibaskin counseling requests" ON public.ibaskin_counseling_requests;
CREATE POLICY "Public insert ibaskin counseling requests"
  ON public.ibaskin_counseling_requests FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin manage ibaskin counseling requests" ON public.ibaskin_counseling_requests;
CREATE POLICY "Admin manage ibaskin counseling requests"
  ON public.ibaskin_counseling_requests FOR ALL TO authenticated
  USING (true) WITH CHECK (true);

-- ============================================================================
-- 9. OTP CODES TABLE (Passwordless Library Restore)
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.ibaskin_otp_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  code TEXT NOT NULL,
  purpose TEXT NOT NULL DEFAULT 'library',
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '10 minutes'),
  used BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ibaskin_otp_email ON public.ibaskin_otp_codes(email, purpose);
ALTER TABLE public.ibaskin_otp_codes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public manage ibaskin otp codes" ON public.ibaskin_otp_codes;
CREATE POLICY "Public manage ibaskin otp codes"
  ON public.ibaskin_otp_codes FOR ALL USING (true) WITH CHECK (true);

-- ============================================================================
-- 10. NEWSLETTER SUBSCRIBERS
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.newsletter_subscribers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_newsletter_subscribers_email ON public.newsletter_subscribers(email);
ALTER TABLE public.newsletter_subscribers ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public insert newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Public insert newsletter subscribers"
  ON public.newsletter_subscribers FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Admin read newsletter subscribers" ON public.newsletter_subscribers;
CREATE POLICY "Admin read newsletter subscribers"
  ON public.newsletter_subscribers FOR SELECT TO authenticated
  USING (true);

-- ============================================================================
-- 11. SITE SETTINGS (Single-row key-value store, id = 'ibaskin')
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.site_settings (
  id TEXT PRIMARY KEY,
  settings JSONB NOT NULL DEFAULT '{}'::JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Admin manage site settings" ON public.site_settings;
CREATE POLICY "Admin manage site settings"
  ON public.site_settings FOR ALL TO authenticated
  USING (true) WITH CHECK (true);
