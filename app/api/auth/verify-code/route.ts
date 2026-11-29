import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email =
      typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body?.code === "string" ? body.code.trim() : "";
    const purpose =
      typeof body?.purpose === "string" ? body.purpose : "library";

    if (!email || !code || code.length !== 6) {
      return NextResponse.json(
        { error: "Valid email and 6-digit code are required." },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        { error: "Database is not configured." },
        { status: 503 }
      );
    }

    const supabase = getSupabaseAdmin();

    const { data: otpRow, error: otpErr } = await supabase
      .from("ibaskin_otp_codes")
      .select("*")
      .eq("email", email)
      .eq("code", code)
      .eq("purpose", purpose)
      .eq("used", false)
      .gt("expires_at", new Date().toISOString())
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (otpErr || !otpRow) {
      return NextResponse.json(
        { error: "Invalid or expired code." },
        { status: 400 }
      );
    }

    await supabase
      .from("ibaskin_otp_codes")
      .update({ used: true })
      .eq("id", otpRow.id);

    const { data: orders, error: ordersErr } = await supabase
      .from("ibaskin_orders")
      .select("id, created_at, amount_usd, access_token, items")
      .eq("customer_email", email)
      .eq("payment_status", "paid")
      .order("created_at", { ascending: false });

    if (ordersErr) {
      console.error("verify-code orders fetch error:", ordersErr);
      return NextResponse.json(
        { error: "Could not load your library." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      orders: orders || [],
    });
  } catch (error) {
    console.error("verify-code error:", error);
    return NextResponse.json(
      { error: "Verification failed." },
      { status: 500 }
    );
  }
}
