"use client";

import React, { useState } from "react";
import { HeartHandshake, Lock } from "lucide-react";
import { FOUNDATION_GIVING_TIERS } from "../data/ibaskin";

export default function FoundationGiveCard() {
  const [givingType, setGivingType] = useState<"one_time" | "partner">("one_time");
  const [selectedAmount, setSelectedAmount] = useState<number>(25);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [donorName, setDonorName] = useState("");
  const [donorEmail, setDonorEmail] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const effectiveAmount =
    customAmount.trim() !== "" ? Number(customAmount) : selectedAmount;

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!Number.isFinite(effectiveAmount) || effectiveAmount < 1) {
      setError("Please enter a valid amount of at least $1.00 USD.");
      return;
    }
    if (!donorName.trim() || !donorEmail.trim()) {
      setError("Please enter your name and email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType: "donation",
          givingType,
          amountUsd: effectiveAmount,
          customerName: donorName.trim(),
          customerEmail: donorEmail.trim(),
          note: note.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorizationUrl) {
        setError(data.error || "Unable to start Paystack payment.");
        setLoading(false);
        return;
      }
      window.location.href = data.authorizationUrl;
    } catch {
      setError("Network error while connecting to Paystack.");
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleDonate}
      className="bg-white border border-[#1d1e1c14] p-6 sm:p-8 space-y-6"
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#1d1e1c14] pb-4">
        <div>
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0d503f]">
            iBaskin Foundation · USD
          </div>
          <h3 className="font-display text-2xl font-semibold text-[#1f1e1d] mt-1">
            Give or Partner With Us
          </h3>
        </div>
        <HeartHandshake className="w-6 h-6 text-[#0d503f] shrink-0" />
      </div>

      {/* Giving Type */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[#f5f5f5]">
        <button
          type="button"
          onClick={() => setGivingType("one_time")}
          className={`py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            givingType === "one_time"
              ? "bg-[#1f1e1d] text-white"
              : "text-[#666662] hover:text-[#1f1e1d]"
          }`}
        >
          One-Time Gift
        </button>
        <button
          type="button"
          onClick={() => setGivingType("partner")}
          className={`py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            givingType === "partner"
              ? "bg-[#1f1e1d] text-white"
              : "text-[#666662] hover:text-[#1f1e1d]"
          }`}
        >
          Partner With Us
        </button>
      </div>

      {/* Preset Amounts */}
      <div className="space-y-2">
        <label className="text-xs font-semibold uppercase tracking-wider text-[#666662]">
          Select Amount (USD)
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {FOUNDATION_GIVING_TIERS.map((tier) => {
            const active = customAmount === "" && selectedAmount === tier.amountUsd;
            return (
              <button
                key={tier.amountUsd}
                type="button"
                onClick={() => {
                  setSelectedAmount(tier.amountUsd);
                  setCustomAmount("");
                }}
                className={`py-3 px-3 border text-sm font-semibold transition-colors cursor-pointer ${
                  active
                    ? "border-[#0d503f] bg-[#0d503f] text-white"
                    : "border-[#1d1e1c14] bg-white text-[#1f1e1d] hover:border-[#0d503f]"
                }`}
              >
                {tier.label}
              </button>
            );
          })}
        </div>
        <div className="pt-1">
          <input
            type="number"
            min="1"
            step="0.01"
            placeholder="Or enter custom USD amount (e.g. 75)"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
          />
        </div>
      </div>

      {/* Donor Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          required
          placeholder="Full name"
          value={donorName}
          onChange={(e) => setDonorName(e.target.value)}
          className="px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
        />
        <input
          type="email"
          required
          placeholder="Email address for receipt"
          value={donorEmail}
          onChange={(e) => setDonorEmail(e.target.value)}
          className="px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
        />
      </div>

      <textarea
        rows={2}
        placeholder="Optional note or prayer intention"
        value={note}
        onChange={(e) => setNote(e.target.value)}
        className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] focus:border-[#0d503f] outline-none resize-none"
      />

      {error && <p className="text-xs text-[#d44c0c] font-medium">{error}</p>}

      <button
        type="submit"
        disabled={loading}
        className="w-full py-3.5 px-5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
      >
        <Lock className="w-4 h-4" />
        <span>
          {loading
            ? "Connecting to Paystack..."
            : `Give $${Number.isFinite(effectiveAmount) && effectiveAmount > 0 ? effectiveAmount.toFixed(2) : "0.00"} USD via Paystack`}
        </span>
      </button>
    </form>
  );
}
