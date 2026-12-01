"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "../context/CartContext";

const EXPLORE_LINKS = [
  { label: "Journals", href: "/journal" },
  { label: "Books", href: "/books" },
  { label: "Music", href: "/music" },
  { label: "Magazine", href: "/magazine" },
  { label: "What's New", href: "/#whats-new" },
];

export function IBaskinTreeMark({ color = "#0d503f" }: { color?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 31 35"
      className="w-[31px] h-[35px] shrink-0"
      aria-hidden="true"
    >
      <path
        d="M 3.204 18.847 L 3.32 18.614 C 2.88 18.212 3.956 18.014 3.393 17.825 C 2.246 17.441 2.734 17.662 2.727 17.759 C 2.705 18.083 3.122 18.819 3.204 18.847 Z"
        fill={color}
      />
    </svg>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const { itemCount, openCart } = useCart();
  const [exploreOpen, setExploreOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (pathname?.startsWith("/locker")) return null;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#fafbfc] border-b border-[#1d1e1c14]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 h-[78px] flex items-center justify-between gap-4">
        {/* Compact header logo */}
        <Link href="/" className="shrink-0 flex items-center" aria-label="iBaskin Media home">
          <img
            src="/logo2.svg"
            alt="iBaskin Media"
            className="h-[54px] w-auto max-w-[86px] object-contain"
          />
        </Link>

        {/* Centered Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-[14px] font-normal text-[#666662]">
          <div
            className="relative"
            onMouseEnter={() => setExploreOpen(true)}
            onMouseLeave={() => setExploreOpen(false)}
          >
            <button
              type="button"
              onClick={() => setExploreOpen((v) => !v)}
              className="inline-flex items-center gap-1 py-2 hover:text-[#0d503f] transition-colors cursor-pointer"
            >
              <span>Explore</span>
              <ChevronDown
                className={`w-3.5 h-3.5 opacity-70 transition-transform ${
                  exploreOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {exploreOpen && (
              <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 w-56">
                <div className="bg-[#0d503f] rounded-[8px] shadow-xl overflow-hidden py-1">
                  {EXPLORE_LINKS.map((item) => (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setExploreOpen(false)}
                      className="block px-5 py-3.5 text-[14px] font-medium text-white hover:bg-[#0d4c3b] transition-colors"
                    >
                      {item.label}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/about"
            className={`hover:text-[#0d503f] transition-colors ${
              pathname === "/about" ? "text-[#0d503f] font-medium" : ""
            }`}
          >
            About
          </Link>

          <Link
            href="/watch"
            className={`hover:text-[#0d503f] transition-colors ${
              pathname === "/watch" ? "text-[#0d503f] font-medium" : ""
            }`}
          >
            Watch
          </Link>
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {itemCount > 0 && (
            <button
              type="button"
              onClick={openCart}
              aria-label="Open cart"
              className="relative inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1f1e1d] rounded-[4px] border border-[#1d1e1c14] bg-white hover:border-[#0d503f] transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{itemCount}</span>
            </button>
          )}

          <Link
            href="/submit"
            className="hidden sm:inline-flex items-center justify-center px-8 py-2.5 rounded-[4px] bg-[#0d503f] text-white text-[14px] font-medium tracking-[0.42px] leading-[20px] hover:bg-[#0d4c3b] transition-colors"
          >
            Submit a Story
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="md:hidden p-2 -mr-2 text-[#1f1e1d] hover:text-[#0d503f] cursor-pointer"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-[#1d1e1c14] px-5 py-5 space-y-5 shadow-lg max-h-[calc(100vh-70px)] overflow-y-auto">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#757575] pb-1.5">
              Explore
            </div>
            {EXPLORE_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-[15px] font-medium text-[#1f1e1d] hover:text-[#0d503f]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="space-y-1 pt-1">
            <Link
              href="/about"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-[15px] font-medium text-[#1f1e1d] hover:text-[#0d503f]"
            >
              About
            </Link>
            <Link
              href="/watch"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-[15px] font-medium text-[#1f1e1d] hover:text-[#0d503f]"
            >
              Watch
            </Link>
            <Link
              href="/foundation"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-[15px] font-medium text-[#1f1e1d] hover:text-[#0d503f]"
            >
              Foundation &amp; Give
            </Link>
            <Link
              href="/library"
              onClick={() => setMobileOpen(false)}
              className="block py-2 text-[15px] font-medium text-[#0d503f]"
            >
              My Library
            </Link>
          </div>

          <Link
            href="/submit"
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center px-6 py-3 rounded-[4px] bg-[#0d503f] text-white text-[14px] font-medium"
          >
            Submit a Story
          </Link>
        </div>
      )}
    </header>
  );
}
