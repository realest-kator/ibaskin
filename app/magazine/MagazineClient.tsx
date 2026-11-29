"use client";

import React from "react";
import { BookOpen, Download, ShoppingCart } from "lucide-react";
import { CatalogItem } from "../data/ibaskin";
import { useCart } from "../context/CartContext";
import NewsletterBlock from "../components/NewsletterBlock";

export default function MagazineClient({
  magazines,
}: {
  magazines: CatalogItem[];
}) {
  const { addItem } = useCart();

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d] overflow-x-hidden">
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-12">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d44c0c]">
          Hey Woman Magazine
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-2 max-w-3xl leading-[1.1]">
          Stories worth reading. Perspectives worth keeping.
        </h1>
        <p className="text-base text-[#666662] mt-4 max-w-2xl">
          Purchase any edition in USD for immediate online flipbook reading
          (Heyzine) and downloadable PDF access.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {magazines.map((issue) => (
            <article
              key={issue.id}
              className="bg-white border border-[#1d1e1c14] flex flex-col justify-between overflow-hidden"
            >
              <div className="aspect-[4/3] bg-[#fff8f5] overflow-hidden">
                <img
                  src={issue.coverImage}
                  alt={issue.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-7 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d503f]">
                    {issue.yearOrIssue || issue.badge}
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1f1e1d]">
                    {issue.title}
                  </h2>
                  <p className="text-sm text-[#666662] leading-relaxed">
                    {issue.description}
                  </p>
                </div>

                <div className="space-y-4 pt-3 border-t border-[#1d1e1c14]">
                  <div className="flex flex-wrap items-center gap-4 text-xs text-[#666662]">
                    <span className="inline-flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-[#0d503f]" />
                      Read Online
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Download className="w-3.5 h-3.5 text-[#0d503f]" />
                      Download PDF
                    </span>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <span className="font-display text-xl font-semibold text-[#1f1e1d]">
                      ${issue.priceUsd.toFixed(2)} USD
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        addItem({
                          id: issue.id,
                          slug: issue.slug,
                          title: issue.title,
                          category: "magazine",
                          priceUsd: issue.priceUsd,
                          coverImage: issue.coverImage,
                          format: issue.format,
                        })
                      }
                      className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium transition-colors cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4" />
                      <span>Add to Cart · ${issue.priceUsd.toFixed(2)}</span>
                    </button>
                  </div>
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
