export interface CatalogItem {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  category: "book" | "magazine" | "music";
  priceUsd: number;
  format: "digital" | "physical" | "both";
  featured?: boolean;
  badge?: string;
  coverImage: string;
  description: string;
  heyzineEmbedUrl?: string;
  downloadFileUrl?: string;
  externalUrl?: string;
  yearOrIssue?: string;
  active: boolean;
}

export interface JournalArticle {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  excerpt: string;
  coverImage: string;
  publishedAt: string;
  content: string[];
}

export interface WatchVideo {
  id: string;
  title: string;
  episode: string;
  category: string;
  youtubeEmbedUrl: string;
  youtubeUrl: string;
  description: string;
}

export interface MusicRelease {
  id: string;
  title: string;
  artist: string;
  coverImage: string;
  streamingUrl?: string;
  audioPreviewUrl?: string;
  priceUsd?: number;
}

export interface WhatsNewItem {
  id: string;
  title: string;
  tag: string;
  summary: string;
  date: string;
  image?: string;
  ctaLabel?: string;
  ctaHref?: string;
  pinned?: boolean;
}

export const HERO_VISUAL_CARDS = [
  {
    src: "/images/ibaskin/JokDteypH9kdiqU0yNo0VOeotM-001d97.png",
    alt: "Interwoven — Faith Woven Into Thought, Emotion and Action",
  },
  {
    src: "/images/ibaskin/3CbgSF7n7QucL3oqxow8xEw8-3057ce.png",
    alt: "Hey Woman Magazine — Issue 01",
  },
  {
    src: "/images/ibaskin/HBS30KKknv9165Y9zBXW7Ol1kxM-5e1f9b.png",
    alt: "Between 20 & 30 — iBaskin Book",
  },
  {
    src: "/images/ibaskin/MljAMWlFrtsqcSBTFbSSLy9TKs-cb9d54.jpeg",
    alt: "iBaskin Music — Worship & Original Melodies",
  },
  {
    src: "/images/ibaskin/9J2Do8yfx0Vcu4Kf5xPmmLEW0c-9c000e.png",
    alt: "Tiny Little Seeds — iBaskin Book",
  },
];

export const WEEKLY_FEATURES = [
  {
    day: "Mon",
    title: "POV Videos",
    description: "Visual storytelling and faith-inspired point-of-view reflections.",
    href: "/watch",
  },
  {
    day: "Tue",
    title: "Spoken Words",
    description: "Poetic worship, spoken truths, and encouragement for the soul.",
    href: "/watch",
  },
  {
    day: "Wed",
    title: "Hey Woman Magazine",
    description: "Stories worth reading and perspectives worth keeping.",
    href: "/magazine",
  },
  {
    day: "Thu",
    title: "Lyrics to Go",
    description: "Melodies, worship lines, and songs that carry the voice of faith.",
    href: "/music",
  },
  {
    day: "Fri",
    title: "Friday Food for Thought",
    description: "Notes, verses, and gentle reminders to close your week anchored.",
    href: "/journal",
  },
];

export const HUB_PILLARS = [
  {
    id: "voice",
    eyebrow: "The Voice",
    title: "Listen",
    description:
      "Worship, melodies, and original soundtracks created to draw hearts closer to God.",
    image: "/images/ibaskin/7FROy3rYt6gVSA5c0GF3jyTK3WQ-b7b776.png",
    href: "/music",
    cta: "Listen Now",
  },
  {
    id: "shelf",
    eyebrow: "The Shelf",
    title: "Journals, Books & Magazines",
    description:
      "Read online or download faith-woven books, devotionals, and editions of Hey Woman Magazine.",
    image: "/images/ibaskin/wQnNnIuuarjIHnHulrE4HANiSZ4.jpeg",
    href: "/books",
    cta: "Browse The Shelf",
  },
  {
    id: "image",
    eyebrow: "The Image",
    title: "Watch & Visual Stories",
    description:
      "Short films, POV videos, and spoken word episodes that bring scripture into everyday life.",
    image: "/images/ibaskin/oTg70sAEyiztPYpPluQNg5MGj4.jpeg",
    href: "/watch",
    cta: "Watch Episodes",
  },
];

export const INITIAL_BOOKS: CatalogItem[] = [
  {
    id: "book-interwoven",
    slug: "interwoven",
    title: "Interwoven",
    subtitle: "Faith woven into thought, emotion and action",
    category: "book",
    priceUsd: 6.99,
    format: "both",
    featured: true,
    badge: "Featured Book",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154215/ibaskin_media/images/interwoven.jpg",
    description:
      "eBook. Explore how faith weaves through everyday thoughts, emotions, and intentional action.",
    heyzineEmbedUrl: "https://heyzine.com/flip-book/example-interwoven",
    downloadFileUrl: "https://res.cloudinary.com/lneyhhed/raw/upload/v1796154229/ibaskin_media/ebooks/interwoven-ebook.epub",
    active: true,
  },
  {
    id: "book-tiny-little-seeds",
    slug: "tiny-little-seeds",
    title: "Tiny Little Seeds",
    subtitle: "Small beginnings, enduring harvest",
    category: "book",
    priceUsd: 5.99,
    format: "digital",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154218/ibaskin_media/images/tiny-little-seeds.jpg",
    description:
      "Short, uplifting meditations on planting faith in small, daily moments.",
    heyzineEmbedUrl: "https://heyzine.com/flip-book/example-tiny-seeds",
    downloadFileUrl: "https://res.cloudinary.com/lneyhhed/raw/upload/v1796163375/ibaskin_media/ebooks/tiny-little-seeds-ebook.epub",
    active: true,
  },
  {
    id: "book-tip-toes-to-the-top",
    slug: "tip-toes-to-the-top",
    title: "Tip Toes To The Top",
    subtitle: "Quiet steps of faith that lead to lasting heights",
    category: "book",
    priceUsd: 5.99,
    format: "both",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154218/ibaskin_media/images/tip-toes-to-the-top.jpg",
    description:
      "A practical and devotional guide to perseverance, humility, and steady spiritual ascent.",
    heyzineEmbedUrl: "https://heyzine.com/flip-book/example-tip-toes",
    downloadFileUrl: "https://res.cloudinary.com/lneyhhed/raw/upload/v1796154230/ibaskin_media/ebooks/tip-toes-to-the-top-ebook.epub",
    active: true,
  },
  {
    id: "book-50-truths",
    slug: "50-truths-and-the-lies",
    title: "50 Truths and the Lies",
    subtitle: "Replacing quiet doubts with God's Word",
    category: "book",
    priceUsd: 6.99,
    format: "digital",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154219/ibaskin_media/images/50-truths-and-the-lies.jpg",
    description:
      "Fifty declarations of truth paired against the common lies that hold believers back.",
    heyzineEmbedUrl: "https://heyzine.com/flip-book/example-50-truths",
    active: true,
  },
  {
    id: "book-between-20-30",
    slug: "between-20-and-30",
    title: "Between 20 & 30",
    subtitle: "Navigating purpose, faith, and growth in your twenties",
    category: "book",
    priceUsd: 6.99,
    format: "both",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154216/ibaskin_media/images/between-20-and-30.jpg",
    description:
      "Honest reflections and biblical grounding for the defining decade of transition and becoming.",
    heyzineEmbedUrl: "https://heyzine.com/flip-book/example-between-20-30",
    active: true,
  },
];

export const INITIAL_MAGAZINES: CatalogItem[] = [
  {
    id: "mag-issue-01",
    slug: "hey-woman-issue-01",
    title: "Soft Girl Energy, Queenly Wisdom",
    subtitle: "Hey Woman Magazine — Issue 01",
    category: "magazine",
    priceUsd: 4.99,
    format: "digital",
    yearOrIssue: "Issue 01 · 2026",
    featured: true,
    badge: "Issue 01 · 2026",
    coverImage: "/images/ibaskin/3CbgSF7n7QucL3oqxow8xEw8ad98.png",
    description:
      "Stories worth reading. Perspectives worth keeping. Issue 01 explores gentleness, strength, and godly wisdom.",
    heyzineEmbedUrl: "https://heyzine.com/flip-book/example-hey-woman-01",
    active: true,
  },
  {
    id: "mag-issue-02",
    slug: "hey-woman-issue-02",
    title: "Modesty is the New Woke",
    subtitle: "Hey Woman Magazine — Issue 02",
    category: "magazine",
    priceUsd: 4.99,
    format: "digital",
    yearOrIssue: "Issue 02 · 2026",
    badge: "Issue 02",
    coverImage: "/images/ibaskin/yB1E8nXuUFad7OMjCqHyivBDs829f.png",
    description:
      "A bold conversation on dignity, identity, and counter-cultural grace in the modern world.",
    heyzineEmbedUrl: "https://heyzine.com/flip-book/example-hey-woman-02",
    active: true,
  },
];

export const INITIAL_MUSIC: MusicRelease[] = [
  {
    id: "music-born-of-his-presence",
    title: "Born of his Presence",
    artist: "iBaskin Music · Full Album",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154228/ibaskin_media/images/born-of-his-presence.png",
    streamingUrl: "https://open.spotify.com/search/iBaskin%20Born%20of%20his%20Presence",
    priceUsd: 0,
  },
  {
    id: "music-1",
    title: "He Is It All",
    artist: "iBaskin Music · Album Preview",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154228/ibaskin_media/images/born-of-his-presence.png",
    audioPreviewUrl: "/audio/he-is-it-all-cut.wav",
    streamingUrl: "https://music.youtube.com/search?q=iBaskin+He+Is+It+All",
  },
  {
    id: "music-2",
    title: "That's Who You Are",
    artist: "iBaskin Music · Album Preview",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154228/ibaskin_media/images/born-of-his-presence.png",
    audioPreviewUrl: "/audio/that-s-who-you-are-cut.wav",
    streamingUrl: "https://music.youtube.com/search?q=iBaskin+Thats+Who+You+Are",
  },
  {
    id: "music-3",
    title: "You Took Fear Away",
    artist: "iBaskin Music · Album Preview",
    coverImage: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154228/ibaskin_media/images/born-of-his-presence.png",
    audioPreviewUrl: "/audio/you-took-fear-away-cut.wav",
    streamingUrl: "https://music.youtube.com/search?q=iBaskin+You+Took+Fear+Away",
  },
];

export const INITIAL_WATCH: WatchVideo[] = [
  {
    id: "watch-1",
    title: "3 Scriptures with Naya",
    episode: "Episode 3",
    category: "Faith",
    youtubeEmbedUrl: "https://www.youtube.com/embed/lfZIApX9ckU",
    youtubeUrl: "https://youtu.be/8lZ9zvkj__0",
    description: "Three grounding scriptures for peace, clarity, and daily trust.",
  },
  {
    id: "watch-2",
    title: "Words that inspire faith",
    episode: "Episode 1",
    category: "Spoken Word",
    youtubeEmbedUrl: "https://www.youtube.com/embed/hefSYhmdBG8",
    youtubeUrl: "https://www.youtube.com/shorts/hefSYhmdBG8",
    description: "Spoken words crafted to lift your spirit and refocus your heart.",
  },
  {
    id: "watch-3",
    title: "Visual Stories & Reflections",
    episode: "Featured",
    category: "POV Videos",
    youtubeEmbedUrl: "https://www.youtube.com/embed/cSdX-SrqlnI",
    youtubeUrl: "https://youtu.be/X_I1eF4dFqQ",
    description: "Cinematic storytelling exploring faith in real-life moments.",
  },
];

export const INITIAL_JOURNAL: JournalArticle[] = [
  {
    slug: "the-mountain-makers-path",
    title: "The Mountain Maker's Path",
    category: "FAITH",
    readTime: "5 min read",
    excerpt:
      "Life is often described as a journey, filled with challenges, uncertainties, and moments where we must decide whom to trust.",
    coverImage: "/images/ibaskin/dW1HdQH3JtAh7LbHH68NmFVLI1a56.jpg",
    publishedAt: "2026-03-10",
    content: [
      "Life is often described as a journey, filled with challenges, uncertainties, and moments where we must decide whom to trust.",
      "When the climb grows steep and the trail ahead feels obscured, faith invites us to remember the One who shaped the mountains in the first place.",
      "Every step taken in trust, even when the summit is out of sight, is held by the Maker of the path.",
    ],
  },
  {
    slug: "the-power-of-kickouts",
    title: "The Power Of Kickouts",
    category: "LIFE",
    readTime: "6 min read",
    excerpt:
      "Wrestlers are some of the strongest people, and there are moments in life when you simply have to outlast what tries to keep you down.",
    coverImage: "/images/ibaskin/aDorS2jSkUqqP0iYjH8qrP3Iw1a56.jpg",
    publishedAt: "2026-03-04",
    content: [
      "The person who keeps kicking out eventually makes the opponent question whether they can ever win.",
      "And there are moments in life when you simply have to outlast the thing that has been trying to keep you down.",
      "Resilience in faith is not pretending the weight is light; it is refusing to stay pinned when grace lifts you back up.",
    ],
  },
  {
    slug: "focus-on-the-master",
    title: "Focus on the Master",
    category: "CREATIVITY",
    readTime: "7 min read",
    excerpt:
      "Walking with God requires faith, but faith can become difficult when our attention shifts from the One we trust to ourselves.",
    coverImage: "/images/ibaskin/g5ZVpcLum0uGSSz4iEw5HBCuk6c35.png",
    publishedAt: "2026-02-24",
    content: [
      "Walking with God requires faith, but faith can become difficult when our attention shifts from the One we trust to ourselves and what we think we can do.",
      "Sometimes, the moment doubt enters our hearts, we begin to feel the need to try harder, control more, and rely more heavily on our own strength. Effort itself is not wrong. But when our effort is fueled by fear or doubt, it can quietly shift our focus away from Jesus.",
      "Faith is not the absence of doubt. It is the decision to move anyway, even when you're unsure of what you're moving toward.",
      "Peter experienced something similar when he stepped out of the boat and walked on water toward Jesus. As long as his gaze remained on Jesus, he walked on the water. But when he shifted his attention to the wind and the waves, fear took over, and he began to sink.",
      "Sometimes, the problem is not that we stopped believing completely. We simply stopped looking at Jesus.",
    ],
  },
  {
    slug: "the-table-in-the-presence-of-my-enemies",
    title: "The Table in the Presence of My Enemies",
    category: "FAITH",
    readTime: "6 min read",
    excerpt:
      "When we struggle to hit our goals or simply win in the journey of life, the real enemies are often doubt, fear, worry, and rejection.",
    coverImage: "/images/ibaskin/eu3TlnqSVdC0cQaOxcEVlKfsYk6c35.png",
    publishedAt: "2026-02-14",
    content: [
      "“Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.” – Psalm 23:5 (KJV)",
      "Sometimes, the enemies aren't people. When we struggle to get to the peak of our lives and careers, the real enemies trying to oppose us are doubt, fear, worry, anxiety, discouragement, and rejection.",
      "Look at what David says: “Thou preparest a table before me in the presence of mine enemies.” The fear will watch you become courageous. The doubt will watch you believe again. The worry will watch you find peace.",
      "Keep walking. Keep growing. Keep becoming. Because sometimes, God does not remove every enemy before He blesses you. Sometimes, He prepares the table right in front of them.",
      "The Shepherd who leads you through the valley is also the One who prepares the table.",
    ],
  },
];

export const INITIAL_WHATS_NEW: WhatsNewItem[] = [
  {
    id: "wn-1",
    title: "iBaskin Music",
    tag: "Music",
    summary: "Stream our latest album, Born of his Presence",
    date: "2026-11-30",
    image: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154228/ibaskin_media/images/born-of-his-presence.png",
    ctaLabel: "Listen Now",
    ctaHref: "/music",
    pinned: true,
  },
  {
    id: "wn-2",
    title: "Interwoven",
    tag: "Featured Book",
    summary: "Faith woven into thought, emotion and action",
    date: "2026-11-20",
    image: "https://res.cloudinary.com/lneyhhed/image/upload/v1796154215/ibaskin_media/images/interwoven.jpg",
    ctaLabel: "Explore Book",
    ctaHref: "/books",
    pinned: false,
  },
];

export const FOUNDATION_GIVING_TIERS = [
  { amountUsd: 10, label: "$10", description: "Supports one Listening Ear counseling session" },
  { amountUsd: 25, label: "$25", description: "Equips outreach resources & community care" },
  { amountUsd: 50, label: "$50", description: "Sponsors faith-based literature & study guides" },
  { amountUsd: 100, label: "$100", description: "Foundation Partner gift for ongoing ministry" },
];
