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
  { label: "What's New", href: "/updates" },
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
      <path
        d="M 12.046 13.841 C 12.373 13.813 12.362 13.821 12.684 13.839 C 12.645 14.694 12.84 15.137 12.886 15.24 C 12.684 15.529 12.668 15.515 12.585 15.863 C 12.325 15.705 12.327 15.725 12.052 15.61 C 11.185 15.248 10.373 14.193 10.509 14.167 C 10.853 14.104 11.748 15.017 12.06 15.157 C 12.156 15.2 12.597 15.151 12.046 13.841 Z"
        fill={color}
      />
      <path
        d="M 14.076 3.222 L 14.386 3.522 C 13.995 4.046 13.855 4.085 13.858 5.009 C 13.86 5.843 14.832 6.173 14.875 5.667 C 14.931 5.022 14.846 5.029 14.899 4.374 C 14.956 3.678 15.526 3.838 15.52 4.369 C 15.518 4.539 15.27 5.021 15.44 5.648 C 15.458 5.712 15.508 6.348 16.021 5.79 C 16.943 4.786 16.546 4.388 16.303 3.939 C 16.447 3.814 16.59 3.689 16.733 3.564 C 16.702 2.698 16.654 2.7 16.165 1.974 C 15.894 1.572 16.191 1.389 16.486 1.632 C 17.75 2.674 16.595 4.872 17.338 4.542 C 17.401 4.514 18.215 3.6 18.055 2.869 C 17.943 2.361 17.202 1.628 17.786 1.653 C 18.271 1.673 18.545 2.65 18.617 2.697 C 19.095 3.012 19.148 1.507 21.183 2.044 C 21.291 2.073 23.404 1.918 22.661 2.418 C 22.575 2.476 22.547 2.324 21.374 2.575 C 20.63 2.735 19.957 2.101 18.921 3.349 C 18.38 4.001 18.76 4.354 16.912 5.612 C 16.195 6.1 16.184 6.606 16.181 6.712 C 16.165 7.464 16.631 8.013 15.93 8.886 C 15.348 9.609 15.152 10.238 15.63 10.045 C 15.66 10.033 15.624 10.007 15.924 9.773 C 16.098 9.637 16.302 9.538 16.455 9.379 C 16.524 9.308 16.506 9.182 16.567 9.104 C 16.741 8.877 17.27 9.371 16.465 10.064 C 16.157 10.33 14.943 10.975 16.046 12.908 C 16.254 13.274 18.032 12.757 17.641 10.948 C 17.478 10.19 17.427 10.199 17.508 9.041 C 17.565 8.24 16.316 6.839 16.965 6.323 C 17.529 5.874 16.972 6.87 17.53 7.593 C 18.032 8.243 18.133 8.931 18.589 8.561 C 19.693 7.663 18.902 6.157 19.58 6.839 C 19.58 6.839 20.223 7.93 19.018 9.003 C 18.931 9.081 18.37 9.456 18.299 9.901 C 18.263 10.124 18.474 10.335 18.66 10.171 C 19.519 9.414 20.424 9.495 20.432 8.631 C 20.433 8.531 20.272 6.932 20.763 6.909 C 21.134 6.891 21.057 7.314 21.049 7.355 C 20.947 7.911 20.629 8.334 21.161 8.143 C 21.467 8.033 21.624 7.632 21.646 7.576 C 21.663 7.531 21.658 7.531 21.773 6.283 C 21.853 6.128 21.932 5.973 22.012 5.818 C 22.202 5.568 22.197 5.574 22.392 5.334 L 22.696 5.653 C 22.258 6.549 22.364 6.578 22.305 7.568 C 22.276 8.035 23.795 8.038 24.187 7.359 C 24.456 6.895 24.348 6.098 25.657 6.077 C 26.227 6.068 26.113 6.44 25.865 6.48 C 25.542 6.531 25.366 6.333 24.9 7.192 C 23.609 9.572 22.118 7.533 21.06 9.11 C 20.548 9.872 20.589 9.942 19.707 10.34 C 18.774 10.762 18.67 12.034 18.439 12.46 C 17.826 13.591 19.839 12.369 20.033 12.158 C 20.653 11.482 20.275 11.115 21.36 10.459 C 22.175 9.965 21.731 8.581 23.492 9.094 C 23.521 9.394 23.541 9.399 23.523 9.417 C 23.473 9.468 23.381 9.428 23.31 9.431 C 23.239 9.433 23.168 9.426 23.098 9.431 C 22.245 9.495 22.253 10.139 22.691 10.22 C 23.48 10.366 23.979 9.448 24.04 9.335 C 24.487 8.825 24.565 8.923 25.042 8.436 C 25.536 7.931 25.411 7.712 25.482 7.581 C 25.648 7.275 25.811 7.56 25.824 7.584 C 26.154 8.161 25.078 8.97 24.502 9.843 C 24.138 10.393 23.685 10.506 24.238 10.868 C 25.142 11.461 25.532 11.161 25.892 11.004 C 26.2 10.863 26.195 10.851 26.224 10.851 C 26.9 10.855 25.582 12.56 23.98 11.357 C 22.254 10.06 20.984 11.492 21.441 11.741 C 21.528 11.788 21.532 11.763 22.471 11.714 C 22.514 11.711 23.147 11.678 22.912 12.04 C 22.477 12.709 21.339 11.751 19.909 13.086 C 19.041 13.896 18.965 13.823 17.782 13.846 C 17.265 13.856 16.572 14.212 16.36 14.428 C 15.939 14.858 15.878 16.063 15.898 16.282 C 15.973 17.131 15.901 17.123 15.955 17.97 C 15.957 18.011 16.16 18.163 16.27 18.14 C 16.527 18.088 16.401 17.848 18.176 17.049 C 19.546 16.432 19.626 16.246 19.797 14.159 C 19.885 13.085 21.506 12.488 21.653 12.872 C 21.769 13.174 21.557 13.081 21.256 13.195 C 21.148 13.237 20.408 13.518 20.395 14.366 C 20.386 14.935 20.732 14.382 21.578 14.051 C 22.258 13.784 22.245 13.734 22.56 13.146 C 22.805 12.688 23.608 12.206 23.798 12.389 C 24.222 12.795 22.331 13.368 23.336 13.655 C 23.917 13.821 24.207 12.594 25.645 12.368 C 27.725 12.042 26.752 10.862 27.123 9.678 C 27.156 9.575 27.515 8.433 27.563 8.398 C 27.718 8.286 28.123 8.469 27.856 9.289 C 27.624 10.001 27.636 10.004 27.673 10.749 C 27.721 11.719 27.571 11.697 27.553 11.813 C 27.48 12.283 27.748 12.164 28.199 11.998 C 28.943 11.726 28.875 12.274 28.782 12.402 C 28.444 12.864 27.514 12.571 27.169 12.717 C 25.412 13.463 24.785 12.903 24.389 13.734 C 24.003 14.543 25.167 13.963 25.229 13.932 C 25.619 13.737 25.744 14.054 25.432 14.358 C 24.289 15.475 22.182 14.513 21.849 14.702 C 21.484 14.909 21.653 14.932 20.896 15.495 C 20.819 15.552 20.674 15.659 20.779 15.862 C 20.867 16.03 21.028 15.966 21.24 15.908 C 22.419 15.588 22.467 15.729 22.907 15.657 C 23.861 15.5 23.903 16.292 23.383 16.51 C 22.633 16.824 22.425 16.36 22.393 16.341 C 21.258 16.43 21.278 16.449 20.171 16.647 C 19.124 16.833 19.656 17.508 18.895 17.903 C 17.781 18.481 17.854 18.097 16.922 18.477 C 16.701 18.567 16.004 18.81 16.007 19.52 C 16.012 20.531 15.925 23.606 16.625 26.271 C 16.768 26.817 17.079 28.006 17.274 28.609 C 17.434 29.104 17.59 29.599 17.775 30.085 C 18.027 30.747 18.301 31.404 18.634 32.028 C 19.167 33.025 19.997 33.896 20.464 34.93 L 10.613 34.948 C 11.469 32.893 12.114 31.34 12.838 29.393 C 13.726 27.007 13.68 24.432 13.978 21.988 C 14.072 21.224 14.236 20.471 14.228 19.699 C 14.22 18.876 13.924 18.419 13.218 18.002 C 12.15 17.372 11.964 17.266 11.337 16.942 C 11.201 16.871 10.679 16.652 10.029 16.727 C 9.317 16.81 8.855 17.256 8.613 17.09 C 8.37 16.924 8.702 16.298 9.211 16.178 C 9.483 16.114 9.738 15.864 9.698 15.729 C 9.633 15.507 8.436 16.332 7.562 15.308 C 7.213 14.901 6.774 14.904 6.133 14.918 C 5.829 14.925 6.087 14.573 6.238 14.568 C 7.058 14.544 7.367 14.777 7.648 14.888 C 7.991 15.023 8.856 15.367 9.104 14.979 C 9.181 14.859 9.167 14.703 9.035 14.661 C 8.81 14.591 8.481 14.637 8.477 14.477 C 8.473 14.342 8.798 13.963 8.742 13.841 C 8.65 13.643 7.554 13.237 7.25 13.226 C 6.727 13.208 6.469 13.562 6.067 13.571 C 5.146 13.59 5.568 13.063 5.716 12.899 C 6.327 12.222 7.043 13.005 7.456 12.248 C 7.516 12.138 7.589 11.797 7.479 11.749 C 7.392 11.711 6.374 11.466 5.451 11.829 C 4.442 12.226 3.749 12.313 3.746 12.198 C 3.742 12.063 3.788 12.062 4.302 11.807 C 5.66 11.132 5.437 11.31 6.02 10.805 C 6.695 10.22 6.418 10.228 7.211 9.317 C 7.721 8.732 7.095 8.174 8.215 7.801 C 8.638 7.66 8.395 8.034 8.413 8.735 C 8.431 9.452 8.695 9.139 8.712 9.811 C 8.715 9.93 8.719 10.068 8.838 10.065 C 9.212 10.056 8.898 8.678 9.286 7.461 C 9.307 7.394 9.573 6.535 10.025 7.495 C 10.273 8.023 10.119 8.867 10.558 8.82 C 11.307 8.742 10.978 8.746 11.391 8.133 C 11.44 8.061 11.278 7.463 11.718 7.11 C 12.212 6.715 12.263 8.532 12.927 8.501 C 13.781 8.461 14.374 9.208 14.878 8.686 C 14.959 8.602 14.94 7.977 14.938 7.882 C 14.929 7.514 14.693 7.651 14.129 6.678 C 13.864 6.22 12.648 6.809 12.299 6.008 C 12.248 5.891 12.238 5.479 12.393 5.424 C 12.695 5.317 13.091 5.951 13.489 5.389 C 13.81 4.936 12.662 4.307 12.567 4.027 C 12.487 3.792 12.655 3.635 12.712 3.575 C 13.058 3.214 13.188 3.661 13.524 3.541 C 13.792 3.446 13.733 3.467 14.076 3.222 Z"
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
    <header className="sticky top-0 z-40 w-full bg-[#fafbfc]/90 backdrop-blur-[10px] border-b border-[#8a8a85]/20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-8 lg:px-12 py-3 flex items-center justify-between gap-4">
        {/* Stacked Tree + Wordmark Logo matching Framer */}
        <Link href="/" className="flex flex-col items-center w-[43px] shrink-0">
          <IBaskinTreeMark color="#0d503f" />
          <span className="font-sans text-[9.58px] font-bold leading-tight text-[#0d503f] text-center">
            iBaskin
          </span>
          <span className="font-sans text-[5.85px] font-normal tracking-wider leading-tight text-[#0d503f] text-center">
            MEDIA
          </span>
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
                <div className="bg-[#0d503f] rounded-[8px] shadow-xl overflow-hidden divide-y divide-white/15">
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
              className="relative inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1f1e1d] rounded-[4px] border border-[#1d1e1c14] bg-white hover:border-[#0d503f] transition-colors cursor-pointer"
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
                className="block py-2.5 text-[15px] font-medium text-[#1f1e1d] hover:text-[#0d503f] border-b border-black/5 last:border-b-0"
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
