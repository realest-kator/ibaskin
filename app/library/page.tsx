"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Mail, ArrowRight, BookOpen, Loader2, CheckCircle } from "lucide-react";
import { brand } from "@/lib/brand";

// ── My Library — Passwordless Email Code Restore ──────────────────────────────
// /library
// Lost your access link? Enter your email → receive 6-digit OTP → see all orders.
// Uses existing /api/auth/send-code and /api/auth/verify-code endpoints.
// ─────────────────────────────────────────────────────────────────────────────

type Step = "email" | "code" | "orders";

interface Order {
  id: string;
  created_at: string;
  amount_usd: number;
  access_token: string;
  items: Array<{ title: string; category: string }>;
}

export default function LibraryPage() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const sendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/send-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), purpose: "library" }),
      });
      if (res.ok) {
        setStep("code");
      } else {
        const d = await res.json().catch(() => ({}));
        setError(d.error || "Could not send code. Please try again.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  const verifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          code: code.trim(),
          purpose: "library",
        }),
      });
      const data = await res.json();
      if (res.ok && data.orders) {
        setOrders(data.orders);
        setStep("orders");
      } else {
        setError(data.error || "Invalid or expired code.");
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-[75vh] bg-[#f9f9f9] text-[#1f1e1d]">
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-16 sm:py-24">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f] mb-3">
          My Library
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mb-2">
          Restore My Purchases
        </h1>
        <p className="text-sm text-[#666662] mb-10 max-w-lg">
          No account required. Enter the email you used at checkout and
          we&apos;ll send you a one-time code to unlock all your purchased
          books and magazines.
        </p>

        {step === "email" && (
          <form onSubmit={sendCode} className="space-y-4 max-w-md">
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#757575]" />
              <input
                type="email"
                required
                placeholder="Your checkout email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-3 text-sm border border-[#1d1e1c14] bg-white focus:border-[#0d503f] outline-none"
              />
            </div>
            {error && <p className="text-xs text-[#d44c0c]">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <ArrowRight className="w-4 h-4" />
              )}
              {loading ? "Sending code..." : "Send My Code"}
            </button>
          </form>
        )}

        {step === "code" && (
          <form onSubmit={verifyCode} className="space-y-4 max-w-md">
            <p className="text-sm text-[#666662]">
              A 6-digit code was sent to <strong>{email}</strong>. Check your
              inbox (and spam folder).
            </p>
            <input
              type="text"
              required
              maxLength={6}
              minLength={6}
              placeholder="6-digit code"
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
              className="w-full px-4 py-3 text-sm border border-[#1d1e1c14] bg-white focus:border-[#0d503f] outline-none tracking-[0.3em] text-center font-mono text-xl"
            />
            {error && <p className="text-xs text-[#d44c0c]">{error}</p>}
            <div className="flex items-center gap-4">
              <button
                type="submit"
                disabled={loading || code.length < 6}
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#1f1e1d] hover:bg-[#0d503f] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle className="w-4 h-4" />
                )}
                {loading ? "Verifying..." : "Open My Library"}
              </button>
              <button
                type="button"
                onClick={() => { setStep("email"); setCode(""); setError(""); }}
                className="text-sm text-[#666662] hover:text-[#1f1e1d] cursor-pointer"
              >
                Use different email
              </button>
            </div>
          </form>
        )}

        {step === "orders" && (
          <div className="space-y-5">
            {orders.length === 0 ? (
              <p className="text-sm text-[#666662]">
                No orders found for <strong>{email}</strong>. Try a different
                email or{" "}
                <a
                  href={`mailto:${brand.email}`}
                  className="text-[#0d503f] underline underline-offset-4"
                >
                  contact us
                </a>
                .
              </p>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="bg-white border border-[#1d1e1c14] p-6 space-y-3"
                >
                  <div className="text-xs text-[#757575]">
                    Purchased{" "}
                    {new Date(order.created_at).toLocaleDateString("en-US", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}{" "}
                    · ${Number(order.amount_usd).toFixed(2)} USD
                  </div>
                  <ul className="space-y-1">
                    {order.items?.map((item, i) => (
                      <li
                        key={i}
                        className="text-sm font-medium text-[#1f1e1d]"
                      >
                        {item.title}{" "}
                        <span className="text-[11px] text-[#d44c0c] uppercase tracking-wider">
                          {item.category}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={`/access/${order.access_token}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#0d503f] hover:underline underline-offset-4"
                  >
                    <BookOpen className="w-4 h-4" />
                    Read / Download
                  </Link>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
