import React from "react";
import { ExternalLink } from "lucide-react";
import { getWatchVideos } from "@/lib/ibaskinData";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Watch",
  description: "Stories you can see — 3 Scriptures with Naya, Spoken Words, and POV Videos.",
};

export default async function WatchPage() {
  const videos = await getWatchVideos();
  return (
    <div className="bg-[#f9f9f9] text-[#1f1e1d]">
      <section className="max-w-7xl mx-auto px-5 sm:px-8 pt-14 sm:pt-20 pb-12">
        <div className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#0d503f]">
          Watch · The Image
        </div>
        <h1 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight mt-2">
          Stories you can see.
        </h1>
        <p className="text-base text-[#666662] mt-3 max-w-2xl">
          3 Scriptures with Naya, Spoken Words, and visual storytelling created to
          inspire faith.
        </p>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 pb-20 space-y-10">
        {videos.map((video) => (
          <article
            key={video.id}
            className="bg-white border border-[#1d1e1c14] grid grid-cols-1 lg:grid-cols-12 overflow-hidden"
          >
            <div className="lg:col-span-7 aspect-video bg-[#1f1e1d]">
              <iframe
                src={video.youtubeEmbedUrl}
                title={video.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="lg:col-span-5 p-7 sm:p-10 flex flex-col justify-center space-y-4">
              <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#d44c0c]">
                <span>{video.category}</span>
                <span>·</span>
                <span>{video.episode}</span>
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#1f1e1d]">
                {video.title}
              </h2>
              <p className="text-sm text-[#666662] leading-relaxed">
                {video.description}
              </p>
              <a
                href={video.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#0d503f] hover:underline underline-offset-4 pt-2"
              >
                <span>Watch on YouTube</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
