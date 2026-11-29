import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Music, Play, Sparkles } from "lucide-react";
import {
  HERO_VISUAL_CARDS,
  INITIAL_WHATS_NEW,
  WEEKLY_FEATURES,
  WhatsNewItem,
} from "./data/ibaskin";
import NewsletterBlock from "./components/NewsletterBlock";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

async function getWhatsNew(): Promise<WhatsNewItem[]> {
  if (!isSupabaseConfigured()) return INITIAL_WHATS_NEW;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("ibaskin_whats_new")
      .select("*")
      .eq("status", "published")
      .order("pinned", { ascending: false })
      .order("date", { ascending: false })
      .limit(6);

    if (error || !data || data.length === 0) return INITIAL_WHATS_NEW;

    return data.map((row) => ({
      id: row.id,
      title: row.title,
      tag: row.tag,
      summary: row.summary,
      date: row.date,
      image: row.image || undefined,
      ctaLabel: row.cta_label || undefined,
      ctaHref: row.cta_href || undefined,
      pinned: row.pinned,
    }));
  } catch {
    return INITIAL_WHATS_NEW;
  }
}

function DayCalendarBadge({ day }: { day: string }) {
  return (
    <div className="w-8 h-8 shrink-0 flex flex-col items-center justify-center rounded-[5px] border-[1.5px] border-[#1f1e1d] bg-white overflow-hidden">
      <div className="w-full h-[6px] bg-[#1f1e1d] flex items-center justify-around px-1">
        <span className="w-[2px] h-[2px] rounded-full bg-white" />
        <span className="w-[2px] h-[2px] rounded-full bg-white" />
      </div>
      <span className="text-[9px] font-bold leading-none text-[#1f1e1d] py-1">
        {day}
      </span>
    </div>
  );
}

const WEEKLY_WIDTH_CLASSES = [
  "lg:w-[58%]",
  "lg:w-[68%]",
  "lg:w-[78%]",
  "lg:w-[88%]",
  "lg:w-full",
];

export default async function HomePage() {
  const whatsNewItems = await getWhatsNew();
  const tickerCards = [...HERO_VISUAL_CARDS, ...HERO_VISUAL_CARDS];

  return (
    <div className="bg-white text-[#1f1e1d]">
      {/* 1. HERO SECTION (Exact Framer Layout + Responsive Mobile Ticker) */}
      <section
        id="hero"
        className="relative bg-white border-b border-black/10 pt-14 pb-16 sm:pt-20 sm:pb-20 overflow-hidden"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 flex flex-col items-center text-center gap-6">
          <p className="font-display text-[11px] sm:text-xs uppercase tracking-[1.4px] text-[#1f1e1dd9]">
            FAITH &middot; WORSHIP &middot; BOOKS
          </p>

          <div className="space-y-2 max-w-4xl">
            <h1 className="font-display text-[36px] sm:text-[56px] lg:text-[64px] font-semibold tracking-[-0.025em] leading-[1.08] text-[#1f1e1d]">
              Creative Storytelling
            </h1>
            <p className="font-sans sm:font-display text-[20px] sm:text-[32px] lg:text-[38px] font-medium tracking-[-0.015em] leading-[1.2] text-[#d44c0c]">
              that inspire, uplift &amp; transform
            </p>
          </div>

          <p className="text-[#666662] text-[15px] sm:text-[18px] leading-relaxed max-w-[600px]">
            A faith-based media hub creating inspiring and uplifting content
            through books, music, worship, and visual storytelling.
          </p>

          <div className="pt-2">
            <a
              href="#ourhub"
              className="inline-flex items-center justify-center px-8 py-3 rounded-[4px] bg-[#0d503f] text-white text-[14px] font-medium tracking-[0.42px] leading-[20px] hover:bg-[#0d4c3b] transition-colors"
            >
              Explore Our Hub
            </a>
          </div>
        </div>

        {/* Horizontal Ticker Strip (Touch-scrollable on mobile, smooth marquee on desktop) */}
        <div id="thumbnail" className="mt-12 sm:mt-14 w-full overflow-hidden">
          <div className="flex md:hidden gap-4 px-4 overflow-x-auto no-scrollbar snap-x snap-mandatory">
            {HERO_VISUAL_CARDS.map((card) => (
              <div
                key={card.src}
                className="snap-center shrink-0 w-[72vw] max-w-[300px] aspect-[0.905/1] rounded-[8px] overflow-hidden bg-[#f5f5f5]"
              >
                <img
                  src={card.src}
                  alt={card.alt}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>

          <div className="hidden md:block w-full overflow-hidden">
            <div className="animate-ibaskin-ticker gap-5 px-2">
              {tickerCards.map((card, idx) => (
                <div
                  key={`${card.src}-${idx}`}
                  className="shrink-0 w-[300px] lg:w-[362px] aspect-[0.905/1] rounded-[8px] overflow-hidden bg-[#f5f5f5]"
                >
                  <img
                    src={card.src}
                    alt={card.alt}
                    className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 2. OUR WEEKLY FEATURES (Exact Framer Vertical Staggered Rows) */}
      <section
        id="cta1"
        className="bg-white border-b border-black/10 py-16 sm:py-20 px-4 sm:px-8 lg:px-12"
      >
        <div className="max-w-[1000px] mx-auto">
          <h2 className="font-display text-[32px] sm:text-[44px] lg:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1f1e1d] text-center mb-10 sm:mb-12">
            Our weekly features
          </h2>

          <div className="flex flex-col gap-3.5 sm:gap-4">
            {WEEKLY_FEATURES.map((item, idx) => (
              <Link
                key={item.day}
                href={item.href}
                className={`group w-full ${
                  WEEKLY_WIDTH_CLASSES[idx] || "lg:w-full"
                } bg-[#f9f9f9] rounded-[8px] px-5 sm:px-7 py-4 sm:py-5 border border-[#1d1e1c0d] hover:border-[#0d503f]/40 hover:bg-[#fff8f5] transition-colors flex items-center gap-4 sm:gap-5`}
              >
                <DayCalendarBadge day={item.day} />
                <span className="font-display italic text-[20px] sm:text-[26px] text-[#666662] group-hover:text-[#0d503f] transition-colors leading-snug">
                  {item.title}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. OUR HUB (Exact Framer Left-Aligned Header + 3 Full-Bleed Cards) */}
      <section
        id="ourhub"
        className="bg-white border-b border-black/10 py-16 sm:py-20 px-4 sm:px-8 lg:px-12"
      >
        <div className="max-w-[1160px] mx-auto">
          <div className="mb-8 sm:mb-10">
            <p className="font-display text-[11px] sm:text-xs uppercase tracking-[1.2px] text-[#1f1e1dd9]">
              THE PUBLICATION
            </p>
            <h2 className="font-display text-[32px] sm:text-[44px] lg:text-[48px] font-semibold tracking-[-0.02em] leading-[1.2] text-[#1f1e1d] mt-1">
              Our hub
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
            {/* Card 1: The Voice */}
            <Link
              href="/music"
              className="relative h-[340px] sm:h-[380px] lg:h-[420px] rounded-[8px] overflow-hidden group block bg-[#1f1e1d]"
            >
              <img
                src="/images/ibaskin/7FROy3rYt6gVSA5c0GF3jyTK3WQ-b7b776.png"
                alt="The Voice — Listen"
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(0, 0, 0, 0) 16%, rgb(0, 0, 0) 118%)",
                }}
              />
              <div className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/85 flex items-center justify-center text-[#1f1e1d]/75">
                <Music className="w-4 h-4" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white space-y-2.5">
                <h3 className="font-display text-[26px] sm:text-[28px] font-semibold leading-tight">
                  The Voice
                </h3>
                <div>
                  <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] font-medium uppercase tracking-[1px] text-white">
                    LISTEN
                  </span>
                </div>
              </div>
            </Link>

            {/* Card 2: The Shelf */}
            <div className="relative h-[340px] sm:h-[380px] lg:h-[420px] rounded-[8px] overflow-hidden group bg-[#1f1e1d]">
              <img
                src="/images/ibaskin/wQnNnIuuarjIHnHulrE4HANiSZ4.jpeg"
                alt="The Shelf — Journals, Books, Magazines"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(0, 0, 0, 0) 16%, rgb(0, 0, 0) 118%)",
                }}
              />
              <div className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/85 flex items-center justify-center text-[#1f1e1d]/75">
                <BookOpen className="w-4 h-4" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white space-y-2.5">
                <h3 className="font-display text-[26px] sm:text-[28px] font-semibold leading-tight">
                  The Shelf
                </h3>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href="/journal"
                    className="rounded-full bg-white/15 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] font-medium uppercase tracking-[1px] text-white hover:bg-white/25 transition-colors"
                  >
                    JOURNALS
                  </Link>
                  <Link
                    href="/books"
                    className="rounded-full bg-white/15 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] font-medium uppercase tracking-[1px] text-white hover:bg-white/25 transition-colors"
                  >
                    BOOKS
                  </Link>
                  <Link
                    href="/magazine"
                    className="rounded-full bg-white/15 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] font-medium uppercase tracking-[1px] text-white hover:bg-white/25 transition-colors"
                  >
                    MAGAZINES
                  </Link>
                </div>
              </div>
            </div>

            {/* Card 3: The Image */}
            <Link
              href="/watch"
              className="relative h-[340px] sm:h-[380px] lg:h-[420px] rounded-[8px] overflow-hidden group block bg-[#1f1e1d]"
            >
              <img
                src="/images/ibaskin/oTg70sAEyiztPYpPluQNg5MGj4.jpeg"
                alt="The Image — Watch"
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
              />
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "linear-gradient(180deg, rgba(0, 0, 0, 0) 16%, rgb(0, 0, 0) 118%)",
                }}
              />
              <div className="absolute top-4 left-4 w-9 h-9 rounded-full bg-white/85 flex items-center justify-center text-[#1f1e1d]/75">
                <Play className="w-4 h-4" />
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white space-y-2.5">
                <h3 className="font-display text-[26px] sm:text-[28px] font-semibold leading-tight">
                  The Image
                </h3>
                <div>
                  <span className="inline-block rounded-full bg-white/15 backdrop-blur-sm border border-white/15 px-3 py-1 text-[10px] font-medium uppercase tracking-[1px] text-white">
                    WATCH
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* 4. OUR FOUNDATION / THE LISTENING EAR (Exact Framer Centered Copy) */}
      <section
        id="listening-ears"
        className="bg-white pt-16 pb-10 sm:pt-20 sm:pb-12 px-4 sm:px-8 lg:px-12"
      >
        <div className="max-w-[780px] mx-auto flex flex-col items-center text-center gap-6">
          <div className="space-y-3">
            <p className="font-display text-[11px] sm:text-xs uppercase tracking-[1.2px] text-[#1f1e1dd9]">
              OUR FOUNDATION
            </p>
            <h2 className="font-display text-[30px] sm:text-[44px] lg:text-[48px] font-semibold tracking-[-0.02em] leading-[1.18] text-[#1f1e1d]">
              A little room to be heard. A little more room to hope.
            </h2>
          </div>

          <div className="max-w-[600px] space-y-3 text-[#666662] text-[15px] sm:text-[16px] leading-relaxed">
            <p>We believe no one should have to carry everything alone.</p>
            <p>
              The iBaskin Foundation exists to nurture well-being, purpose, and
              hope through initiatives that remind people they are not alone and
              that support can make a difference.
            </p>
          </div>

          <div className="pt-6 space-y-2">
            <h3 className="font-display text-[26px] sm:text-[34px] font-semibold text-[#1f1e1d]">
              The Listening Ear
            </h3>
            <p className="text-[#666662] text-[15px] sm:text-[16px] leading-relaxed max-w-[460px] mx-auto">
              An initiative of the iBaskin Foundation that provides free faith
              based counseling.
            </p>
          </div>
        </div>
      </section>

      {/* 5. YELLOW LISTENING EAR BANNER (Exact Framer #ffe51f Card) */}
      <section className="bg-white pb-16 sm:pb-20 px-4 sm:px-8 lg:px-12">
        <div className="max-w-[1200px] mx-auto bg-[#ffe51f] rounded-[8px] overflow-hidden flex flex-col lg:flex-row items-center">
          {/* Left Portrait with Framer grayscale + hard-light + mask */}
          <div className="w-full lg:w-[44%] relative h-[240px] sm:h-[320px] lg:h-[360px] shrink-0 overflow-hidden">
            <img
              src="/images/ibaskin/2GQZPA9aG7b0Ys07PD5Y0T5HoQ-64f7fb.png"
              alt="The Listening Ear"
              className="w-full h-full object-cover object-center grayscale-[0.73] mix-blend-hard-light"
              style={{
                maskImage:
                  "linear-gradient(301deg, rgba(0, 0, 0, 0) 11.7%, rgba(0, 0, 0, 0.98) 100%)",
                WebkitMaskImage:
                  "linear-gradient(301deg, rgba(0, 0, 0, 0) 11.7%, rgba(0, 0, 0, 0.98) 100%)",
              }}
            />
          </div>

          {/* Right Copy + CTA */}
          <div className="flex-1 p-6 sm:p-10 lg:p-12 lg:pr-16 space-y-4">
            <h2 className="font-display text-[26px] sm:text-[34px] font-semibold text-[#1f1e1d] leading-[1.18]">
              You Don&rsquo;t Have to Figure It All Out Alone.
            </h2>
            <p className="text-[#1f1e1d]/80 text-[15px] sm:text-base leading-relaxed max-w-[520px]">
              Whether you need someone to talk to, a listening ear, thoughtful
              insight, or encouragement along the way, we&rsquo;re here to
              listen.
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-3">
              <Link
                href="/foundation#listening-ear"
                className="inline-flex items-center justify-center px-7 py-3 rounded-[4px] bg-[#0d503f] text-white text-[14px] font-medium tracking-[0.42px] hover:bg-[#0d4c3b] transition-colors"
              >
                Schedule a conversation
              </Link>
              <Link
                href="/foundation#give"
                className="inline-flex items-center justify-center px-6 py-3 rounded-[4px] border border-[#1f1e1d]/25 text-[#1f1e1d] text-[14px] font-medium hover:bg-[#1f1e1d]/5 transition-colors"
              >
                Give / Partner
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHAT'S NEW AT IBASKIN (Dynamic Updates) */}
      <section className="bg-[#f9f9f9] border-t border-black/10 py-14 sm:py-16 px-4 sm:px-8 lg:px-12">
        <div className="max-w-[1160px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8 sm:mb-10">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[1px] text-[#d44c0c] font-display">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Updates</span>
              </div>
              <h2 className="font-display text-[28px] sm:text-[38px] font-semibold tracking-[-0.02em] text-[#1f1e1d] mt-1">
                What&apos;s New at iBaskin
              </h2>
            </div>
            <Link
              href="/updates"
              className="text-sm font-medium text-[#0d503f] hover:underline underline-offset-4 inline-flex items-center gap-1"
            >
              <span>View All Updates</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {whatsNewItems.map((item) => (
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
                      <span>{item.tag}</span>
                      <span className="text-[#757575]">{item.date}</span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-[#1f1e1d] leading-snug">
                      {item.title}
                    </h3>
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
        </div>
      </section>

      {/* 7. NEWSLETTER */}
      <section className="bg-white border-t border-black/10 py-14 sm:py-16 px-4 sm:px-8 lg:px-12">
        <div className="max-w-[900px] mx-auto">
          <NewsletterBlock />
        </div>
      </section>
    </div>
  );
}
