"use client";

import React, { useState } from "react";
import FoundationGiveCard from "../components/FoundationGiveCard";
import CounselingRequestForm from "../components/CounselingRequestForm";
import NewsletterBlock from "../components/NewsletterBlock";

export default function FoundationPage() {
  const [showCounselingForm, setShowCounselingForm] = useState(false);
  const [showGiveForm, setShowGiveForm] = useState(false);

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
            While physical support is an important part of caring for those in need, the mental, emotional and psychological well-being of people facing difficult circumstances often receives far less attention. The iBaskin Foundation was established to help bridge this gap by providing care, support and resources for individuals navigating emotional, mental and psychological challenges. Through initiatives such as The Listening Ear and quarterly community outreach programmes, we aim to create safe spaces, offer meaningful support and remind people that their well-being matters.
          </p>
        </div>
      </section>

      {/* The Listening Ear */}
      <section
        id="listening-ear"
        className="bg-[#fff8f5] border-b border-[#1d1e1c14] py-16 sm:py-20"
      >
        <div className="max-w-4xl mx-auto px-5 sm:px-8 space-y-6">
          <div className="space-y-5">
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#d44c0c]">
              An initiative of the iBaskin Foundation
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight leading-snug">
              The Listening Ear
            </h2>
            <p className="text-sm sm:text-base text-[#666662] leading-relaxed max-w-2xl">
              The Listening Ear is an initiative of The iBaskin Foundation, created to provide a safe and supportive space for people navigating difficult moments in life. Through scheduled sessions with faith-based counselling psychologists, you can share what is on your mind, talk through your experiences and receive thoughtful insight and guidance where needed. If you need someone to listen, help you gain perspective or simply sit with you through a difficult season, we are here to listen with care, compassion and understanding. <strong className="font-semibold text-[#1f1e1d]">You don&apos;t have to figure it all out on your own.</strong>
            </p>
          </div>

          {!showCounselingForm ? (
            <button
              type="button"
              onClick={() => setShowCounselingForm(true)}
              className="inline-flex items-center justify-center px-8 py-3 rounded-[4px] bg-[#0d503f] text-white text-[14px] font-medium tracking-[0.42px] hover:bg-[#0d4c3b] transition-colors"
            >
              Schedule a Counselling Session
            </button>
          ) : (
            <div className="bg-white border border-[#1d1e1c14] p-7 space-y-4 max-w-xl">
              <div className="text-sm font-semibold text-[#1f1e1d]">
                Request a Conversation
              </div>
              <p className="text-xs text-[#666662]">
                Share a little about what&apos;s on your heart and we&apos;ll get back
                to you to schedule a time.
              </p>
              <CounselingRequestForm />
            </div>
          )}
        </div>
      </section>

      {/* Give / Donate Form */}
      <section id="give" className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <div className="mb-8 space-y-2">
          <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
            Support the Foundation
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
            Give or Partner With Us
          </h2>
          <p className="text-sm text-[#666662]">
            Thank you so much for your support. Your generosity goes a long way in funding our Listening Ear sessions and supporting our wider initiatives, including community outreach programmes.
          </p>
        </div>

        {!showGiveForm ? (
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setShowGiveForm(true)}
              className="inline-flex items-center justify-center px-8 py-3 rounded-[4px] bg-[#0d503f] text-white text-[14px] font-medium tracking-[0.42px] hover:bg-[#0d4c3b] transition-colors"
            >
              One-Time Give
            </button>
            <button
              type="button"
              onClick={() => setShowGiveForm(true)}
              className="inline-flex items-center justify-center px-8 py-3 rounded-[4px] border border-[#1f1e1d]/20 text-[#1f1e1d] text-[14px] font-medium tracking-[0.42px] hover:border-[#1f1e1d]/40 transition-colors"
            >
              Partner With Us
            </button>
          </div>
        ) : (
          <FoundationGiveCard />
        )}
      </section>

      <NewsletterBlock />
    </div>
  );
}
