"use client";

import React, { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, AlertCircle, Loader2, BookOpen } from "lucide-react";
import { useCart } from "@/app/context/CartContext";
import { brand } from "@/lib/brand";

function CheckoutVerifyContent() {
  const params = useSearchParams();
  const reference = params.get("reference") || params.get("tx_ref");
  const transactionId = params.get("transaction_id");
  const flwStatus = params.get("status");
  const orderType = params.get("orderType") || "catalog";
  const { clearCart, openCart } = useCart();

  const [status, setStatus] = useState<"loading" | "success" | "error">(
    "loading"
  );
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!reference) {
      setStatus("error");
      setError("No payment reference found.");
      return;
    }

    const normalizedFlwStatus = (flwStatus || "").toLowerCase();

    if (normalizedFlwStatus === "cancelled") {
      setStatus("error");
      setError(
        "Payment was cancelled before completion. Please try again with Google Pay, Apple Pay, Card, or another available payment option."
      );
      return;
    }

    if (
      normalizedFlwStatus === "failed" ||
      normalizedFlwStatus === "error" ||
      normalizedFlwStatus === "declined"
    ) {
      setStatus("error");
      setError(
        "The payment could not be completed. Please try again with Google Pay, Apple Pay, Card, or another available payment option."
      );
      return;
    }

    async function verify() {
      try {
        const qs = new URLSearchParams({
          reference: reference!,
          orderType,
        });
        if (transactionId) qs.set("transaction_id", transactionId);
        const res = await fetch(`/api/flutterwave/verify?${qs.toString()}`);
        const data = await res.json();

        if (!res.ok || !data.success) {
          setStatus("error");
          setError(data.error || "Payment could not be verified.");
          return;
        }

        setStatus("success");
        if (data.accessToken) setAccessToken(data.accessToken);
        clearCart();
      } catch {
        setStatus("error");
        setError("Network error while verifying payment.");
      }
    }

    verify();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reference, transactionId, flwStatus, orderType]);

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 py-20">
      <div className="max-w-md w-full bg-white border border-[#1d1e1c14] p-10 text-center space-y-6">
        {status === "loading" && (
          <>
            <Loader2 className="w-10 h-10 text-[#0d503f] animate-spin mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-[#1f1e1d]">
              Confirming your payment…
            </h1>
            <p className="text-sm text-[#666662]">
              Please wait while we verify your Flutterwave transaction.
            </p>
          </>
        )}

        {status === "success" && (
          <>
            <CheckCircle className="w-10 h-10 text-[#0d503f] mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-[#1f1e1d]">
              {orderType === "donation"
                ? "Thank you for your gift!"
                : "Payment confirmed!"}
            </h1>
            <p className="text-sm text-[#666662] leading-relaxed">
              {orderType === "donation"
                ? "Your gift has been received by the iBaskin Foundation. A receipt has been sent to your email."
                : "Your order is confirmed. A receipt and your personal access link have been sent to your email."}
            </p>

            {accessToken && (
              <Link
                href={`/access/${accessToken}`}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors"
              >
                <BookOpen className="w-4 h-4" />
                Open My Library
              </Link>
            )}

            <div className="pt-2 text-xs text-[#757575]">
              <p>
                Check your email for the access link — you can return anytime
                without an account.
              </p>
              <Link
                href="/"
                className="inline-block mt-3 text-[#0d503f] hover:underline underline-offset-4"
              >
                Back to iBaskin Media
              </Link>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <AlertCircle className="w-10 h-10 text-[#d44c0c] mx-auto" />
            <h1 className="font-display text-2xl font-semibold text-[#1f1e1d]">
              {["cancelled", "failed", "error", "declined"].includes(
                (flwStatus || "").toLowerCase()
              )
                ? "Payment not completed"
                : "Verification failed"}
            </h1>
            <p className="text-sm text-[#666662] leading-relaxed">{error}</p>
            <p className="text-xs text-[#757575]">
              If your payment was deducted, email us at{" "}
              <a
                href={`mailto:${brand.email}`}
                className="text-[#0d503f] underline underline-offset-4"
              >
                {brand.email}
              </a>{" "}
              with your Flutterwave reference: <strong>{reference}</strong>
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4 pt-1">
              {orderType === "donation" ? (
                <Link
                  href="/foundation"
                  className="inline-block px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors"
                >
                  Try Another Method
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={openCart}
                  className="inline-block px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Try Another Method
                </button>
              )}
              <Link
                href="/"
                className="inline-block text-sm text-[#0d503f] hover:underline underline-offset-4"
              >
                Return Home
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function CheckoutVerifyPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center px-5 py-20">
          <Loader2 className="w-10 h-10 text-[#0d503f] animate-spin" />
        </div>
      }
    >
      <CheckoutVerifyContent />
    </Suspense>
  );
}
