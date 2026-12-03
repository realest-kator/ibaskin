import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// ── Flutterwave USD Transaction Verification ──────────────────────────────────
// GET /api/flutterwave/verify?reference=ib_flw_xxx&transaction_id=12345&orderType=catalog|donation
// ─────────────────────────────────────────────────────────────────────────────

const FLW_SECRET = process.env.FLUTTERWAVE_SECRET_KEY || "";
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
  const reference =
    searchParams.get("reference") || searchParams.get("tx_ref");
  const transactionId = searchParams.get("transaction_id");
  const orderType = searchParams.get("orderType") || "catalog";

  if (!reference) {
    return NextResponse.json(
      { error: "Missing payment reference." },
      { status: 400 }
    );
  }

  if (!FLW_SECRET) {
    return NextResponse.json(
      {
        error:
          "Flutterwave is not configured on the server (missing FLUTTERWAVE_SECRET_KEY).",
      },
      { status: 503 }
    );
  }

  try {
    // ── 1. Verify with Flutterwave API ────────────────────────────────────────
    const verifyUrl = transactionId
      ? `https://api.flutterwave.com/v3/transactions/${encodeURIComponent(
          transactionId
        )}/verify`
      : `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(
          reference
        )}`;

    const flwRes = await fetch(verifyUrl, {
      headers: { Authorization: `Bearer ${FLW_SECRET}` },
      cache: "no-store",
    });

    const flwData = await flwRes.json();
    const txData = Array.isArray(flwData.data) ? flwData.data[0] : flwData.data;
    const txStatus = String(txData?.status || "").toLowerCase();

    if (
      flwData.status !== "success" ||
      (txStatus !== "successful" && txStatus !== "completed") ||
      txData?.tx_ref !== reference
    ) {
      return NextResponse.json(
        {
          success: false,
          error:
            txData?.processor_response ||
            flwData.message ||
            "Payment not confirmed by Flutterwave.",
        },
        { status: 402 }
      );
    }

    const paidAmountUsd = Number(txData.amount || 0);
    const paidCurrency = String(txData.currency || "").toUpperCase();
    const customerEmail: string = txData.customer?.email || "";

    if (paidCurrency !== "USD") {
      return NextResponse.json(
        { success: false, error: "Expected USD currency." },
        { status: 402 }
      );
    }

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
        return NextResponse.json({
          success: true,
          accessToken: order.access_token,
        });
      }

      if (paidAmountUsd + 0.01 < Number(order.amount_usd)) {
        return NextResponse.json(
          { error: "Payment amount mismatch. Please contact support." },
          { status: 402 }
        );
      }

      const accessToken = generateAccessToken();
      const expiresAt = new Date(
        Date.now() + 365 * 24 * 60 * 60 * 1000
      ).toISOString();

      const { error: updateErr } = await supabase
        .from("ibaskin_orders")
        .update({
          payment_status: "paid",
          access_token: accessToken,
          access_expires_at: expiresAt,
          paid_at: new Date().toISOString(),
          paystack_response: txData,
        })
        .eq("paystack_reference", reference);

      if (updateErr) {
        console.error("Supabase order update error:", updateErr);
        return NextResponse.json(
          { error: "Could not finalize order access. Please contact support." },
          { status: 500 }
        );
      }

      if (RESEND_API_KEY && customerEmail) {
        try {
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
              <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #1f1e1d;">
                <h2 style="font-size: 24px; margin-bottom: 8px;">Thank you for your order.</h2>
                <p style="color: #666662; margin-bottom: 20px;">
                  Payment of <strong>$${paidAmountUsd.toFixed(2)} USD</strong> confirmed via Flutterwave.
                </p>
                <p style="margin-bottom: 8px;">Click the link below to access your purchase — read online or download:</p>
                <a href="${accessUrl}" style="display: inline-block; padding: 12px 24px; background: #0d503f; color: white; text-decoration: none; font-family: sans-serif; font-size: 14px; font-weight: 600; margin-bottom: 20px;">
                  Open My Library
                </a>
                <p style="font-size: 12px; color: #757575;">
                  Save this email — your personal access link is <a href="${accessUrl}">${accessUrl}</a>.
                  No account needed to return anytime.
                </p>
              </div>
            `,
            }),
          });
        } catch (emailErr) {
          console.error("Resend order email error:", emailErr);
        }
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

      if (paidAmountUsd + 0.01 < Number(donation.amount_usd)) {
        return NextResponse.json(
          { error: "Donation amount mismatch. Please contact support." },
          { status: 402 }
        );
      }

      const { error: donUpdateErr } = await supabase
        .from("ibaskin_donations")
        .update({
          payment_status: "paid",
          paid_at: new Date().toISOString(),
          paystack_response: txData,
        })
        .eq("paystack_reference", reference);

      if (donUpdateErr) {
        console.error("Supabase donation update error:", donUpdateErr);
        return NextResponse.json(
          { error: "Could not record confirmed donation." },
          { status: 500 }
        );
      }

      if (RESEND_API_KEY && customerEmail) {
        try {
          await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              Authorization: `Bearer ${RESEND_API_KEY}`,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              from: FROM_EMAIL,
              to: [customerEmail],
              subject: `iBaskin Foundation — Gift Receipt`,
              html: `
              <div style="font-family: Georgia, serif; max-width: 560px; margin: 0 auto; color: #1f1e1d;">
                <h2 style="font-size: 24px; margin-bottom: 8px;">Thank you for your gift.</h2>
                <p style="color: #666662;">
                  Your ${
                    donation.giving_type === "partner"
                      ? "partnership gift"
                      : "one-time gift"
                  } of <strong>$${paidAmountUsd.toFixed(
                2
              )} USD</strong> has been received by the iBaskin Foundation.
                </p>
                <p style="margin-top: 16px; font-size: 14px; color: #666662;">
                  Your generosity supports The Listening Ear (free faith-based counseling) and ongoing outreach.
                  Thank you for partnering with us.
                </p>
              </div>
            `,
            }),
          });
        } catch (emailErr) {
          console.error("Resend donation email error:", emailErr);
        }
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid orderType." }, { status: 400 });
  } catch (err) {
    console.error("Flutterwave verify error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
