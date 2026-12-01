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
  const spotifyUrl = "https://open.spotify.com/search/iBaskin%20Music";
  const appleMusicUrl = "https://music.apple.com/us/search?term=iBaskin%20Music";
  const youtubeMusicUrl = "https://music.youtube.com/search?q=iBaskin+Music";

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
            <svg viewBox="0 0 50 50" className="w-12 h-12" xmlns="http://www.w3.org/2000/svg">
              <circle cx="25" cy="25" r="25" fill="#1DB954" />
              <path
                d="M34.5 22.3c-5.3-3.2-14-3.4-19-.9-.8.5-1 1.5-.6 2.3.4.8 1.5 1 2.3.6 4.2-2.5 11.3-2.3 15.7.7.7.4 1.6.2 2-.5.5-.7.2-1.7-.4-2.2zm-.3 4.9c-.4.6-1.2.8-1.8.4-4.4-2.7-11.1-3.5-16.3-1.9-.7.2-1.4-.2-1.6-.9-.2-.7.2-1.4.9-1.6 5.9-1.8 13.3-1 18.3 2.2.6.4.8 1.2.5 1.8zm-2.1 4.7c-.3.5-1 .7-1.5.4-3.9-2.4-8.7-2.9-14.4-1.6-.6.1-1.1-.3-1.3-.9-.1-.6.3-1.1.9-1.3 6.2-1.4 11.5-.8 15.9 1.9.5.4.7 1 .4 1.5z"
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
