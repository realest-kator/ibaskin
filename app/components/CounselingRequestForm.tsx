"use client";

import React, { useState } from "react";
import { CheckCircle, Loader2, Send } from "lucide-react";

export default function CounselingRequestForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/counseling", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          requester_name: name,
          requester_email: email,
          preferred_time: preferredTime,
          message,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Could not send request. Please try again.");
      } else {
        setSent(true);
      }
    } catch {
      setError("Network error. Please try again.");
    }
    setLoading(false);
  };

  if (sent) {
    return (
      <div className="border border-[#0d503f]/25 bg-[#0d503f]/5 p-5 text-center space-y-2">
        <CheckCircle className="w-7 h-7 text-[#0d503f] mx-auto" />
        <p className="text-sm font-medium text-[#1f1e1d]">
          Request received
        </p>
        <p className="text-xs text-[#666662]">
          We have received your note and will reach out to{" "}
          <strong>{email}</strong> to schedule a confidential conversation.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3.5">
      <input
        type="text"
        required
        placeholder="Your name"
        value={name}
        onChange={(e) => setName(e.target.value)}
        className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] bg-[#f9f9f9] focus:bg-white focus:border-[#0d503f] outline-none"
      />
      <input
        type="email"
        required
        placeholder="Your email address"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] bg-[#f9f9f9] focus:bg-white focus:border-[#0d503f] outline-none"
      />
      <input
        type="text"
        placeholder="Preferred day / time (optional)"
        value={preferredTime}
        onChange={(e) => setPreferredTime(e.target.value)}
        className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] bg-[#f9f9f9] focus:bg-white focus:border-[#0d503f] outline-none"
      />
      <textarea
        required
        rows={4}
        placeholder="Share what is on your heart..."
        value={message}
        onChange={(e) => setMessage(e.target.value)}
        className="w-full px-3.5 py-2.5 text-sm border border-[#1d1e1c14] bg-[#f9f9f9] focus:bg-white focus:border-[#0d503f] outline-none resize-y"
      />
      {error && <p className="text-xs text-[#d44c0c]">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer"
      >
        {loading ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : (
          <Send className="w-4 h-4" />
        )}
        {loading ? "Sending..." : "Request Conversation"}
      </button>
    </form>
  );
}
