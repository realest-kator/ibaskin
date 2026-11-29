import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import {
  INITIAL_BOOKS,
  INITIAL_MAGAZINES,
  INITIAL_MUSIC,
} from "@/app/data/ibaskin";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    const fallback = [
      ...INITIAL_BOOKS.map((b) => ({
        id: b.id,
        slug: b.slug,
        title: b.title,
        subtitle: b.subtitle || "",
        category: "book",
        price_usd: b.priceUsd,
        format: b.format,
        cover_image: b.coverImage,
        description: b.description,
        year_or_issue: b.yearOrIssue || "",
        heyzine_embed_url: b.heyzineEmbedUrl || "",
        download_file_url: b.downloadFileUrl || "",
        external_url: b.externalUrl || "",
        badge: b.badge || "",
        featured: Boolean(b.featured),
        active: b.active,
      })),
      ...INITIAL_MAGAZINES.map((m) => ({
        id: m.id,
        slug: m.slug,
        title: m.title,
        subtitle: m.subtitle || "",
        category: "magazine",
        price_usd: m.priceUsd,
        format: m.format,
        cover_image: m.coverImage,
        description: m.description,
        year_or_issue: m.yearOrIssue || "",
        heyzine_embed_url: m.heyzineEmbedUrl || "",
        download_file_url: m.downloadFileUrl || "",
        external_url: m.externalUrl || "",
        badge: m.badge || "",
        featured: Boolean(m.featured),
        active: m.active,
      })),
      ...INITIAL_MUSIC.map((m) => ({
        id: m.id,
        slug: m.id,
        title: m.title,
        subtitle: m.artist,
        category: "music",
        price_usd: m.priceUsd ?? 0,
        format: "digital",
        cover_image: m.coverImage,
        description: "",
        year_or_issue: "",
        heyzine_embed_url: "",
        download_file_url: "",
        external_url: m.streamingUrl || "",
        badge: "",
        featured: false,
        active: true,
      })),
    ];
    return NextResponse.json({ products: fallback });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_products")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ products: data || [] });
  } catch (error) {
    console.error("Admin catalog GET error:", error);
    return NextResponse.json(
      { error: "Failed to load catalog" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured" },
      { status: 503 }
    );
  }

  try {
    const body = await req.json();
    const title = String(body.title || "").trim();
    if (!title) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const slug =
      String(body.slug || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, "-") ||
      `${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;

    const id = String(body.id || slug);

    const payload = {
      id,
      slug,
      title,
      subtitle: body.subtitle || null,
      category: body.category || "book",
      price_usd: Number(body.price_usd || 0),
      format: body.format || "digital",
      cover_image: body.cover_image || "/images/ibaskin/hero-1.jpg",
      description: body.description || "",
      year_or_issue: body.year_or_issue || null,
      heyzine_embed_url: body.heyzine_embed_url || null,
      download_file_url: body.download_file_url || null,
      external_url: body.external_url || null,
      badge: body.badge || null,
      featured: Boolean(body.featured),
      active: body.active !== false,
    };

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_products")
      .insert(payload)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ product: data }, { status: 201 });
  } catch (error) {
    console.error("Admin catalog POST error:", error);
    return NextResponse.json(
      { error: "Failed to create product" },
      { status: 500 }
    );
  }
}
