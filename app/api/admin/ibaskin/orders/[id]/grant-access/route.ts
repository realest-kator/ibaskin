import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { Resend } from "resend";
import { verifyAdminRequest } from "@/lib/adminAuth";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { brand } from "@/lib/brand";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;
    const supabase = getSupabaseAdmin();

    const { data: order, error: fetchErr } = await supabase
      .from("ibaskin_orders")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchErr || !order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const accessToken =
      order.access_token || crypto.randomBytes(32).toString("hex");
    const expiresAt = new Date(
      Date.now() + 365 * 24 * 60 * 60 * 1000
    ).toISOString();

    const { error: updateErr } = await supabase
      .from("ibaskin_orders")
      .update({
        payment_status: "paid",
        fulfillment_status: "delivered",
        access_token: accessToken,
        access_expires_at: expiresAt,
        paid_at: order.paid_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    const accessUrl = `${brand.appUrl}/access/${accessToken}`;
    if (process.env.RESEND_API_KEY && order.customer_email) {
      const resend = new Resend(process.env.RESEND_API_KEY);
      const from =
        process.env.RESEND_FROM || `${brand.name} <${brand.email}>`;
      await resend.emails.send({
        from,
        to: order.customer_email,
        subject: `Your ${brand.name} Library Access`,
        html: `
          <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; padding: 32px; color: #1f1e1d;">
            <p style="font-size: 12px; letter-spacing: 2px; text-transform: uppercase; color: #0d503f;">${brand.name}</p>
            <h1 style="font-size: 24px;">Your reading access is ready</h1>
            <p style="font-size: 15px; color: #666662; line-height: 1.6;">
              Hello ${order.customer_name || "Friend"}, your access to your purchased items has been activated.
            </p>
            <p style="margin: 24px 0;">
              <a href="${accessUrl}" style="display: inline-block; background: #0d503f; color: #ffffff; padding: 12px 24px; text-decoration: none; font-size: 14px;">
                Open My Library
              </a>
            </p>
            <p style="font-size: 12px; color: #757575;">Direct link: ${accessUrl}</p>
          </div>
        `,
      });
    }

    return NextResponse.json({ success: true, accessToken, accessUrl });
  } catch (error) {
    console.error("Grant access error:", error);
    return NextResponse.json(
      { error: "Failed to grant access" },
      { status: 500 }
    );
  }
}
