import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";
import {
  sendOrderReceiptEmail,
  sendDonationReceiptEmail,
} from "@/lib/ibaskin-receipt-email";

// ── Flutterwave Webhook Handler ───────────────────────────────────────────────
// POST /api/flutterwave/webhook
//
// Handles:  charge.completed (idempotent)
// Security: Verifies verif-hash header against FLUTTERWAVE_WEBHOOK_HASH
// ─────────────────────────────────────────────────────────────────────────────

const FLW_WEBHOOK_HASH = process.env.FLUTTERWAVE_WEBHOOK_HASH || "";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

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

export async function POST(req: NextRequest) {
  try {
    const signature = req.headers.get("verif-hash");
    if (!FLW_WEBHOOK_HASH || signature !== FLW_WEBHOOK_HASH) {
      return NextResponse.json(
        { error: "Invalid webhook signature." },
        { status: 401 }
      );
    }

    const event = await req.json();

    if (
      event?.event === "charge.completed" &&
      event?.data?.status === "successful" &&
      String(event?.data?.currency || "").toUpperCase() === "USD"
    ) {
      const data = event.data;
      const reference: string = data.tx_ref;
      const supabase = createSupabase();

      const { data: order } = await supabase
        .from("ibaskin_orders")
        .select("*")
        .eq("paystack_reference", reference)
        .single();

      if (order && order.payment_status !== "paid") {
        const accessToken = generateAccessToken();
        const paidAt = new Date().toISOString();
        const { error: updateErr } = await supabase
          .from("ibaskin_orders")
          .update({
            payment_status: "paid",
            access_token: accessToken,
            access_expires_at: new Date(
              Date.now() + 365 * 24 * 60 * 60 * 1000
            ).toISOString(),
            paid_at: paidAt,
            paystack_response: data,
          })
          .eq("paystack_reference", reference);

        const recipientEmail =
          data?.customer?.email || order.customer_email || "";
        if (!updateErr && recipientEmail) {
          await sendOrderReceiptEmail({
            to: recipientEmail,
            customerName: order.customer_name || undefined,
            reference,
            amountUsd: Number(data?.amount || order.amount_usd || 0),
            items: order.items || [],
            accessUrl: `${getOrigin(req)}/access/${accessToken}`,
            paidAt,
          });
        }
      }

      const { data: donation } = await supabase
        .from("ibaskin_donations")
        .select("*")
        .eq("paystack_reference", reference)
        .single();

      if (donation && donation.payment_status !== "paid") {
        const paidAt = new Date().toISOString();
        const { error: donErr } = await supabase
          .from("ibaskin_donations")
          .update({
            payment_status: "paid",
            paid_at: paidAt,
            paystack_response: data,
          })
          .eq("paystack_reference", reference);

        const recipientEmail =
          data?.customer?.email || donation.donor_email || "";
        if (!donErr && recipientEmail) {
          await sendDonationReceiptEmail({
            to: recipientEmail,
            donorName: donation.donor_name || undefined,
            givingType: donation.giving_type || undefined,
            reference,
            amountUsd: Number(data?.amount || donation.amount_usd || 0),
            paidAt,
          });
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("Flutterwave webhook error:", err);
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
