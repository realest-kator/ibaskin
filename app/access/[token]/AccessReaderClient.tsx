"use client";

import React, { useState } from "react";
import { BookOpen, Download, ExternalLink, X } from "lucide-react";

export interface PurchasedItemWithReader {
  id: string;
  title: string;
  category: string;
  quantity: number;
  price_usd: number;
  heyzineEmbedUrl: string | null;
  hasDownload: boolean;
}

export default function AccessReaderClient({
  orderId,
  token,
  items,
}: {
  orderId: string;
  token: string;
  items: PurchasedItemWithReader[];
}) {
  const [activeReaderId, setActiveReaderId] = useState<string | null>(
    items.find((i) => i.heyzineEmbedUrl)?.id || null
  );

  return (
    <div className="space-y-6">
      {items.map((item) => {
        const isOpen = activeReaderId === item.id;
        return (
          <div
            key={item.id}
            className="bg-white border border-[#1d1e1c14] p-6 sm:p-8 space-y-5"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#d44c0c]">
                  {item.category}
                </div>
                <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#1f1e1d]">
                  {item.title}
                </h2>
              </div>
              <span className="text-sm font-semibold text-[#1f1e1d] shrink-0">
                ${item.price_usd.toFixed(2)} USD
              </span>
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              {item.heyzineEmbedUrl && (
                <button
                  type="button"
                  onClick={() => setActiveReaderId(isOpen ? null : item.id)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#0d503f] hover:bg-[#0d4c3b] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  {isOpen ? (
                    <>
                      <X className="w-4 h-4" />
                      <span>Close Reader</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-4 h-4" />
                      <span>Read Online</span>
                    </>
                  )}
                </button>
              )}

              {item.heyzineEmbedUrl && (
                <a
                  href={`/api/reader?orderId=${orderId}&itemId=${item.id}&token=${token}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#1d1e1c14] text-[#1f1e1d] text-sm font-medium hover:border-[#0d503f] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>Open Fullscreen</span>
                </a>
              )}

              {item.hasDownload && (
                <a
                  href={`/api/download?orderId=${orderId}&itemId=${item.id}&token=${token}`}
                  download
                  className="inline-flex items-center gap-2 px-5 py-2.5 border border-[#0d503f] text-[#0d503f] text-sm font-medium hover:bg-[#0d503f] hover:text-white transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>Download Offline Copy</span>
                </a>
              )}
            </div>

            {isOpen && item.heyzineEmbedUrl && (
              <div className="pt-2">
                <div className="w-full h-[72vh] min-h-[480px] border border-[#1d1e1c14] bg-[#f5f5f5] overflow-hidden">
                  <iframe
                    src={item.heyzineEmbedUrl}
                    title={`${item.title} — Flipbook Reader`}
                    className="w-full h-full border-0"
                    allowFullScreen
                    allow="autoplay; fullscreen; clipboard-write"
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
