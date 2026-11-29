"use client";

import Link from "next/link";
import { brand } from "@/lib/brand";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 py-20">
      <div className="max-w-md w-full bg-white border border-[#1d1e1c14] p-10 text-center space-y-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#d44c0c] font-semibold">
          Something went wrong
        </p>
        <h1 className="font-display text-2xl font-semibold text-[#1f1e1d]">
          We hit an unexpected snag
        </h1>
        <p className="text-sm text-[#666662] leading-relaxed">
          Please try again, or reach out to{" "}
          <a
            href={`mailto:${brand.email}`}
            className="text-[#0d503f] underline underline-offset-4"
          >
            {brand.email}
          </a>{" "}
          if the issue persists.
        </p>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={reset}
            className="px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors"
          >
            Try Again
          </button>
          <Link
            href="/"
            className="px-5 py-2.5 border border-[#1d1e1c14] text-sm text-[#1f1e1d] hover:bg-[#f9f9f9] transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
