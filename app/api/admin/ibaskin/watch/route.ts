import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { INITIAL_WATCH } from "@/app/data/ibaskin";

export async function GET(req: NextRequest) {
  const auth = await verifyAdminRequest(req);
  if (!auth) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ videos: INITIAL_WATCH });
  }

  const sb = getSupabaseAdmin();
  const { data, error } = await sb
    .from("ibaskin_watch")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ videos: data ?? [] });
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
    .from("ibaskin_watch")
    .insert({
      title: body.title,
      episode: body.episode ?? "",
      category: body.category ?? "Episode",
      youtube_embed_url: body.youtubeEmbedUrl ?? "",
      youtube_url: body.youtubeUrl ?? "",
      description: body.description ?? "",
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ video: data }, { status: 201 });
}
