import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import crypto from "crypto";
import { INITIAL_BOOKS, INITIAL_MAGAZINES } from "@/app/data/ibaskin";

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
const PAYSTACK_CURRENCY = (process.env.PAYSTACK_CURRENCY || "NGN").toUpperCase() === "USD" ? "USD" : "NGN";
const PAYSTACK_USD_TO_NGN_RATE = Number(process.env.PAYSTACK_USD_TO_NGN_RATE || "1600");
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
  return `ib_${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
}

function paystackSubunits(usd: number): number {
  if (PAYSTACK_CURRENCY === "USD") {
    return Math.round(usd * 100);
  }
  const rate = Number.isFinite(PAYSTACK_USD_TO_NGN_RATE) && PAYSTACK_USD_TO_NGN_RATE > 0 ? PAYSTACK_USD_TO_NGN_RATE : 1600;
  return Math.round(usd * rate * 100);
}

export async function POST(req: NextRequest) {
  try {
    if (!PAYSTACK_SECRET) {
      return NextResponse.json(
        { error: "Paystack is not configured on the server (missing PAYSTACK_SECRET_KEY)." },
        { status: 503 }
      );
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY || SUPABASE_SERVICE_KEY.startsWith("your-")) {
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

      // Resolve authoritative server-side prices from Supabase / seed catalog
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

      amountUsd = resolvedItems.reduce(
        (sum, item) => sum + item.price_usd * item.quantity,
        0
      );

      if (!Number.isFinite(amountUsd) || amountUsd < 0.5) {
        return NextResponse.json(
          { error: "Order total must be at least $0.50 USD." },
          { status: 400 }
        );
      }

      metadata = {
        order_type: "catalog",
        customer_name: customerName,
        items: resolvedItems,
      };

      // Insert pending order into Supabase and abort if DB insert fails
      const { error: insertError } = await supabase.from("ibaskin_orders").insert({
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
      const { error: insertError } = await supabase.from("ibaskin_donations").insert({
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

    // ── Call Paystack initialize API ──────────────────────────────────────────
    const chargeAmountSubunits = paystackSubunits(amountUsd);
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
          amount: chargeAmountSubunits,
          currency: PAYSTACK_CURRENCY,
          reference,
          callback_url: `${origin}/checkout/verify?reference=${reference}&orderType=${orderType}`,
          metadata: {
            custom_fields: [
              {
                display_name: "Customer Name",
                variable_name: "customer_name",
                value: customerName.trim(),
              },
            ],
            expected_charge_currency: PAYSTACK_CURRENCY,
            expected_charge_subunit: chargeAmountSubunits,
            usd_amount: amountUsd,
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
