import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// ── Paystack Webhook Handler ──────────────────────────────────────────────────
// POST /api/paystack/webhook
//
// Handles:  charge.success  (idempotent — works even if user closes browser)
// Security: Verifies x-paystack-signature (HMAC-SHA512)
// ─────────────────────────────────────────────────────────────────────────────

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

function createSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
}

function generateAccessToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();

    // ── Verify Paystack Signature ─────────────────────────────────────────────
    const signature = req.headers.get("x-paystack-signature");
    const hash = crypto
      .createHmac("sha512", PAYSTACK_SECRET)
      .update(rawBody)
      .digest("hex");

    if (hash !== signature) {
      return NextResponse.json(
        { error: "Invalid signature." },
        { status: 401 }
      );
    }

    const event = JSON.parse(rawBody);

    if (event.event === "charge.success") {
      const data = event.data;
      const reference: string = data.reference;
      const paidAmountUsd = data.amount / 100;

      const supabase = createSupabase();

      // Try catalog order first
      const { data: order } = await supabase
        .from("ibaskin_orders")
        .select("*")
        .eq("paystack_reference", reference)
        .single();

      if (order && order.payment_status !== "paid") {
        const accessToken = generateAccessToken();
        await supabase
          .from("ibaskin_orders")
          .update({
            payment_status: "paid",
            access_token: accessToken,
            access_expires_at: new Date(
              Date.now() + 365 * 24 * 60 * 60 * 1000
            ).toISOString(),
            paid_at: new Date().toISOString(),
            paystack_response: data,
          })
          .eq("paystack_reference", reference);
      }

      // Try donation
      const { data: donation } = await supabase
        .from("ibaskin_donations")
        .select("*")
        .eq("paystack_reference", reference)
        .single();

      if (donation && donation.payment_status !== "paid") {
        await supabase
          .from("ibaskin_donations")
          .update({
            payment_status: "paid",
            paid_at: new Date().toISOString(),
            paystack_response: data,
          })
          .eq("paystack_reference", reference);
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Webhook error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
