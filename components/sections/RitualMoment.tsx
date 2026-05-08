"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Full-bleed cinematic loop. Sits between Heritage and Workshop as a quiet
 * gravity center — no text on the video itself (per the no-text-over-video
 * rule); the moment is the moment.
 *
 * Lazy-mounts the <video> on first IntersectionObserver hit so the ~2MB MP4
 * doesn't block initial paint. Falls back to the poster JPG until then.
 */
export default function RitualMoment() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [shouldLoad, setShouldLoad] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return;
    const node = containerRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            io.disconnect();
            break;
          }
        }
      },
      { rootMargin: "200px" },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={containerRef}
      className="relative h-svh w-full overflow-hidden bg-ink"
      aria-label="The first stroke"
    >
      {/* Poster always paints — instant content even before video downloads */}
      <div
        className="absolute inset-0 h-full w-full bg-cover bg-center"
        style={{ backgroundImage: "url(/images/ritual/poster.jpg)" }}
        aria-hidden="true"
      />
      {shouldLoad && (
        <video
          src="/videos/ritual-stroke.mp4"
          poster="/images/ritual/poster.jpg"
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      {/* Subtle vignette so the cut into the next section reads softer. */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-ink/30 via-transparent to-ink/40"
        aria-hidden="true"
      />
    </section>
  );
}
