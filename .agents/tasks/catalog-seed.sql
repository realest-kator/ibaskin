-- =============================================================================
-- iBaskin Catalog Seed Script
-- Run this in the Supabase SQL editor (Dashboard → SQL Editor → New query).
-- Uses ON CONFLICT (slug) DO NOTHING so it is safe to re-run without
-- creating duplicate rows.
-- =============================================================================

INSERT INTO ibaskin_products
  (id, slug, title, subtitle, category, format, price_usd, active, featured,
   cover_image, description,
   year_or_issue, heyzine_embed_url, download_file_url, external_url, badge)
VALUES

  -- 1. 50 Truths and the Lies
  (
    '50-truths-and-the-lies',
    '50-truths-and-the-lies',
    '50 Truths and the Lies',
    '...of walking with God',
    'book',
    'digital',
    9.99,
    true,
    false,
    'https://res.cloudinary.com/xsmuyjy5/image/upload/v1796076352/ibaskin_media/images/50-truths-and-the-lies.jpg',
    'Fifty declarations of truth paired against the common lies that hold believers back.',
    NULL, NULL, NULL, NULL, NULL
  ),

  -- 2. Interwoven
  (
    'interwoven',
    'interwoven',
    'Interwoven',
    'Faith Woven Into Thought, Emotion and Action',
    'book',
    'digital',
    9.99,
    true,
    false,
    'https://res.cloudinary.com/xsmuyjy5/image/upload/v1796076354/ibaskin_media/images/interwoven.jpg',
    'Explore how faith weaves through everyday thoughts, emotions, and intentional action.',
    NULL, NULL, NULL, NULL, NULL
  ),

  -- 3. Between 20 & 30
  (
    'between-20-and-30',
    'between-20-and-30',
    'Between 20 & 30',
    'Navigating purpose, faith, and growth in your twenties',
    'book',
    'digital',
    9.99,
    true,
    false,
    'https://res.cloudinary.com/xsmuyjy5/image/upload/v1796076356/ibaskin_media/images/between-20-and-30.jpg',
    'Honest reflections and biblical grounding for the defining decade of transition.',
    NULL, NULL, NULL, NULL, NULL
  ),

  -- 4. Tiny Little Seeds
  (
    'tiny-little-seeds',
    'tiny-little-seeds',
    'Tiny Little Seeds',
    'Small beginnings, enduring harvest',
    'book',
    'digital',
    9.99,
    true,
    false,
    'https://res.cloudinary.com/xsmuyjy5/image/upload/v1796076357/ibaskin_media/images/tiny-little-seeds.jpg',
    'Short, uplifting meditations on planting faith in small, daily moments.',
    NULL, NULL, NULL, NULL, NULL
  ),

  -- 5. Tip Toes to the Top
  (
    'tip-toes-to-the-top',
    'tip-toes-to-the-top',
    'Tip Toes to the Top',
    'Climbing the Kingdom Way',
    'book',
    'digital',
    9.99,
    true,
    false,
    'https://res.cloudinary.com/xsmuyjy5/image/upload/v1796076358/ibaskin_media/images/tip-toes-to-the-top.jpg',
    'A practical and devotional guide to perseverance, humility, and steady spiritual ascent.',
    NULL, NULL, NULL, NULL, NULL
  ),

  -- 6. Born of his Presence (music)
  (
    'born-of-his-presence',
    'born-of-his-presence',
    'Born of his Presence',
    'Latest album from iBaskin Music',
    'music',
    'digital',
    0,
    true,
    false,
    'https://res.cloudinary.com/xsmuyjy5/image/upload/v1796076362/ibaskin_media/images/born-of-his-presence.png',
    'Born of his Presence - our latest worship album.',
    NULL, NULL, NULL, NULL, NULL
  )

ON CONFLICT (slug) DO NOTHING;
