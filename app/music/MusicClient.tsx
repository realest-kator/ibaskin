"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { MusicRelease } from "../data/ibaskin";

const WAVE_HEIGHTS = [10, 18, 26, 14, 30, 22, 16, 28, 20, 32, 18, 24, 14, 28, 20, 12];

export default function MusicClient({
  releases,
  fallbackStreamingUrl,
}: {
  releases: MusicRelease[];
  fallbackStreamingUrl: string;
}) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [pausedByScrollId, setPausedByScrollId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  // Auto-pause when the active track scrolls out of view; auto-resume when back in view
  useEffect(() => {
    const activeId = playingId || pausedByScrollId;
    if (!activeId) return;
    const el = cardRefs.current[activeId];
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting && playingId === activeId && audioRef.current) {
          audioRef.current.pause();
          setPausedByScrollId(activeId);
          setPlayingId(null);
        } else if (entry.isIntersecting && pausedByScrollId === activeId && audioRef.current) {
          audioRef.current
            .play()
            .then(() => {
              setPlayingId(activeId);
              setPausedByScrollId(null);
            })
            .catch(() => setPausedByScrollId(null));
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [playingId, pausedByScrollId]);

  const togglePreview = (track: MusicRelease) => {
    const previewUrl =
      track.audioPreviewUrl ||
      releases.find((r) => r.audioPreviewUrl)?.audioPreviewUrl;
    if (!previewUrl) return;

    setPausedByScrollId(null);

    if (playingId === track.id && audioRef.current) {
      audioRef.current.pause();
      setPlayingId(null);
      return;
    }

    if (audioRef.current && pausedByScrollId === track.id) {
      audioRef.current.play().catch(() => setPlayingId(null));
      setPlayingId(track.id);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(previewUrl);
    audioRef.current = audio;
    audio.onended = () => {
      setPlayingId(null);
      setPausedByScrollId(null);
    };
    audio.onerror = () => {
      setPlayingId(null);
      setPausedByScrollId(null);
    };
    audio.play().catch(() => setPlayingId(null));
    setPlayingId(track.id);
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5">
      {releases.map((track) => {
        const isPlaying = playingId === track.id;
        return (
          <article
            key={track.id}
            ref={(el) => {
              cardRefs.current[track.id] = el;
            }}
            className="flex flex-col"
          >
            <div className="relative aspect-square overflow-hidden bg-[#1f1e1d] rounded-[4px]">
              <img
                src={track.coverImage}
                alt={track.title}
                className="w-full h-full object-cover"
              />
              {isPlaying && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                  <div className="px-4 py-2.5 rounded-full bg-[#1f1e1d]/90 flex items-center gap-[3px] shadow-lg">
                    {WAVE_HEIGHTS.map((h, i) => (
                      <span
                        key={i}
                        className="w-[3px] rounded-full bg-white animate-pulse"
                        style={{
                          height: `${h}px`,
                          animationDelay: `${(i % 5) * 120}ms`,
                          animationDuration: "800ms",
                        }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
              <div className="flex flex-col min-w-0">
                <span className="font-display text-sm sm:text-base font-semibold text-[#1f1e1d] leading-snug truncate">
                  {track.title}
                </span>
                <span className="text-xs text-[#888884] mt-0.5">
                  {track.artist}
                </span>
              </div>

              <button
                type="button"
                onClick={() => togglePreview(track)}
                aria-label={
                  track.audioPreviewUrl
                    ? isPlaying
                      ? `Pause ${track.title}`
                      : `Play preview of ${track.title}`
                    : `Listen to ${track.title}`
                }
                className="shrink-0 w-9 h-9 rounded-full bg-[#d44c0c] hover:bg-[#c0430a] flex items-center justify-center text-white transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 fill-white" />
                ) : (
                  <Play className="w-4 h-4 fill-white translate-x-[1px]" />
                )}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
