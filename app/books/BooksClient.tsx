"use client";

import React from "react";
import { ShoppingCart } from "lucide-react";
import { CatalogItem } from "../data/ibaskin";
import { useCart } from "../context/CartContext";
import NewsletterBlock from "../components/NewsletterBlock";

export default function BooksClient({ books }: { books: CatalogItem[] }) {
  const { addItem } = useCart();
  const featured = books.find((b) => b.featured) || books[0];
  const others = books.filter((b) => b.id !== featured?.id);

  if (!featured) return null;

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d] overflow-x-hidden">
      {/* Page Header */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
          The Shelf
        </div>
        <h1 className="font-display text-5xl sm:text-6xl font-bold tracking-tight mt-2 leading-[1.05]">
          Books for the journey
        </h1>
        <p className="text-base text-[#666662] mt-3 max-w-xl">
          Faith, growth, and becoming.
        </p>
      </section>

      {/* Featured Book */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 overflow-hidden rounded-sm border border-[#e8e8e6]">
          <div className="bg-[#fff8f5] p-10 sm:p-16 flex items-center justify-center min-h-[320px]">
            <img
              src={featured.coverImage}
              alt={featured.title}
              className="w-full max-w-[260px] object-contain drop-shadow-md"
            />
          </div>
          <div className="bg-white p-8 sm:p-12 flex flex-col justify-center space-y-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#d44c0c]">
              Featured Book &middot; Paperback &amp; eBook
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#1f1e1d] leading-tight">
              {featured.title}
            </h2>
            {featured.subtitle && (
              <p className="text-base text-[#0d503f] font-medium">
                {featured.subtitle}
              </p>
            )}
            <p className="text-sm text-[#666662] leading-relaxed max-w-md">
              {featured.description}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-4">
              <span className="font-display text-2xl font-bold text-[#1f1e1d]">
                ${featured.priceUsd.toFixed(2)}
              </span>
              <button
                type="button"
                onClick={() =>
                  addItem({
                    id: featured.id,
                    slug: featured.slug,
                    title: featured.title,
                    category: "book",
                    priceUsd: featured.priceUsd,
                    coverImage: featured.coverImage,
                    format: featured.format,
                  })
                }
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium transition-colors cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              {featured.externalUrl && (
                <a
                  href={featured.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-5 py-3 bg-[#0d503f] hover:bg-[#0b4234] text-white text-sm font-medium transition-colors rounded-sm"
                >
                  Amazon
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid — 3 columns matching Framer */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {others.map((book) => (
            <article
              key={book.id}
              className="bg-white border border-[#e8e8e6] rounded-[8px] flex flex-col overflow-hidden"
            >
              <div className="aspect-[4/3] bg-[#f7f4f0] flex items-center justify-center p-6">
                <img
                  src={book.coverImage}
                  alt={book.title}
                  className="h-full max-h-[220px] w-auto object-contain drop-shadow"
                />
              </div>
              <div className="p-5 flex flex-col gap-3 flex-1">
                <h3 className="font-display text-lg font-bold text-[#1f1e1d] leading-snug">
                  {book.title}
                </h3>
                <div className="flex items-center gap-2">
                  {(book.format === "physical" || book.format === "both") && (
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] border border-[#b0b0a8] text-[#666662] px-2.5 py-0.5 rounded-sm">
                      Paperback
                    </span>
                  )}
                  {(book.format === "digital" || book.format === "both") && (
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] border border-[#b0b0a8] text-[#666662] px-2.5 py-0.5 rounded-sm">
                      eBook
                    </span>
                  )}
                </div>
                <div className="mt-auto pt-3 flex items-center justify-between gap-3">
                  <span className="font-display text-xl font-bold text-[#1f1e1d]">
                    ${book.priceUsd.toFixed(2)}
                  </span>
                  {book.externalUrl ? (
                    <a
                      href={book.externalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-5 py-2 bg-[#0d503f] hover:bg-[#0b4234] text-white text-sm font-medium transition-colors rounded-sm"
                    >
                      Amazon
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        addItem({
                          id: book.id,
                          slug: book.slug,
                          title: book.title,
                          category: "book",
                          priceUsd: book.priceUsd,
                          coverImage: book.coverImage,
                          format: book.format,
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#0d503f] hover:bg-[#0b4234] text-white text-sm font-medium transition-colors rounded-sm cursor-pointer"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" />
                      <span>Add to Cart</span>
                    </button>
                  )}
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
