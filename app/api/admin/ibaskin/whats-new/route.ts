import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { INITIAL_WHATS_NEW } from "@/app/data/ibaskin";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({
      items: INITIAL_WHATS_NEW.map((w) => ({
        id: w.id,
        title: w.title,
        tag: w.tag,
        summary: w.summary,
        date: w.date,
        image: w.image || "",
        cta_label: w.ctaLabel || "",
        cta_href: w.ctaHref || "",
        pinned: Boolean(w.pinned),
        status: "published",
      })),
    });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_whats_new")
      .select("*")
      .order("pinned", { ascending: false })
      .order("date", { ascending: false });

    if (error) throw error;
    return NextResponse.json({ items: data || [] });
  } catch (error) {
    console.error("WhatsNew GET error:", error);
    return NextResponse.json(
      { error: "Failed to load updates" },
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
      { error: "Supabase not configured" },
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

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_whats_new")
      .insert({
        title,
        tag: body.tag || "Update",
        summary: body.summary || "",
        date: body.date || new Date().toISOString().slice(0, 10),
        image: body.image || null,
        cta_label: body.cta_label || null,
        cta_href: body.cta_href || null,
        pinned: Boolean(body.pinned),
        status: body.status || "published",
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ item: data }, { status: 201 });
  } catch (error) {
    console.error("WhatsNew POST error:", error);
    return NextResponse.json(
      { error: "Failed to create update" },
      { status: 500 }
    );
  }
}
