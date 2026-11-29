import {
  CatalogItem,
  INITIAL_BOOKS,
  INITIAL_JOURNAL,
  INITIAL_MAGAZINES,
  INITIAL_MUSIC,
  INITIAL_WATCH,
  INITIAL_WHATS_NEW,
  JournalArticle,
  MusicRelease,
  WatchVideo,
  WhatsNewItem,
} from "@/app/data/ibaskin";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

function mapProductRow(row: Record<string, unknown>): CatalogItem {
  return {
    id: String(row.id),
    slug: String(row.slug),
    title: String(row.title),
    subtitle: row.subtitle ? String(row.subtitle) : undefined,
    category: (row.category as CatalogItem["category"]) || "book",
    priceUsd: Number(row.price_usd || 0),
    format: (row.format as CatalogItem["format"]) || "digital",
    featured: Boolean(row.featured),
    badge: row.badge ? String(row.badge) : undefined,
    coverImage: String(row.cover_image || ""),
    description: String(row.description || ""),
    heyzineEmbedUrl: row.heyzine_embed_url
      ? String(row.heyzine_embed_url)
      : undefined,
    downloadFileUrl: row.download_file_url
      ? String(row.download_file_url)
      : undefined,
    externalUrl: row.external_url ? String(row.external_url) : undefined,
    yearOrIssue: row.year_or_issue ? String(row.year_or_issue) : undefined,
    active: row.active !== false,
  };
}

export async function getCatalogByCategory(
  category: "book" | "magazine"
): Promise<CatalogItem[]> {
  const fallback = category === "book" ? INITIAL_BOOKS : INITIAL_MAGAZINES;
  if (!isSupabaseConfigured()) return fallback;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_products")
      .select("*")
      .eq("category", category)
      .eq("active", true)
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) return fallback;
    return data.map(mapProductRow);
  } catch {
    return fallback;
  }
}

export async function getMusicReleases(): Promise<MusicRelease[]> {
  if (!isSupabaseConfigured()) return INITIAL_MUSIC;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_products")
      .select("*")
      .eq("category", "music")
      .eq("active", true)
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) return INITIAL_MUSIC;
    return data.map((row) => ({
      id: String(row.id),
      title: String(row.title),
      artist: row.subtitle ? String(row.subtitle) : "iBaskin Music",
      coverImage: String(row.cover_image || ""),
      streamingUrl: row.external_url ? String(row.external_url) : undefined,
      priceUsd: row.price_usd ? Number(row.price_usd) : undefined,
    }));
  } catch {
    return INITIAL_MUSIC;
  }
}

export async function getJournalArticles(): Promise<JournalArticle[]> {
  if (!isSupabaseConfigured()) return INITIAL_JOURNAL;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_journal")
      .select("*")
      .eq("status", "published")
      .order("published_at", { ascending: false });

    if (error || !data || data.length === 0) return INITIAL_JOURNAL;
    return data.map((row) => ({
      slug: String(row.slug),
      title: String(row.title),
      category: String(row.category || "FAITH"),
      readTime: String(row.read_time || "5 min read"),
      excerpt: String(row.excerpt || ""),
      coverImage: String(row.cover_image || ""),
      publishedAt: String(row.published_at || ""),
      content: Array.isArray(row.content)
        ? row.content.map(String)
        : typeof row.content === "string"
        ? row.content.split("\n\n").filter(Boolean)
        : [],
    }));
  } catch {
    return INITIAL_JOURNAL;
  }
}

export async function getJournalArticleBySlug(
  slug: string
): Promise<JournalArticle | null> {
  if (!isSupabaseConfigured()) {
    return INITIAL_JOURNAL.find((a) => a.slug === slug) || null;
  }
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_journal")
      .select("*")
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    if (error || !data) {
      return INITIAL_JOURNAL.find((a) => a.slug === slug) || null;
    }
    return {
      slug: String(data.slug),
      title: String(data.title),
      category: String(data.category || "FAITH"),
      readTime: String(data.read_time || "5 min read"),
      excerpt: String(data.excerpt || ""),
      coverImage: String(data.cover_image || ""),
      publishedAt: String(data.published_at || ""),
      content: Array.isArray(data.content)
        ? data.content.map(String)
        : typeof data.content === "string"
        ? data.content.split("\n\n").filter(Boolean)
        : [],
    };
  } catch {
    return INITIAL_JOURNAL.find((a) => a.slug === slug) || null;
  }
}

export async function getWatchVideos(): Promise<WatchVideo[]> {
  if (!isSupabaseConfigured()) return INITIAL_WATCH;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_watch")
      .select("*")
      .eq("active", true)
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) return INITIAL_WATCH;
    return data.map((row) => ({
      id: String(row.id),
      title: String(row.title),
      episode: String(row.episode || ""),
      category: String(row.category || "Faith"),
      youtubeEmbedUrl: String(row.youtube_embed_url || ""),
      youtubeUrl: String(row.youtube_url || ""),
      description: String(row.description || ""),
    }));
  } catch {
    return INITIAL_WATCH;
  }
}

export async function getWhatsNewItems(limit = 6): Promise<WhatsNewItem[]> {
  if (!isSupabaseConfigured()) return INITIAL_WHATS_NEW.slice(0, limit);
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_whats_new")
      .select("*")
      .eq("status", "published")
      .order("pinned", { ascending: false })
      .order("date", { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) {
      return INITIAL_WHATS_NEW.slice(0, limit);
    }
    return data.map((row) => ({
      id: String(row.id),
      title: String(row.title),
      tag: String(row.tag || "Update"),
      summary: String(row.summary || ""),
      date: String(row.date || ""),
      image: row.image ? String(row.image) : undefined,
      ctaLabel: row.cta_label ? String(row.cta_label) : undefined,
      ctaHref: row.cta_href ? String(row.cta_href) : undefined,
      pinned: Boolean(row.pinned),
    }));
  } catch {
    return INITIAL_WHATS_NEW;
  }
}
