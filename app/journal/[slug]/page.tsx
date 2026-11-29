import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Clock } from "lucide-react";
import { INITIAL_JOURNAL } from "../../data/ibaskin";
import { getJournalArticleBySlug } from "@/lib/ibaskinData";

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return INITIAL_JOURNAL.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getJournalArticleBySlug(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.excerpt,
  };
}

export default async function JournalArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = await getJournalArticleBySlug(slug);
  if (!article) notFound();

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d]">
      {/* Back link */}
      <div className="max-w-4xl mx-auto px-5 sm:px-8 pt-10 pb-4">
        <Link
          href="/journal"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#666662] hover:text-[#0d503f] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Journal</span>
        </Link>
      </div>

      {/* Article Header */}
      <article className="max-w-4xl mx-auto px-5 sm:px-8 pb-20">
        <div className="space-y-5 pb-8 border-b border-[#1d1e1c14]">
          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d44c0c]">
            <span>{article.category}</span>
            <span className="inline-flex items-center gap-1 text-[#757575]">
              <Clock className="w-3 h-3" />
              {article.readTime}
            </span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1] text-[#1f1e1d]">
            {article.title}
          </h1>
          <p className="font-editorial text-lg text-[#0d503f] leading-relaxed">
            {article.excerpt}
          </p>
        </div>

        {/* Cover Image */}
        <div className="mt-8 aspect-[16/9] bg-[#f5f5f5] overflow-hidden">
          <img
            src={article.coverImage}
            alt={article.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Body */}
        <div className="mt-10 space-y-6">
          {article.content.map((paragraph, idx) => (
            <p
              key={idx}
              className="font-editorial text-base sm:text-lg text-[#37393f] leading-relaxed"
            >
              {paragraph}
            </p>
          ))}
        </div>

        {/* Navigation */}
        <div className="mt-14 pt-8 border-t border-[#1d1e1c14] flex items-center justify-between">
          <Link
            href="/journal"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0d503f] hover:underline underline-offset-4"
          >
            <ArrowLeft className="w-4 h-4" />
            All Articles
          </Link>
          <Link
            href="/books"
            className="text-sm font-medium text-[#1f1e1d] border border-[#1d1e1c14] px-4 py-2 hover:border-[#0d503f] transition-colors"
          >
            Browse Books
          </Link>
        </div>
      </article>
    </div>
  );
}
