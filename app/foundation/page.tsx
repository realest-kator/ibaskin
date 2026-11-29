import React from "react";
import { Calendar, Heart, Users } from "lucide-react";
import FoundationGiveCard from "../components/FoundationGiveCard";
import CounselingRequestForm from "../components/CounselingRequestForm";
import NewsletterBlock from "../components/NewsletterBlock";
import { brand } from "@/lib/brand";

export const metadata = {
  title: "Foundation",
  description:
    "The iBaskin Foundation: Give, Partner With Us, and The Listening Ear — free faith-based counseling.",
};

export default function FoundationPage() {
  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d]">
      {/* Hero */}
      <section className="bg-[#0d503f] text-white py-16 sm:py-24">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#ffe51f]">
            OUR Foundation
          </div>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[58px] font-semibold tracking-tight leading-[1.08]">
            A little room to be heard. A little more room to hope.
          </h1>
          <p className="text-base sm:text-lg text-white/80 max-w-2xl leading-relaxed">
            We believe no one should have to carry everything alone. The iBaskin
            Foundation exists to nurture well-being, purpose, and hope through
            initiatives that remind people they are not alone and that support
            can make a difference.
          </p>
        </div>
      </section>

      {/* Three Ways to Engage */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: <Heart className="w-5 h-5 text-[#0d503f]" />,
              label: "One-Time Gift",
              desc: "Make a one-time donation in USD to support the Foundation's initiatives. Every gift directly funds counseling sessions, resources, and community care.",
              anchor: "#give",
            },
            {
              icon: <Users className="w-5 h-5 text-[#0d503f]" />,
              label: "Partner With Us",
              desc: "Become a consistent partner in the work. Your partnership sustains The Listening Ear, faith-based literature, and ongoing ministry efforts.",
              anchor: "#give",
            },
            {
              icon: <Calendar className="w-5 h-5 text-[#0d503f]" />,
              label: "The Listening Ear",
              desc: "Schedule a free faith-based counseling conversation. No judgment, no account needed — just a listening ear and encouragement.",
              anchor: "#listening-ear",
            },
          ].map((item) => (
            <a
              key={item.label}
              href={item.anchor}
              className="group bg-white border border-[#1d1e1c14] p-7 flex flex-col gap-4 hover:border-[#0d503f] transition-colors"
            >
              <div className="w-9 h-9 flex items-center justify-center bg-[#fff8f5] border border-[#1d1e1c14]">
                {item.icon}
              </div>
              <div className="space-y-2">
                <h2 className="font-display text-xl font-semibold text-[#1f1e1d] group-hover:text-[#0d503f] transition-colors">
                  {item.label}
                </h2>
                <p className="text-sm text-[#666662] leading-relaxed">
                  {item.desc}
                </p>
              </div>
              <span className="text-sm font-semibold text-[#0d503f] mt-auto">
                Learn More →
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Give / Donate Form */}
      <section id="give" className="max-w-3xl mx-auto px-5 sm:px-8 pb-20">
        <div className="mb-8 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
            Support the Foundation
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            Give or Partner With Us
          </h2>
          <p className="text-sm text-[#666662]">
            All donations are processed securely in USD via Paystack. You will
            receive an instant receipt at your email address.
          </p>
        </div>
        <FoundationGiveCard />
      </section>

      {/* The Listening Ear */}
      <section
        id="listening-ear"
        className="bg-[#fff8f5] border-y border-[#1d1e1c14] py-16 sm:py-20"
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d44c0c]">
              An initiative of the iBaskin Foundation
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-snug">
              The Listening Ear
            </h2>
            <p className="font-display text-xl text-[#0d503f]">
              You Don&apos;t Have to Figure It All Out Alone.
            </p>
            <p className="text-sm sm:text-base text-[#666662] leading-relaxed">
              Whether you need someone to talk to, a listening ear, thoughtful
              insight, or encouragement along the way, we&apos;re here to
              listen. The Listening Ear is a free faith-based counseling
              initiative — no account required, no fees, no judgment.
            </p>
            <a
              href={`mailto:${brand.email}?subject=Listening%20Ear%20Counseling%20Request`}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium transition-colors"
            >
              Schedule a Conversation
            </a>
          </div>

          {/* Counseling Request Form */}
          <ListeningEarForm />
        </div>
      </section>

      <NewsletterBlock />
    </div>
  );
}

function ListeningEarForm() {
  "use client";
  return (
    <div className="bg-white border border-[#1d1e1c14] p-7 space-y-4">
      <div className="text-sm font-semibold text-[#1f1e1d]">
        Request a Conversation
      </div>
      <p className="text-xs text-[#666662]">
        Share a little about what&apos;s on your heart and we&apos;ll get back
        to you to schedule a time.
      </p>
      <CounselingRequestForm />
    </div>
  );
}
