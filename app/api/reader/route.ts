import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";
import { INITIAL_BOOKS, INITIAL_MAGAZINES } from "@/app/data/ibaskin";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("orderId");
  const itemId = searchParams.get("itemId");
  const token = searchParams.get("token");

  if (!orderId || !itemId || !token || token.length < 32) {
    return NextResponse.json(
      { error: "Invalid access parameters." },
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

  const { data: order, error: orderErr } = await supabase
    .from("ibaskin_orders")
    .select("id, payment_status, access_token, access_expires_at, items")
    .eq("id", orderId)
    .eq("access_token", token)
    .eq("payment_status", "paid")
    .maybeSingle();

  if (orderErr || !order) {
    return NextResponse.json(
      { error: "Access denied or order not found." },
      { status: 403 }
    );
  }

  if (
    order.access_expires_at &&
    new Date(order.access_expires_at) < new Date()
  ) {
    return NextResponse.json(
      { error: "Access link has expired." },
      { status: 403 }
    );
  }

  const items: Array<{ id: string }> = order.items || [];
  if (!items.some((i) => i.id === itemId)) {
    return NextResponse.json(
      { error: "Item not included in this order." },
      { status: 403 }
    );
  }

  const { data: product } = await supabase
    .from("ibaskin_products")
    .select("heyzine_embed_url, title")
    .eq("id", itemId)
    .maybeSingle();

  let heyzineUrl = product?.heyzine_embed_url;
  if (!heyzineUrl) {
    const seed = [...INITIAL_BOOKS, ...INITIAL_MAGAZINES].find(
      (p) => p.id === itemId
    );
    heyzineUrl = seed?.heyzineEmbedUrl;
  }

  if (!heyzineUrl) {
    return NextResponse.json(
      {
        error:
          "Online flipbook is not yet linked for this title. Please use the download option or contact iBaskinmedia@gmail.com.",
      },
      { status: 404 }
    );
  }

  return NextResponse.redirect(heyzineUrl);
}
