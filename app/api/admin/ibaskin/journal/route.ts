import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { INITIAL_JOURNAL } from "@/app/data/ibaskin";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ articles: INITIAL_JOURNAL });
  }

  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("ibaskin_journal")
    .select("*")
    .order("published_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
}

export async function POST(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 503 });
  }

  const body = await req.json();
  const sb = getSupabaseAdmin();

  const { data, error } = await sb
    .from("ibaskin_journal")
    .insert({
      slug: body.slug,
      title: body.title,
      category: body.category ?? "Faith",
      read_time: body.readTime ?? "5 min read",
      excerpt: body.excerpt ?? "",
      cover_image: body.coverImage ?? "",
      published_at: body.publishedAt ?? new Date().toISOString().split("T")[0],
      content: body.content ?? [],
      status: body.status ?? "published",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ article: data }, { status: 201 });
}
