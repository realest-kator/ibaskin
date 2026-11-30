"use client";

import React from "react";
import { ExternalLink, ShoppingCart } from "lucide-react";
import { CatalogItem } from "../data/ibaskin";
import { useCart } from "../context/CartContext";
import NewsletterBlock from "../components/NewsletterBlock";

const MAGCLOUD_STOREFRONT_URL = "https://www.magcloud.com";

export default function MagazineClient({
  magazines,
}: {
  magazines: CatalogItem[];
}) {
  const { addItem } = useCart();

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d] overflow-x-clip">
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d44c0c]">
          Hey Woman Magazine
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-2 max-w-3xl leading-[1.1]">
          Womanhood through the Kingdom lens.
        </h1>
        <div className="mt-6">
          <a
            href={MAGCLOUD_STOREFRONT_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] border border-[#0d503f] text-[#0d503f] hover:bg-[#0d503f] hover:text-white text-sm font-medium transition-colors"
          >
            <span>Order Physical Copy on MagCloud</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 max-w-4xl">
          {magazines.map((issue, idx) => (
            <article
              key={issue.id}
              className="bg-white border border-[#1d1e1c14] rounded-[8px] flex flex-col justify-between overflow-hidden"
            >
              <div className="h-[280px] sm:h-[320px] bg-[#fff8f5] flex items-center justify-center p-5">
                <img
                  src={issue.coverImage}
                  alt={`Hey Woman Magazine Issue ${idx + 1}`}
                  className="max-h-full w-auto object-contain drop-shadow-sm"
                />
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d503f]">
                    Issue {idx + 1}
                  </div>
                  <h2 className="font-display text-xl font-semibold text-[#1f1e1d] mt-1">
                    Hey Woman Magazine
                  </h2>
                </div>

                <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#1d1e1c14]">
                  <span className="font-display text-lg font-semibold text-[#1f1e1d]">
                    Price: ${issue.priceUsd.toFixed(2)}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      addItem({
                        id: issue.id,
                        slug: issue.slug,
                        title: `Hey Woman Magazine — Issue ${idx + 1}`,
                        category: "magazine",
                        priceUsd: issue.priceUsd,
                        coverImage: issue.coverImage,
                        format: issue.format,
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[4px] bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    <ShoppingCart className="w-4 h-4" />
                    <span>Purchase</span>
                  </button>
                </div>
                <div className="pt-2">
                  <a
                    href="#"
                    className="inline-flex items-center justify-center px-5 py-2 rounded-[4px] border border-[#1f1e1d]/20 text-[13px] font-medium text-[#1f1e1d] hover:border-[#1f1e1d]/40 transition-colors"
                  >
                    Order a Physical Copy on MagCloud
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <NewsletterBlock />
    </div>
  );
}
