"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Copy } from "lucide-react";
import { brand } from "@/lib/brand";
import { IBaskinTreeMark } from "./SiteHeader";

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M13.5 9H16l-.4 3h-2.1v8h-3.2v-8H8.5V9h1.8V7.2c0-2 1.2-3.2 3.1-3.2.9 0 1.7.1 1.9.1v2.3h-1.3c-1 0-1.2.5-1.2 1.2V9z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current stroke-[1.8]" aria-hidden="true">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M16.6 5.82s.51.5 0 0A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5c-1.42 0-2.6-1.16-2.6-2.6 0-1.72 1.66-3.01 3.37-2.48V9.66c-3.45-.46-6.47 2.22-6.47 5.64 0 3.33 2.76 5.7 5.69 5.7 3.14 0 5.69-2.55 5.69-5.7V9.01a7.35 7.35 0 0 0 4.3 1.38V7.3s-1.88.09-3.24-1.48z" />
    </svg>
  );
}

function YouTubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current" aria-hidden="true">
      <path d="M21.58 7.19a2.75 2.75 0 0 0-1.94-1.95C17.93 4.78 12 4.78 12 4.78s-5.93 0-7.64.46A2.75 2.75 0 0 0 2.42 7.19 28.6 28.6 0 0 0 1.96 12a28.6 28.6 0 0 0 .46 4.81 2.75 2.75 0 0 0 1.94 1.95c1.71.46 7.64.46 7.64.46s5.93 0 7.64-.46a2.75 2.75 0 0 0 1.94-1.95A28.6 28.6 0 0 0 22.04 12a28.6 28.6 0 0 0-.46-4.81zM10 15V9l5.2 3-5.2 3z" />
    </svg>
  );
}

export default function SiteFooter() {
  const pathname = usePathname();
  const [copied, setCopied] = useState(false);

  if (pathname?.startsWith("/locker")) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(brand.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <footer className="bg-[#0d503f] text-white w-full">
      <div className="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-12 py-14 sm:py-20">
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-5 gap-8 sm:gap-10">
          {/* Brand + Social Icon Tiles */}
          <div className="col-span-2 md:col-span-2 space-y-6">
            <Link href="/" className="flex flex-col items-center w-[43px]">
              <IBaskinTreeMark color="#ffffff" />
              <span className="font-sans text-[9.58px] font-bold leading-tight text-white text-center">
                iBaskin
              </span>
              <span className="font-sans text-[5.85px] font-normal tracking-wider leading-tight text-white text-center">
                MEDIA
              </span>
            </Link>

            <div className="flex items-center gap-3 pt-1">
              <a
                href={brand.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-10 h-10 rounded-[10px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <FacebookIcon />
              </a>
              <a
                href={brand.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-10 h-10 rounded-[10px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <InstagramIcon />
              </a>
              <a
                href={brand.social.tiktok}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="TikTok"
                className="w-10 h-10 rounded-[10px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <TikTokIcon />
              </a>
              <a
                href={brand.social.youtube}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="YouTube"
                className="w-10 h-10 rounded-[10px] bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors"
              >
                <YouTubeIcon />
              </a>
            </div>
          </div>

          {/* Column 3: QUICK LINKS */}
          <div className="space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
              QUICK LINKS
            </div>
            <ul className="space-y-3 text-sm text-white/85">
              <li>
                <Link href="/music" className="hover:text-[#ffe51f] transition-colors">
                  Listen
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#ffe51f] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/watch" className="hover:text-[#ffe51f] transition-colors">
                  Watch
                </Link>
              </li>
              <li>
                <Link href="/#whats-new" className="hover:text-[#ffe51f] transition-colors">
                  What&apos;s New
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: OUR HUB */}
          <div className="space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
              OUR HUB
            </div>
            <ul className="space-y-3 text-sm text-white/85">
              <li>
                <Link href="/books" className="hover:text-[#ffe51f] transition-colors">
                  Books
                </Link>
              </li>
              <li>
                <Link href="/journal" className="hover:text-[#ffe51f] transition-colors">
                  Journal
                </Link>
              </li>
              <li>
                <Link href="/music" className="hover:text-[#ffe51f] transition-colors">
                  Music
                </Link>
              </li>
              <li>
                <Link href="/magazine" className="hover:text-[#ffe51f] transition-colors">
                  Magazine
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 5: CONTACT */}
          <div className="col-span-2 sm:col-span-1 space-y-4">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80">
              CONTACT
            </div>
            <div className="space-y-3 text-sm">
              <a
                href={`mailto:${brand.email}`}
                className="block text-white/90 hover:text-[#ffe51f] transition-colors break-all"
              >
                {brand.email}
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/15 hover:bg-white/25 text-xs text-white transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#ffe51f]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-14 pt-6 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/70">
          <p>
            &copy; {new Date().getFullYear()}{" "}
            <a
              href="https://kator.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-white underline underline-offset-4 transition-colors"
            >
              iBaskin Media
            </a>
            . All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link href="/foundation" className="hover:text-white transition-colors">
              Foundation
            </Link>
            <Link href="/library" className="hover:text-white transition-colors">
              My Library
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
