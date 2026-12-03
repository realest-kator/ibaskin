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
    .select("download_file_url, title")
    .eq("id", itemId)
    .maybeSingle();

  let downloadUrl = product?.download_file_url;
  if (!downloadUrl) {
    const seed = [...INITIAL_BOOKS, ...INITIAL_MAGAZINES].find(
      (p) => p.id === itemId
    );
    downloadUrl = seed?.downloadFileUrl;
  }

  if (!downloadUrl) {
    return NextResponse.json(
      {
        error:
          "Download file is not yet uploaded for this title. Please contact iBaskinmedia@gmail.com.",
      },
      { status: 404 }
    );
  }

  const resolvedUrl = downloadUrl.startsWith("/")
    ? `${req.nextUrl.origin}${downloadUrl}`
    : downloadUrl;

  const fileRes = await fetch(resolvedUrl, { cache: "no-store" });
  if (!fileRes.ok || !fileRes.body) {
    return NextResponse.json(
      { error: "Could not retrieve download file. Please try again later." },
      { status: 502 }
    );
  }

  const urlPath = resolvedUrl.split("?")[0];
  const extMatch = urlPath.match(/\.([a-zA-Z0-9]+)$/);
  const ext = extMatch ? extMatch[1].toLowerCase() : "pdf";
  const safeTitle = (product?.title || "iBaskin-Download")
    .replace(/[^a-zA-Z0-9-_ ]+/g, "")
    .trim()
    .replace(/\s+/g, "-");
  const filename = `${safeTitle || "iBaskin-Download"}.${ext}`;

  const contentType =
    fileRes.headers.get("content-type") ||
    (ext === "epub" ? "application/epub+zip" : "application/pdf");

  return new NextResponse(fileRes.body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
