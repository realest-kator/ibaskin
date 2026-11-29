"use client";

import React, { useState } from "react";

export default function NewsletterBlock() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        setStatus("success");
        setMessage("Thank you for subscribing. Inspiration is on the way.");
        setEmail("");
      } else {
        const data = await res.json().catch(() => ({}));
        setStatus("error");
        setMessage(data.error || "Unable to subscribe right now.");
      }
    } catch {
      setStatus("error");
      setMessage("Network error. Please try again.");
    }
  };

  return (
    <section className="bg-[#0d503f] text-white py-16 sm:py-20">
      <div className="max-w-4xl mx-auto px-5 sm:px-8 text-center space-y-5">
        <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#ffe51f]">
          Join 1,000+ readers
        </div>
        <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">
          Great stories are worth waiting for.
        </h2>
        <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto leading-relaxed">
          Subscribe to our newsletter for new book releases, magazine editions,
          exclusive reads, and a little inspiration delivered straight to your
          inbox.
        </p>

        <form
          onSubmit={handleSubmit}
          className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 max-w-md mx-auto"
        >
          <input
            type="email"
            required
            placeholder="Enter your email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 px-4 py-3 text-sm bg-white text-[#1f1e1d] placeholder:text-[#757575] outline-none"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="px-6 py-3 text-sm font-semibold bg-[#ffe51f] text-[#1f1e1d] hover:bg-[#f9bd00] transition-colors cursor-pointer disabled:opacity-60"
          >
            {status === "loading" ? "Subscribing..." : "Subscribe Now"}
          </button>
        </form>

        {message && (
          <p
            className={`text-xs pt-2 ${
              status === "success" ? "text-[#ffe51f]" : "text-white"
            }`}
          >
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
