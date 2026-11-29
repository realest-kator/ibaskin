import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { brand } from "@/lib/brand";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const defaults = {
    brand_email: brand.email,
    social_youtube: brand.social.youtube,
    social_instagram: brand.social.instagram,
    social_facebook: brand.social.facebook,
    social_tiktok: brand.social.tiktok,
  };

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ settings: defaults });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data } = await supabase
      .from("site_settings")
      .select("settings")
      .eq("id", "ibaskin")
      .maybeSingle();

    return NextResponse.json({ settings: data?.settings || defaults });
  } catch {
    return NextResponse.json({ settings: defaults });
  }
}

export async function PUT(req: NextRequest) {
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
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("site_settings")
      .upsert(
        {
          id: "ibaskin",
          settings: body,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ success: true, settings: body });
  } catch (error) {
    console.error("Settings PUT error:", error);
    return NextResponse.json(
      { error: "Failed to save settings" },
      { status: 500 }
    );
  }
}
