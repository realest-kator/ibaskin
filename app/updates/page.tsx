import React from "react";
import Link from "next/link";
import { ArrowRight, Pin, Sparkles } from "lucide-react";
import { getWhatsNewItems } from "@/lib/ibaskinData";
import NewsletterBlock from "../components/NewsletterBlock";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "What's New",
  description:
    "Announcements, new releases, and platform updates from iBaskin Media.",
};

export default async function UpdatesPage() {
  const items = await getWhatsNewItems(50);

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d] overflow-x-hidden">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d44c0c]">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Updates &amp; Announcements</span>
        </div>
        <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight mt-2 leading-[1.08]">
          What&apos;s New at iBaskin
        </h1>
        <p className="text-base text-[#666662] mt-3 max-w-2xl">
          Platform announcements, upcoming releases, events, and ministry notes.
        </p>
      </section>

      {/* Archive Grid */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        {items.length === 0 ? (
          <div className="bg-white border border-[#1d1e1c14] p-12 text-center text-sm text-[#666662]">
            No updates published yet. Check back soon.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((item) => (
              <article
                key={item.id}
                className="bg-white rounded-[8px] border border-[#1d1e1c14] flex flex-col justify-between overflow-hidden"
              >
                {item.image && (
                  <div className="aspect-[16/10] bg-[#f5f5f5] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-[#0d503f]">
                      <span className="inline-flex items-center gap-1">
                        {item.pinned && (
                          <Pin className="w-3 h-3 text-[#d44c0c]" />
                        )}
                        {item.tag}
                      </span>
                      <span className="text-[#757575]">{item.date}</span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-[#1f1e1d] leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-sm text-[#666662] leading-relaxed">
                      {item.summary}
                    </p>
                  </div>
                  {item.ctaHref && item.ctaLabel && (
                    <Link
                      href={item.ctaHref}
                      className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0d503f] hover:text-[#d44c0c] transition-colors pt-2"
                    >
                      <span>{item.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <NewsletterBlock />
    </div>
  );
}
