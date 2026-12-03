import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";
import { INITIAL_BOOKS, INITIAL_MAGAZINES } from "@/app/data/ibaskin";

// ── Flutterwave USD Checkout Initialization ───────────────────────────────────
// POST /api/flutterwave/initialize
//
// Accepts two shapes:
//   { orderType: "catalog", customerName, customerEmail, items: [...] }
//   { orderType: "donation", givingType, amountUsd, customerName, customerEmail, note }
//
// Returns: { authorizationUrl, reference }
// ─────────────────────────────────────────────────────────────────────────────

const FLW_SECRET = process.env.FLUTTERWAVE_SECRET_KEY || "";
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

function generateReference(): string {
  return `ib_flw_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
}

export async function POST(req: NextRequest) {
  try {
    if (!FLW_SECRET) {
      return NextResponse.json(
        {
          error:
            "Flutterwave is not configured on the server (missing FLUTTERWAVE_SECRET_KEY).",
        },
        { status: 503 }
      );
    }

    if (
      !SUPABASE_URL ||
      !SUPABASE_SERVICE_KEY ||
      SUPABASE_SERVICE_KEY.startsWith("your-")
    ) {
      return NextResponse.json(
        { error: "Database is not configured on the server." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const { orderType, customerName, customerEmail } = body;

    if (!customerName?.trim() || !customerEmail?.trim()) {
      return NextResponse.json(
        { error: "Name and email are required." },
        { status: 400 }
      );
    }

    const reference = generateReference();
    const origin = getOrigin(req);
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

      const supabase = createSupabase();
      const itemIds = items.map((i) => i.id);
      const { data: dbProducts } = await supabase
        .from("ibaskin_products")
        .select("id, title, category, price_usd")
        .in("id", itemIds);

      const dbMap = new Map((dbProducts || []).map((p) => [p.id, p]));
      const seedMap = new Map(
        [...INITIAL_BOOKS, ...INITIAL_MAGAZINES].map((p) => [p.id, p])
      );

      const resolvedItems = items.map((i) => {
        const qty = Math.max(1, Math.floor(Number(i.quantity) || 1));
        const dbProd = dbMap.get(i.id);
        const seedProd = seedMap.get(i.id);
        const unitPrice = dbProd
          ? Number(dbProd.price_usd)
          : seedProd
          ? seedProd.priceUsd
          : Number(i.priceUsd);
        return {
          id: i.id,
          title: dbProd?.title || seedProd?.title || i.title,
          category: dbProd?.category || seedProd?.category || i.category,
          quantity: qty,
          price_usd: unitPrice,
        };
      });

      amountUsd = Number(
        resolvedItems
          .reduce((sum, item) => sum + item.price_usd * item.quantity, 0)
          .toFixed(2)
      );

      if (!Number.isFinite(amountUsd) || amountUsd < 0.5) {
        return NextResponse.json(
          { error: "Order total must be at least $0.50 USD." },
          { status: 400 }
        );
      }

      metadata = {
        order_type: "catalog",
        customer_name: customerName.trim(),
        item_ids: resolvedItems.map((i) => i.id).join(","),
        item_count: String(resolvedItems.length),
      };

      const { error: insertError } = await supabase
        .from("ibaskin_orders")
        .insert({
          paystack_reference: reference,
          order_type: "catalog",
          customer_name: customerName.trim(),
          customer_email: customerEmail.trim(),
          amount_usd: amountUsd,
          currency: "USD",
          payment_status: "pending",
          items: resolvedItems,
          created_at: new Date().toISOString(),
        });

      if (insertError) {
        console.error("Supabase order insert error:", insertError);
        return NextResponse.json(
          { error: "Could not create order record. Please try again." },
          { status: 500 }
        );
      }

    // ── Donation / Foundation gift ────────────────────────────────────────────
    } else if (orderType === "donation") {
      const { givingType, amountUsd: rawAmount, note } = body;
      amountUsd = Number(Number(rawAmount).toFixed(2));

      if (!Number.isFinite(amountUsd) || amountUsd < 1) {
        return NextResponse.json(
          { error: "Donation amount must be at least $1.00 USD." },
          { status: 400 }
        );
      }

      metadata = {
        order_type: "donation",
        giving_type: String(givingType || "one_time"),
        customer_name: customerName.trim(),
        ...(note ? { note: String(note).slice(0, 200) } : {}),
      };

      const supabase = createSupabase();
      const { error: insertError } = await supabase
        .from("ibaskin_donations")
        .insert({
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

      if (insertError) {
        console.error("Supabase donation insert error:", insertError);
        return NextResponse.json(
          { error: "Could not create donation record. Please try again." },
          { status: 500 }
        );
      }
    } else {
      return NextResponse.json(
        { error: "Invalid orderType." },
        { status: 400 }
      );
    }

    // ── Call Flutterwave v3 Standard Payment API (USD) ────────────────────────
    const flwRes = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${FLW_SECRET}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        tx_ref: reference,
        amount: amountUsd,
        currency: "USD",
        payment_options: "card, paypal, applepay, googlepay",
        redirect_url: `${origin}/checkout/verify?reference=${encodeURIComponent(
          reference
        )}&orderType=${orderType}`,
        customer: {
          email: customerEmail.trim(),
          name: customerName.trim(),
        },
        customizations: {
          title: "iBaskin Media",
          description:
            orderType === "donation"
              ? "iBaskin Foundation Gift"
              : "iBaskin Media Digital Order",
        },
        meta: metadata,
      }),
    });

    const flwData = await flwRes.json();

    if (flwData.status !== "success" || !flwData.data?.link) {
      console.error("Flutterwave init error:", flwData);
      return NextResponse.json(
        {
          error:
            flwData.message ||
            "Failed to initialize Flutterwave USD transaction.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      authorizationUrl: flwData.data.link,
      reference,
    });
  } catch (err) {
    console.error("Flutterwave initialize error:", err);
    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
