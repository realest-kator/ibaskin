import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// ── Paystack Transaction Verification ────────────────────────────────────────
// GET /api/paystack/verify?reference=ib_xxx&orderType=catalog|donation
//
// 1. Verifies reference with Paystack API
// 2. Confirms amount matches server-side record (no client-side price trust)
// 3. Marks order/donation as paid in Supabase
// 4. Generates access_token for catalog orders
// 5. Sends confirmation email via Resend
// ─────────────────────────────────────────────────────────────────────────────

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";
const PAYSTACK_USD_TO_NGN_RATE = Number(process.env.PAYSTACK_USD_TO_NGN_RATE || "1600");
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const RESEND_API_KEY = process.env.RESEND_API_KEY || "";
const FROM_EMAIL =
  process.env.RESEND_FROM_EMAIL || "iBaskin Media <no-reply@ibaskin.media>";

function getOrigin(req: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_APP_URL;
  if (configured && !configured.includes("localhost")) {
    return configured.replace(/\/$/, "");
  }
  return req.nextUrl.origin;
}

function createSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
}

function generateAccessToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const reference = searchParams.get("reference");
  const orderType = searchParams.get("orderType") || "catalog";

  if (!reference) {
    return NextResponse.json(
      { error: "Missing payment reference." },
      { status: 400 }
    );
  }

  try {
    // ── 1. Verify with Paystack ───────────────────────────────────────────────
    const psRes = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
        cache: "no-store",
      }
    );

    const psData = await psRes.json();

    if (!psData.status || psData.data?.status !== "success") {
      return NextResponse.json(
        { success: false, error: "Payment not confirmed by Paystack." },
        { status: 402 }
      );
    }

    const paidSubunit: number = Number(psData.data.amount || 0);
    const paidCurrency: string = (psData.data.currency || "USD").toUpperCase();
    const metaSubunit: number = Number(psData.data.metadata?.expected_charge_subunit || 0);
    const paidAmountUsd =
      Number(psData.data.metadata?.usd_amount) ||
      (paidCurrency === "NGN"
        ? paidSubunit / 100 / (PAYSTACK_USD_TO_NGN_RATE > 0 ? PAYSTACK_USD_TO_NGN_RATE : 1600)
        : paidSubunit / 100);
    const customerEmail: string = psData.data.customer?.email || "";

    const supabase = createSupabase();

    // ── 2. Handle Catalog Order ───────────────────────────────────────────────
    if (orderType === "catalog") {
      const { data: order } = await supabase
        .from("ibaskin_orders")
        .select("*")
        .eq("paystack_reference", reference)
        .single();

      if (!order) {
        return NextResponse.json(
          { error: "Order not found." },
          { status: 404 }
        );
      }

      if (order.payment_status === "paid") {
        // Idempotent — already processed
        return NextResponse.json({
          success: true,
          accessToken: order.access_token,
        });
      }

      // Validate amount matches (supports both USD and NGN converted orders)
      const rate = PAYSTACK_USD_TO_NGN_RATE > 0 ? PAYSTACK_USD_TO_NGN_RATE : 1600;
      const expectedSubunit =
        metaSubunit > 0
          ? metaSubunit
          : paidCurrency === "NGN"
          ? Math.round(Number(order.amount_usd) * rate * 100)
          : Math.round(Number(order.amount_usd) * 100);

      if (Math.abs(paidSubunit - expectedSubunit) > 100) {
        return NextResponse.json(
          { error: "Payment amount mismatch. Please contact support." },
          { status: 402 }
        );
      }

      const accessToken = generateAccessToken();
      const expiresAt = new Date(
        Date.now() + 365 * 24 * 60 * 60 * 1000
      ).toISOString(); // 1 year

      await supabase
        .from("ibaskin_orders")
        .update({
          payment_status: "paid",
          access_token: accessToken,
          access_expires_at: expiresAt,
          paid_at: new Date().toISOString(),
          paystack_response: psData.data,
        })
        .eq("paystack_reference", reference);

      // Send receipt + access email
      if (RESEND_API_KEY && customerEmail) {
        const accessUrl = `${getOrigin(req)}/access/${accessToken}`;
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: FROM_EMAIL,
            to: [customerEmail],
            subject: `Your iBaskin Order: Read Online and Download`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #1f1e1d; line-height: 1.5;">
                <div style="margin-bottom: 32px;">
                  <p style="font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #0d503f; margin: 0; font-weight: 600;">
                    iBaskin Media
                  </p>
                </div>
                <h1 style="font-size: 20px; margin: 0 0 20px; font-weight: 600;">Your order is ready</h1>
                <p style="font-size: 15px; color: #666662; margin: 0 0 24px;">
                  Payment of $${paidAmountUsd.toFixed(2)} USD confirmed. Your purchase is ready to access.
                </p>
                <a href="${accessUrl}" style="display: inline-block; padding: 14px 28px; background: #0d503f; color: white; text-decoration: none; font-family: inherit; font-size: 14px; font-weight: 600; border-radius: 4px; margin-bottom: 24px;">
                  Access Your Library
                </a>
                <p style="font-size: 13px; color: #757575; margin: 0;">
                  Bookmark this link to return anytime: <span style="word-break: break-all;">${accessUrl}</span>
                </p>
                <p style="font-size: 13px; color: #757575; margin: 12px 0 0;">
                  No account needed. Keep this email for your records.
                </p>
              </div>
            `,
          }),
        });
      }

      return NextResponse.json({ success: true, accessToken });

    // ── 3. Handle Donation ────────────────────────────────────────────────────
    } else if (orderType === "donation") {
      const { data: donation } = await supabase
        .from("ibaskin_donations")
        .select("*")
        .eq("paystack_reference", reference)
        .single();

      if (!donation) {
        return NextResponse.json(
          { error: "Donation record not found." },
          { status: 404 }
        );
      }

      if (donation.payment_status === "paid") {
        return NextResponse.json({ success: true });
      }

      await supabase
        .from("ibaskin_donations")
        .update({
          payment_status: "paid",
          paid_at: new Date().toISOString(),
          paystack_response: psData.data,
        })
        .eq("paystack_reference", reference);

      // Send donation receipt
      if (RESEND_API_KEY && customerEmail) {
        await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${RESEND_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            from: FROM_EMAIL,
            to: [customerEmail],
            subject: `iBaskin Foundation: Gift Receipt`,
            html: `
              <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; padding: 32px 24px; color: #1f1e1d; line-height: 1.5;">
                <div style="margin-bottom: 32px;">
                  <p style="font-size: 12px; letter-spacing: 1px; text-transform: uppercase; color: #0d503f; margin: 0; font-weight: 600;">
                    iBaskin Foundation
                  </p>
                </div>
                <h1 style="font-size: 20px; margin: 0 0 20px; font-weight: 600;">Thank you for your gift</h1>
                <p style="font-size: 15px; color: #666662; margin: 0 0 16px;">
                  Your ${donation.giving_type === "partner" ? "partnership gift" : "gift"} of $${paidAmountUsd.toFixed(2)} USD has been received. Here's what it supports:
                </p>
                <ul style="font-size: 14px; color: #666662; margin: 16px 0; padding-left: 20px;">
                  <li style="margin-bottom: 8px;">The Listening Ear: free faith-based counseling for anyone who needs it</li>
                  <li>Ongoing outreach and content creation that matters</li>
                </ul>
                <p style="font-size: 14px; color: #666662; margin: 20px 0 0;">
                  Your contribution makes a real difference. Thank you for partnering with us.
                </p>
              </div>
            `,
          }),
        });
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid orderType." }, { status: 400 });
  } catch (err) {
    console.error("Paystack verify error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
