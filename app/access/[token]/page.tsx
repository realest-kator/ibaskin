import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import React from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { INITIAL_BOOKS, INITIAL_MAGAZINES } from "@/app/data/ibaskin";
import AccessReaderClient, {
  PurchasedItemWithReader,
} from "./AccessReaderClient";

// ── Gated Digital Reader + Download Page ─────────────────────────────────────
// /access/[token]
// Server-side: verifies token ownership before rendering Heyzine embed or download link.
// No account login required — the token IS the access credential.
// ─────────────────────────────────────────────────────────────────────────────

function createSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}

export default async function AccessPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  if (!token || token.length < 32) notFound();

  const supabase = createSupabase();

  const { data: order } = await supabase
    .from("ibaskin_orders")
    .select("*")
    .eq("access_token", token)
    .eq("payment_status", "paid")
    .single();

  if (!order) notFound();

  // Check expiry (should be 1 year from purchase)
  if (
    order.access_expires_at &&
    new Date(order.access_expires_at) < new Date()
  ) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-5">
        <div className="max-w-md text-center space-y-4">
          <h1 className="font-display text-2xl font-semibold text-[#1f1e1d]">
            Access Link Expired
          </h1>
          <p className="text-sm text-[#666662]">
            Your access link has expired. Please contact us at{" "}
            <a
              href="mailto:iBaskinmedia@gmail.com"
              className="text-[#0d503f] underline underline-offset-4"
            >
              iBaskinmedia@gmail.com
            </a>{" "}
            to renew.
          </p>
        </div>
      </div>
    );
  }

  const items: Array<{
    id: string;
    title: string;
    category: string;
    quantity: number;
    price_usd: number;
  }> = order.items || [];

  const itemIds = items.map((i) => i.id);
  const { data: products } = itemIds.length
    ? await supabase
        .from("ibaskin_products")
        .select("id, heyzine_embed_url, download_file_url")
        .in("id", itemIds)
    : { data: [] };

  const productMap = new Map(
    (products || []).map((p) => [
      p.id,
      {
        heyzine: p.heyzine_embed_url as string | null,
        download: p.download_file_url as string | null,
      },
    ])
  );
  const seedList = [...INITIAL_BOOKS, ...INITIAL_MAGAZINES];

  const itemsWithReader: PurchasedItemWithReader[] = items.map((item) => {
    const dbProd = productMap.get(item.id);
    const seedProd = seedList.find((s) => s.id === item.id);
    return {
      ...item,
      heyzineEmbedUrl: dbProd?.heyzine || seedProd?.heyzineEmbedUrl || null,
      hasDownload: Boolean(dbProd?.download || seedProd?.downloadFileUrl),
    };
  });

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d] min-h-screen">
      {/* Header */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
          My Library · Purchased Access
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-2">
          Your Reads
        </h1>
        <p className="text-sm text-[#666662] mt-2 max-w-xl">
          Purchased on{" "}
          {new Date(order.created_at).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}{" "}
          · ${Number(order.amount_usd).toFixed(2)} USD · Save this page link to
          return anytime.
        </p>
      </section>

      {/* Items with embedded Heyzine flipbook reader */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-20">
        <AccessReaderClient
          orderId={order.id}
          token={token}
          items={itemsWithReader}
        />
      </section>

      {/* Footer CTA */}
      <section className="border-t border-[#1d1e1c14] bg-white py-8">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-[#666662]">
            Bought something else? Restore all your purchases with your email.
          </p>
          <Link
            href="/library"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0d503f] hover:underline underline-offset-4"
          >
            <ExternalLink className="w-4 h-4" />
            Restore My Library
          </Link>
        </div>
      </section>
    </div>
  );
}
