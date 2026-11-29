import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ submissions: [] });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_story_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ submissions: data || [] });
  } catch (error) {
    console.error("Submissions GET error:", error);
    return NextResponse.json(
      { error: "Failed to load submissions" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const authorName = String(body.author_name || "").trim();
    const authorEmail = String(body.author_email || "").trim().toLowerCase();
    const title = String(body.title || "").trim();
    const excerpt = String(body.excerpt || "").trim();
    const content = String(body.content || "").trim();
    const category = String(body.category || "Faith").trim();

    if (!authorName || !authorEmail || !title || !content) {
      return NextResponse.json(
        { error: "Name, email, title, and story content are required." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json({ success: true, id: "local-preview" });
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_story_submissions")
      .insert({
        author_name: authorName,
        author_email: authorEmail,
        title,
        excerpt: excerpt || content.slice(0, 180),
        content,
        category,
        status: "new",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, submission: data }, { status: 201 });
  } catch (error) {
    console.error("Submissions POST error:", error);
    return NextResponse.json(
      { error: "Failed to submit story" },
      { status: 500 }
    );
  }
}
