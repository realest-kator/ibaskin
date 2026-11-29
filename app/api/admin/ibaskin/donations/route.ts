import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ donations: [], total_usd: 0 });
  }

  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_donations")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    const donations = data || [];
    const totalUsd = donations
      .filter((d) => d.payment_status === "paid")
      .reduce((sum, d) => sum + Number(d.amount_usd || 0), 0);

    return NextResponse.json({ donations, total_usd: totalUsd });
  } catch (error) {
    console.error("Admin donations GET error:", error);
    return NextResponse.json(
      { error: "Failed to load donations" },
      { status: 500 }
    );
  }
}
