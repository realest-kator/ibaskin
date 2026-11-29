import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata = {
  title: "About",
  description:
    "The origin, mission, and vision of iBaskin Media — a faith-based media hub carrying the voice of the Lord.",
};

export default function AboutPage() {
  return (
    <div className="bg-white text-[#1f1e1d]">
      {/* Framer Forest Green Hero Banner */}
      <section className="bg-[#0d503f] text-white py-14 sm:py-20 px-5 sm:px-8 lg:px-12">
        <div className="max-w-[1160px] mx-auto">
          <h1 className="font-display text-[44px] sm:text-[64px] lg:text-[76px] font-semibold tracking-[-0.02em] leading-[1.05]">
            <span className="block text-white">Where</span>
            <span className="block text-[#d44c0c] italic pl-8 sm:pl-20">
              it began.
            </span>
          </h1>
        </div>
      </section>

      {/* Origin */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 pt-12 sm:pt-16 pb-16 space-y-8">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
          Origin
        </div>
        <h2 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight leading-[1.12]">
          So, you want to know about iBaskin?
        </h2>

        <div className="space-y-5 text-base sm:text-lg text-[#37393f] leading-relaxed font-editorial">
          <p>
            iBaskin started because nothing else made sense for our very first
            team member, the girl whom God had separated, groomed, and prepared
            to start it.
          </p>
          <p>
            It was born from a very bare and raw desire to offer unfiltered
            worship to our God and Savior, Jesus Christ. It came from a girl who
            simply wanted to say beautiful things to her Father, in her own
            words, from her own heart.
          </p>
          <p>
            Little did she know that those words of worship, those thoughts, and
            those conversations between her and her Father were never meant to
            be for just her and her Father alone.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          {[
            "They would become books.",
            "They would become songs.",
            "They would become worship.",
            "They would become stories and expressions that children of God could share in all over the world.",
          ].map((line) => (
            <div
              key={line}
              className="bg-white border border-[#1d1e1c14] p-5 font-display text-lg text-[#0d503f]"
            >
              {line}
            </div>
          ))}
        </div>

        <p className="text-base text-[#666662] leading-relaxed pt-2">
          iBaskin is a media hub carrying the voice of the Lord through books,
          songs, worship, lifestyle, visual storytelling, and every other medium
          through which that voice can be expressed. What began as one
          girl&apos;s conversations with her Father has become a collection of
          stories, songs, words, and worship, created to point hearts back to
          Him.
        </p>
      </section>

      {/* Mission & Vision */}
      <section className="bg-[#0d503f] text-white py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-10">
          <div className="space-y-3 border border-white/15 p-8 bg-white/5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ffe51f]">
              Mission
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
              To build the mountain of the Lord&apos;s house in the media space,
              take it for the Lord, and win hearts to Him.
            </h2>
          </div>

          <div className="space-y-3 border border-white/15 p-8 bg-white/5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ffe51f]">
              Vision
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold leading-snug">
              One of the world&apos;s premier faith-based media houses.
            </h2>
            <p className="text-sm text-white/80 leading-relaxed pt-1">
              To become one of the world&apos;s premier and leading media
              houses, while making a way for others to follow, so that together
              we can create a force that takes faith-based media to the top, and
              keeps it there.
            </p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-4xl mx-auto px-5 sm:px-8 py-16 text-center space-y-5">
        <h2 className="font-display text-3xl font-semibold">
          Explore the Hub
        </h2>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/books"
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#1f1e1d] text-white text-sm font-medium hover:bg-[#0d503f] transition-colors"
          >
            <span>Browse Books</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/foundation"
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#1d1e1c14] bg-white text-sm font-medium hover:border-[#0d503f] transition-colors"
          >
            <span>iBaskin Foundation</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
