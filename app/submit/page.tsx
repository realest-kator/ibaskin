"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle, Loader2, Send } from "lucide-react";

export default function SubmitStoryPage() {
  const [authorName, setAuthorName] = useState("");
  const [authorEmail, setAuthorEmail] = useState("");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Faith");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/ibaskin/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          author_name: authorName,
          author_email: authorEmail,
          title,
          category,
          excerpt,
          content,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not submit your story. Please try again.");
      } else {
        setSubmitted(true);
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d] min-h-[75vh]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f] mb-3">
          Journal · Community Voices
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold tracking-tight mb-3">
          Submit a Story
        </h1>
        <p className="text-base text-[#666662] leading-relaxed mb-10 max-w-xl">
          Share a testimony, reflection, or faith-filled essay for consideration
          in the iBaskin Journal.
        </p>

        {submitted ? (
          <div className="bg-white border border-[#1d1e1c14] p-10 text-center space-y-4">
            <CheckCircle className="w-10 h-10 text-[#0d503f] mx-auto" />
            <h2 className="font-display text-2xl font-semibold">
              Thank you for sharing your story
            </h2>
            <p className="text-sm text-[#666662] max-w-md mx-auto">
              Our editorial team has received your submission and will reach out
              to <strong>{authorEmail}</strong> once reviewed.
            </p>
            <div className="pt-2">
              <Link
                href="/journal"
                className="inline-block px-6 py-3 bg-[#0d503f] text-white text-sm font-medium hover:bg-[#0d4c3b] transition-colors"
              >
                Explore the Journal
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#1d1e1c14] p-6 sm:p-10 space-y-5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="space-y-1.5 block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">
                  Your Name
                </span>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">
                  Email Address
                </span>
                <input
                  type="email"
                  required
                  value={authorEmail}
                  onChange={(e) => setAuthorEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <label className="space-y-1.5 block sm:col-span-2">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">
                  Story Title
                </span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="A concise, memorable title"
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">
                  Category
                </span>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] bg-white focus:border-[#0d503f] outline-none"
                >
                  <option value="Faith">Faith</option>
                  <option value="Testimony">Testimony</option>
                  <option value="Relationships">Relationships</option>
                  <option value="Worship">Worship</option>
                  <option value="Lifestyle">Lifestyle</option>
                </select>
              </label>
            </div>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">
                Short Summary (Optional)
              </span>
              <input
                type="text"
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                placeholder="One or two sentences summarizing your piece"
                className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
              />
            </label>

            <label className="space-y-1.5 block">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#757575]">
                Your Story
              </span>
              <textarea
                required
                rows={8}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write your story or reflection here..."
                className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-y"
              />
            </label>

            {error && <p className="text-xs text-[#d44c0c]">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              {loading ? "Submitting..." : "Submit Story"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
