"use client";

import React, { useState } from "react";
import { Minus, Plus, ShoppingCart, Trash2, X, Lock } from "lucide-react";
import { useCart } from "../context/CartContext";

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    subtotalUsd,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handlePaystackCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!customerName.trim() || !customerEmail.trim()) {
      setError("Please enter your name and email address.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderType: "catalog",
          customerName: customerName.trim(),
          customerEmail: customerEmail.trim(),
          items: items.map((i) => ({
            id: i.id,
            title: i.title,
            category: i.category,
            quantity: i.quantity,
            priceUsd: i.priceUsd,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.authorizationUrl) {
        setError(data.error || "Unable to start checkout.");
        setLoading(false);
        return;
      }
      window.location.href = data.authorizationUrl;
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs">
      <div className="w-full max-w-md bg-white h-full flex flex-col justify-between shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#1d1e1c14] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-4 h-4 text-[#0d503f]" />
            <h2 className="font-display text-lg font-semibold text-[#1f1e1d]">
              Your Cart
            </h2>
          </div>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Close cart"
            className="p-1.5 text-[#666662] hover:text-[#1f1e1d] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <p className="font-display text-lg text-[#1f1e1d]">
                Your cart is empty
              </p>
              <p className="text-sm text-[#666662]">
                Explore books and Hey Woman Magazine editions to read online or
                download.
              </p>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-4 pb-4 border-b border-[#1d1e1c14]"
              >
                <img
                  src={item.coverImage}
                  alt={item.title}
                  className="w-16 h-20 object-cover bg-[#f5f5f5] shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-[11px] uppercase tracking-wider text-[#0d503f] font-semibold">
                    {item.category}
                  </div>
                  <h3 className="text-sm font-medium text-[#1f1e1d] truncate">
                    {item.title}
                  </h3>
                  <div className="text-sm font-semibold text-[#1f1e1d] mt-1">
                    ${item.priceUsd.toFixed(2)} USD
                  </div>
                  <div className="flex items-center gap-3 mt-2">
                    <div className="inline-flex items-center border border-[#1d1e1c14]">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="p-1.5 hover:bg-[#f5f5f5] cursor-pointer"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="p-1.5 hover:bg-[#f5f5f5] cursor-pointer"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      className="text-xs text-[#666662] hover:text-[#d44c0c] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Guest Checkout Form */}
        {items.length > 0 && (
          <form
            onSubmit={handlePaystackCheckout}
            className="px-6 py-5 border-t border-[#1d1e1c14] bg-[#f9f9f9] space-y-3"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#666662]">Subtotal</span>
              <span className="font-display text-lg font-semibold text-[#1f1e1d]">
                ${subtotalUsd.toFixed(2)} USD
              </span>
            </div>

            <div className="space-y-2">
              <input
                type="text"
                required
                placeholder="Your full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
              />
              <input
                type="email"
                required
                placeholder="Email for receipt & online reader link"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#1d1e1c14] focus:border-[#0d503f] outline-none"
              />
            </div>

            {error && (
              <p className="text-xs text-[#d44c0c] font-medium">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
            >
              <Lock className="w-4 h-4" />
              <span>
                {loading
                  ? "Processing..."
                  : `Pay Now — $${subtotalUsd.toFixed(2)} USD`}
              </span>
            </button>
            <p className="text-[11px] text-center text-[#757575]">
              Instant online reading (Heyzine) &amp; download link sent to your email. No account needed.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
