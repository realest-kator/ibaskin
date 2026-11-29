import React from "react";
import Link from "next/link";
import { Clock } from "lucide-react";
import { getJournalArticles } from "@/lib/ibaskinData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Journal",
  description: "Notes, verses & gentle reminders — The iBaskin Journal.",
};

export default async function JournalPage() {
  const articles = await getJournalArticles();
  const [featured, ...rest] = articles;
  if (!featured) return null;

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d]">
      {/* Header */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-12">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
          The Journal
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-2 max-w-3xl leading-[1.1]">
          Notes, verses &amp; gentle reminders
        </h1>
      </section>

      {/* Featured Article */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-12">
        <Link
          href={`/journal/${featured.slug}`}
          className="group block bg-white border border-[#1d1e1c14] overflow-hidden grid-cols-1 lg:grid lg:grid-cols-12 hover:border-[#0d503f] transition-colors"
        >
          <div className="lg:col-span-6 aspect-[16/9] lg:aspect-auto bg-[#f5f5f5] overflow-hidden">
            <img
              src={featured.coverImage}
              alt={featured.title}
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
            />
          </div>
          <div className="lg:col-span-6 p-8 sm:p-12 flex flex-col justify-center space-y-4">
            <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d44c0c]">
              <span>{featured.category}</span>
              <span className="inline-flex items-center gap-1 text-[#757575]">
                <Clock className="w-3 h-3" />
                {featured.readTime}
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-semibold text-[#1f1e1d] group-hover:text-[#0d503f] transition-colors leading-snug">
              {featured.title}
            </h2>
            <p className="text-sm sm:text-base text-[#666662] leading-relaxed max-w-lg">
              {featured.excerpt}
            </p>
            <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0d503f] pt-2">
              Read Article →
            </span>
          </div>
        </Link>
      </section>

      {/* More Stories */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#666662] pb-6">
          More Stories
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {rest.map((article) => (
            <Link
              key={article.slug}
              href={`/journal/${article.slug}`}
              className="group bg-white border border-[#1d1e1c14] flex flex-col overflow-hidden hover:border-[#0d503f] transition-colors"
            >
              <div className="aspect-[4/3] bg-[#f5f5f5] overflow-hidden">
                <img
                  src={article.coverImage}
                  alt={article.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d44c0c]">
                    <span>{article.category}</span>
                    <span className="inline-flex items-center gap-1 text-[#757575]">
                      <Clock className="w-3 h-3" />
                      {article.readTime}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#1f1e1d] group-hover:text-[#0d503f] transition-colors leading-snug">
                    {article.title}
                  </h3>
                  <p className="text-sm text-[#666662] leading-relaxed">
                    {article.excerpt}
                  </p>
                </div>
                <span className="text-sm font-medium text-[#0d503f]">
                  Read Article →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
