import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";

// ── Paystack USD Checkout Initialization ──────────────────────────────────────
// POST /api/paystack/initialize
//
// Accepts two shapes:
//   { orderType: "catalog", customerName, customerEmail, items: [...] }
//   { orderType: "donation", givingType, amountUsd, customerName, customerEmail, note }
//
// Returns: { authorizationUrl, reference }
// ─────────────────────────────────────────────────────────────────────────────

const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const APP_URL =
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

function createSupabase() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);
}

function generateReference(): string {
  return `ib_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
}

function usdCents(usd: number): number {
  return Math.round(usd * 100);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { orderType, customerName, customerEmail } = body;

    if (!customerName?.trim() || !customerEmail?.trim()) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    const reference = generateReference();
    let amountUsd = 0;
    let metadata: Record<string, unknown> = {};

    // ── Catalog order (books / magazines) ────────────────────────────────────
    if (orderType === "catalog") {
      const { items } = body as {
        items: Array<{
          id: string;
          title: string;
          category: string;
          quantity: number;
          priceUsd: number;
        }>;
      };

      if (!Array.isArray(items) || items.length === 0) {
        return NextResponse.json(
          { error: "No items in cart." },
          { status: 400 }
        );
      }

      amountUsd = items.reduce(
        (sum, item) => sum + item.priceUsd * item.quantity,
        0
      );

      if (amountUsd < 0.5) {
        return NextResponse.json(
          { error: "Order total must be at least $0.50 USD." },
          { status: 400 }
        );
      }

      metadata = {
        order_type: "catalog",
        customer_name: customerName,
        items: items.map((i) => ({
          id: i.id,
          title: i.title,
          category: i.category,
          quantity: i.quantity,
          price_usd: i.priceUsd,
        })),
      };

      // Insert pending order into Supabase
      const supabase = createSupabase();
      await supabase.from("ibaskin_orders").insert({
        paystack_reference: reference,
        order_type: "catalog",
        customer_name: customerName.trim(),
        customer_email: customerEmail.trim(),
        amount_usd: amountUsd,
        currency: "USD",
        payment_status: "pending",
        items: metadata.items,
        created_at: new Date().toISOString(),
      });

    // ── Donation / Foundation gift ────────────────────────────────────────────
    } else if (orderType === "donation") {
      const { givingType, amountUsd: rawAmount, note } = body;
      amountUsd = Number(rawAmount);

      if (!Number.isFinite(amountUsd) || amountUsd < 1) {
        return NextResponse.json(
          { error: "Donation amount must be at least $1.00 USD." },
          { status: 400 }
        );
      }

      metadata = {
        order_type: "donation",
        giving_type: givingType || "one_time",
        customer_name: customerName,
        note: note || "",
      };

      const supabase = createSupabase();
      await supabase.from("ibaskin_donations").insert({
        paystack_reference: reference,
        giving_type: givingType || "one_time",
        donor_name: customerName.trim(),
        donor_email: customerEmail.trim(),
        amount_usd: amountUsd,
        currency: "USD",
        payment_status: "pending",
        note: note?.trim() || null,
        created_at: new Date().toISOString(),
      });

    } else {
      return NextResponse.json(
        { error: "Invalid orderType." },
        { status: 400 }
      );
    }

    // ── Call Paystack initialize API ──────────────────────────────────────────
    const paystackRes = await fetch(
      "https://api.paystack.co/transaction/initialize",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${PAYSTACK_SECRET}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: customerEmail.trim(),
          amount: usdCents(amountUsd),
          currency: "USD",
          reference,
          callback_url: `${APP_URL}/checkout/verify?reference=${reference}&orderType=${orderType}`,
          metadata: {
            custom_fields: [
              {
                display_name: "Customer Name",
                variable_name: "customer_name",
                value: customerName.trim(),
              },
            ],
            ...metadata,
          },
        }),
      }
    );

    const paystackData = await paystackRes.json();

    if (!paystackData.status || !paystackData.data?.authorization_url) {
      console.error("Paystack init error:", paystackData);
      return NextResponse.json(
        {
          error:
            paystackData.message ||
            "Failed to initialize Paystack transaction.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      authorizationUrl: paystackData.data.authorization_url,
      reference,
      accessCode: paystackData.data.access_code,
    });
  } catch (err) {
    console.error("Paystack initialize error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
