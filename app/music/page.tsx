import React from "react";
import { getMusicReleases } from "@/lib/ibaskinData";
import { brand } from "@/lib/brand";
import MusicClient from "./MusicClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Music",
  description: "Faith, hope & worship in every melody — iBaskin Music.",
};

export default async function MusicPage() {
  const releases = await getMusicReleases();
  const spotifyUrl =
    "https://open.spotify.com/album/02gSYK32yU4cqp458iellG?si=Ef2oOabzQzmpj51zmnqm6g&utm_source=whatsapp";
  const appleMusicUrl = "https://music.apple.com/us/search?term=iBaskin%20Music";
  const youtubeMusicUrl =
    "https://music.youtube.com/playlist?list=OLAK5uy_n_Wm6NlVBo79QhQFM6C20BNv4aQWHwGzA&si=VFS5R-BlzNDRAuOo&drli=1";

  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d] overflow-x-hidden">
      {/* Album grid section */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-10">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
              The Voice &middot; Born of his Presence
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-1">
              Album &amp; Track Previews
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-[#666662]">
            Tap play on any track for an inline preview.
          </p>
        </div>
        <MusicClient releases={releases} fallbackStreamingUrl={youtubeMusicUrl} />
      </section>

      {/* Listen now on platforms */}
      <section className="pb-20 pt-6">
        <p className="text-center text-[11px] font-semibold uppercase tracking-[0.22em] text-[#666662] mb-5">
          Listen Now On:
        </p>
        <div className="flex items-center justify-center gap-5">
          {/* Spotify */}
          <a
            href={spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Spotify"
            className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center hover:scale-105 transition-transform"
          >
            <svg viewBox="0 0 24 24" className="w-12 h-12" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="12" r="12" fill="#1DB954" />
              <path
                d="M17.9 10.9C14.7 9 9.35 8.8 6.3 9.75c-.5.15-1-.15-1.15-.6-.15-.5.15-1 .6-1.15 3.55-1.05 9.4-.85 13.1 1.35.45.25.6.85.35 1.3-.25.35-.85.5-1.3.25zm-.1 2.8c-.25.35-.7.5-1.05.25-2.7-1.65-6.8-2.15-9.95-1.15-.4.1-.85-.1-.95-.5-.1-.4.1-.85.5-.95 3.65-1.1 8.15-.55 11.25 1.35.3.15.45.65.2 1zm-1.2 2.75c-.2.3-.55.4-.85.2-2.35-1.45-5.3-1.75-8.8-.95-.35.1-.65-.15-.75-.45-.1-.35.15-.65.45-.75 3.8-.85 7.1-.5 9.7 1.1.35.15.4.55.25.85z"
                fill="white"
              />
            </svg>
          </a>

          {/* Apple Music */}
          <a
            href={appleMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Apple Music"
            className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center hover:scale-105 transition-transform"
          >
            <svg viewBox="0 0 50 50" className="w-12 h-12" xmlns="http://www.w3.org/2000/svg">
              <rect width="50" height="50" rx="25" fill="#FC3C44" />
              <path
                d="M34 17.5v12.1c0 1.6-1 3-2.5 3.5-.4.1-.8.2-1.2.2-1.7 0-3-1.3-3-3s1.3-3 3-3c.5 0 1 .1 1.5.4V21.2l-9 2.4v9.5c0 1.6-1 3-2.5 3.5-.4.1-.8.2-1.2.2-1.7 0-3-1.3-3-3s1.3-3 3-3c.5 0 1 .1 1.5.4V19.3L34 17.5z"
                fill="white"
              />
            </svg>
          </a>

          {/* YouTube Music */}
          <a
            href={youtubeMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube Music"
            className="w-12 h-12 rounded-full overflow-hidden flex items-center justify-center hover:scale-105 transition-transform"
          >
            <svg viewBox="0 0 50 50" className="w-12 h-12" xmlns="http://www.w3.org/2000/svg">
              <circle cx="25" cy="25" r="25" fill="#FF0000" />
              <path
                d="M36.4 18.6c-.4-1.4-1.5-2.4-2.9-2.8C31 15 25 15 25 15s-6 0-8.5.8c-1.4.4-2.5 1.4-2.9 2.8C13 21 13 25 13 25s0 4 .6 6.4c.4 1.4 1.5 2.4 2.9 2.8C19 35 25 35 25 35s6 0 8.5-.8c1.4-.4 2.5-1.4 2.9-2.8C37 29 37 25 37 25s0-4-.6-6.4z"
                fill="white"
              />
              <polygon points="22,20 30,25 22,30" fill="#FF0000" />
            </svg>
          </a>
        </div>
      </section>
    </div>
  );
}
