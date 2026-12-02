-- =============================================================================
-- iBaskin Media — Up-to-Date Supabase Seed Script
-- Run AFTER supabase_ibaskin_schema.sql in Supabase Dashboard -> SQL Editor.
-- Safe to re-run: uses ON CONFLICT DO UPDATE so URLs/details stay current.
-- =============================================================================

-- 1. CATALOG PRODUCTS (Books, Magazines, Music)
INSERT INTO public.ibaskin_products
  (id, slug, title, subtitle, category, format, price_usd, active, featured,
   cover_image, description,
   year_or_issue, heyzine_embed_url, download_file_url, external_url, badge)
VALUES
  -- Book 1: Interwoven (Featured)
  (
    'book-interwoven',
    'interwoven',
    'Interwoven',
    'Faith woven into thought, emotion and action',
    'book',
    'digital',
    6.99,
    true,
    true,
    'https://res.cloudinary.com/lneyhhed/image/upload/v1796154215/ibaskin_media/images/interwoven.jpg',
    'eBook. Explore how faith weaves through everyday thoughts, emotions, and intentional action.',
    NULL,
    'https://heyzine.com/flip-book/example-interwoven',
    'https://res.cloudinary.com/lneyhhed/raw/upload/v1796154229/ibaskin_media/ebooks/interwoven-ebook.epub',
    NULL,
    'Featured Book'
  ),

  -- Book 2: Tiny Little Seeds
  (
    'book-tiny-little-seeds',
    'tiny-little-seeds',
    'Tiny Little Seeds',
    'Small beginnings, enduring harvest',
    'book',
    'digital',
    5.99,
    true,
    false,
    'https://res.cloudinary.com/lneyhhed/image/upload/v1796154218/ibaskin_media/images/tiny-little-seeds.jpg',
    'Short, uplifting meditations on planting faith in small, daily moments.',
    NULL,
    'https://heyzine.com/flip-book/example-tiny-seeds',
    'https://res.cloudinary.com/lneyhhed/raw/upload/v1796163375/ibaskin_media/ebooks/tiny-little-seeds-ebook.epub',
    NULL,
    NULL
  ),

  -- Book 3: Tip Toes To The Top
  (
    'book-tip-toes-to-the-top',
    'tip-toes-to-the-top',
    'Tip Toes To The Top',
    'Quiet steps of faith that lead to lasting heights',
    'book',
    'digital',
    5.99,
    true,
    false,
    'https://res.cloudinary.com/lneyhhed/image/upload/v1796154218/ibaskin_media/images/tip-toes-to-the-top.jpg',
    'A practical and devotional guide to perseverance, humility, and steady spiritual ascent.',
    NULL,
    'https://heyzine.com/flip-book/example-tip-toes',
    'https://res.cloudinary.com/lneyhhed/raw/upload/v1796154230/ibaskin_media/ebooks/tip-toes-to-the-top-ebook.epub',
    NULL,
    NULL
  ),

  -- Book 4: 50 Truths and the Lies
  (
    'book-50-truths',
    '50-truths-and-the-lies',
    '50 Truths and the Lies',
    'Replacing quiet doubts with God''s Word',
    'book',
    'digital',
    6.99,
    true,
    false,
    'https://res.cloudinary.com/lneyhhed/image/upload/v1796154219/ibaskin_media/images/50-truths-and-the-lies.jpg',
    'Fifty declarations of truth paired against the common lies that hold believers back.',
    NULL,
    'https://heyzine.com/flip-book/example-50-truths',
    'https://res.cloudinary.com/lneyhhed/raw/upload/v1796222301/ibaskin_media/ebooks/50-truths-ebook.epub',
    NULL,
    NULL
  ),

  -- Book 5: Between 20 & 30 (Last)
  (
    'book-between-20-30',
    'between-20-and-30',
    'Between 20 & 30',
    'Navigating purpose, faith, and growth in your twenties',
    'book',
    'digital',
    6.99,
    true,
    false,
    'https://res.cloudinary.com/lneyhhed/image/upload/v1796154216/ibaskin_media/images/between-20-and-30.jpg',
    'Honest reflections and biblical grounding for the defining decade of transition and becoming.',
    NULL,
    'https://heyzine.com/flip-book/example-between-20-30',
    NULL,
    NULL,
    NULL
  ),

  -- Magazine 1: Hey Woman Issue 01
  (
    'mag-issue-01',
    'hey-woman-issue-01',
    'Soft Girl Energy, Queenly Wisdom',
    'Hey Woman Magazine — Issue 01',
    'magazine',
    'digital',
    2.99,
    true,
    true,
    '/images/ibaskin/3CbgSF7n7QucL3oqxow8xEw8ad98.png',
    'Womanhood through the Kingdom lens. Issue 01 explores gentleness, strength, and godly wisdom.',
    'Issue 01 · 2026',
    'https://heyzine.com/flip-book/0fe2c4be96.html',
    NULL,
    NULL,
    'Issue 01 · 2026'
  ),

  -- Magazine 2: Hey Woman Issue 02
  (
    'mag-issue-02',
    'hey-woman-issue-02',
    'Modesty is the New Woke',
    'Hey Woman Magazine — Issue 02',
    'magazine',
    'digital',
    2.99,
    true,
    false,
    '/images/ibaskin/yB1E8nXuUFad7OMjCqHyivBDs829f.png',
    'A bold conversation on dignity, identity, and counter-cultural grace in the modern world.',
    'Issue 02 · 2026',
    'https://heyzine.com/flip-book/2e224432be.html',
    NULL,
    NULL,
    'Issue 02'
  ),

  -- Music: Born of his Presence + 3 Preview Tracks
  (
    'music-born-of-his-presence',
    'born-of-his-presence',
    'Born of his Presence',
    'iBaskin Music · Full Album',
    'music',
    'digital',
    0,
    true,
    false,
    '/images/ibaskin/born-of-his-presence.jpg',
    'Stream our latest worship album, Born of his Presence.',
    NULL,
    NULL,
    '/audio/he-is-it-all-cut.wav',
    NULL,
    NULL
  ),
  (
    'music-1',
    'he-is-it-all',
    'He Is It All',
    'iBaskin Music · Album Preview',
    'music',
    'digital',
    0,
    true,
    false,
    '/images/ibaskin/born-of-his-presence.jpg',
    'Preview track from Born of his Presence.',
    NULL,
    NULL,
    '/audio/he-is-it-all-cut.wav',
    NULL,
    NULL
  ),
  (
    'music-2',
    'thats-who-you-are',
    'That''s Who You Are',
    'iBaskin Music · Album Preview',
    'music',
    'digital',
    0,
    true,
    false,
    '/images/ibaskin/born-of-his-presence.jpg',
    'Preview track from Born of his Presence.',
    NULL,
    NULL,
    '/audio/that-s-who-you-are-cut.wav',
    NULL,
    NULL
  ),
  (
    'music-3',
    'you-took-fear-away',
    'You Took Fear Away',
    'iBaskin Music · Album Preview',
    'music',
    'digital',
    0,
    true,
    false,
    '/images/ibaskin/born-of-his-presence.jpg',
    'Preview track from Born of his Presence.',
    NULL,
    NULL,
    '/audio/you-took-fear-away-cut.wav',
    NULL,
    NULL
  )
ON CONFLICT (slug) DO UPDATE SET
  title = EXCLUDED.title,
  subtitle = EXCLUDED.subtitle,
  category = EXCLUDED.category,
  format = EXCLUDED.format,
  price_usd = EXCLUDED.price_usd,
  active = EXCLUDED.active,
  featured = EXCLUDED.featured,
  cover_image = EXCLUDED.cover_image,
  description = EXCLUDED.description,
  year_or_issue = EXCLUDED.year_or_issue,
  heyzine_embed_url = COALESCE(EXCLUDED.heyzine_embed_url, public.ibaskin_products.heyzine_embed_url),
  download_file_url = COALESCE(EXCLUDED.download_file_url, public.ibaskin_products.download_file_url),
  badge = EXCLUDED.badge,
  updated_at = NOW();

-- 2. WHAT'S NEW AT IBASKIN (Max 2 published items shown on homepage)
DELETE FROM public.ibaskin_whats_new WHERE title IN ('iBaskin Music', 'Magazine', 'Hey Woman', 'Interwoven', 'Books');
INSERT INTO public.ibaskin_whats_new
  (title, tag, summary, date, image, cta_label, cta_href, pinned, status)
VALUES
  (
    'iBaskin Music',
    'Music',
    'Stream our latest album, Born of his Presence',
    '2026-11-30',
    '/images/ibaskin/born-of-his-presence.jpg',
    'Listen Now',
    '/music',
    true,
    'published'
  ),
  (
    'Books',
    'Featured Book',
    'Tiny Little Seeds',
    '2026-11-20',
    'https://res.cloudinary.com/lneyhhed/image/upload/v1796154218/ibaskin_media/images/tiny-little-seeds.jpg',
    'Explore Books',
    '/books',
    false,
    'published'
  );
