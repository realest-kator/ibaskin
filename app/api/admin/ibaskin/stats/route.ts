import { NextRequest, NextResponse } from "next/server";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

export async function GET(req: NextRequest) {
  const admin = await verifyAdminRequest(req);
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const emptyStats = {
    total_orders: 0,
    paid_orders: 0,
    total_revenue_usd: 0,
    total_donations_usd: 0,
    pending_submissions: 0,
    pending_counseling: 0,
  };

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ stats: emptyStats });
  }

  try {
    const supabase = getSupabaseAdmin();

    const [ordersRes, donationsRes, submissionsRes, counselingRes] =
      await Promise.all([
        supabase.from("ibaskin_orders").select("payment_status, amount_usd"),
        supabase
          .from("ibaskin_donations")
          .select("payment_status, amount_usd"),
        supabase
          .from("ibaskin_story_submissions")
          .select("id", { count: "exact", head: true })
          .eq("status", "new"),
        supabase
          .from("ibaskin_counseling_requests")
          .select("id", { count: "exact", head: true })
          .eq("status", "pending"),
      ]);

    const orders = ordersRes.data || [];
    const paidOrders = orders.filter((o) => o.payment_status === "paid");
    const totalRevenueUsd = paidOrders.reduce(
      (sum, o) => sum + Number(o.amount_usd || 0),
      0
    );

    const donations = donationsRes.data || [];
    const totalDonationsUsd = donations
      .filter((d) => d.payment_status === "paid")
      .reduce((sum, d) => sum + Number(d.amount_usd || 0), 0);

    return NextResponse.json({
      stats: {
        total_orders: orders.length,
        paid_orders: paidOrders.length,
        total_revenue_usd: totalRevenueUsd,
        total_donations_usd: totalDonationsUsd,
        pending_submissions: submissionsRes.count || 0,
        pending_counseling: counselingRes.count || 0,
      },
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ stats: emptyStats });
  }
}
