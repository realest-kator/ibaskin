import { notFound } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import React from "react";
import Link from "next/link";
import { BookOpen, Download, ExternalLink } from "lucide-react";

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

      {/* Items */}
      <section className="max-w-5xl mx-auto px-5 sm:px-8 pb-20 space-y-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-white border border-[#1d1e1c14] p-6 sm:p-8 space-y-4"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d44c0c]">
                  {item.category}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1f1e1d]">
                  {item.title}
                </h2>
              </div>
              <span className="text-sm font-semibold text-[#1f1e1d] shrink-0">
                ${item.price_usd.toFixed(2)} USD
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              {/* Read Online (Heyzine) — URL served from Supabase products table */}
              <a
                href={`/api/reader?orderId=${order.id}&itemId=${item.id}&token=${token}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Read Online (Heyzine)
              </a>

              {/* Download */}
              <a
                href={`/api/download?orderId=${order.id}&itemId=${item.id}&token=${token}`}
                className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0d503f] text-[#0d503f] text-sm font-medium hover:bg-[#0d503f] hover:text-white transition-colors"
              >
                <Download className="w-4 h-4" />
                Download PDF / eBook
              </a>
            </div>
          </div>
        ))}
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
