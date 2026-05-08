"use client";

import { useEffect, useRef, useState } from "react";
import { Player, type PlayerRef } from "@remotion/player";
import {
  WorkshopFilm as WorkshopFilmLandscape,
  WORKSHOP_FPS,
  WORKSHOP_DURATION_FRAMES,
  WORKSHOP_WIDTH,
  WORKSHOP_HEIGHT,
} from "@/remotion/WorkshopFilm";
import {
  WorkshopFilmMobile as WorkshopFilmPortrait,
  WORKSHOP_MOBILE_WIDTH,
  WORKSHOP_MOBILE_HEIGHT,
} from "@/remotion/WorkshopFilmMobile";

/**
 * Scroll-synced Remotion film. Outer section is 400svh tall; inner viewport
 * sticks at top:0 and the Player covers it. Frame is driven by scroll
 * progress on a rAF loop.
 *
 * Two compositions:
 *   - WorkshopFilmLandscape (1920x1080) — desktop / landscape
 *   - WorkshopFilmPortrait  (1080x1920) — mobile portrait, text re-laid out
 *
 * Switches at runtime based on viewport aspect, so text never crops.
 */
export default function WorkshopFilm() {
  const sectionRef = useRef<HTMLElement>(null);
  const playerRef = useRef<PlayerRef>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setReducedMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    const updateOrient = () => {
      setIsPortrait(window.innerWidth < window.innerHeight);
    };
    updateOrient();
    window.addEventListener("resize", updateOrient);
    return () => window.removeEventListener("resize", updateOrient);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    let lastFrame = -1;

    const update = () => {
      raf = 0;
      const player = playerRef.current;
      if (!player) return;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      const totalScroll = rect.height - vh;
      if (totalScroll <= 0) return;
      const progress = Math.min(
        1,
        Math.max(0, (-rect.top) / totalScroll),
      );
      const frame = Math.round(progress * (WORKSHOP_DURATION_FRAMES - 1));
      if (frame !== lastFrame) {
        lastFrame = frame;
        try {
          player.pause();
          player.seekTo(frame);
        } catch {}
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reducedMotion, isPortrait]);

  if (reducedMotion) {
    return (
      <section className="bg-ink px-6 py-32 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70">
          Workshop
        </p>
        <h2 className="mx-auto mt-6 max-w-2xl font-display text-3xl leading-tight text-paper-warm">
          Made by hand, in four steps, over ninety days.
        </h2>
      </section>
    );
  }

  // Cover-crop wrapper sized so the matching aspect composition fills viewport.
  // Landscape: oversize against the 16:9 composition.
  // Portrait: oversize against the 9:16 composition.
  const coverStyle = isPortrait
    ? {
        width: "max(100vw, calc(100svh * 9 / 16))",
        height: "max(100svh, calc(100vw * 16 / 9))",
      }
    : {
        width: "max(100vw, calc(100svh * 16 / 9))",
        height: "max(100svh, calc(100vw * 9 / 16))",
      };

  return (
    <section
      ref={sectionRef}
      className="relative h-[400svh] bg-ink"
      aria-label="Workshop process — scroll to advance"
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={coverStyle}
        >
          {isPortrait ? (
            <Player
              key="portrait"
              ref={playerRef}
              component={WorkshopFilmPortrait}
              durationInFrames={WORKSHOP_DURATION_FRAMES}
              compositionWidth={WORKSHOP_MOBILE_WIDTH}
              compositionHeight={WORKSHOP_MOBILE_HEIGHT}
              fps={WORKSHOP_FPS}
              controls={false}
              autoPlay={false}
              loop={false}
              clickToPlay={false}
              acknowledgeRemotionLicense
              style={{
                width: "100%",
                height: "100%",
              }}
            />
          ) : (
            <Player
              key="landscape"
              ref={playerRef}
              component={WorkshopFilmLandscape}
              durationInFrames={WORKSHOP_DURATION_FRAMES}
              compositionWidth={WORKSHOP_WIDTH}
              compositionHeight={WORKSHOP_HEIGHT}
              fps={WORKSHOP_FPS}
              controls={false}
              autoPlay={false}
              loop={false}
              clickToPlay={false}
              acknowledgeRemotionLicense
              style={{
                width: "100%",
                height: "100%",
              }}
            />
          )}
        </div>
        <div className="pointer-events-none absolute right-6 top-6 font-mono text-[10px] uppercase tracking-[0.3em] text-paper-warm/50">
          Workshop · scroll
        </div>
      </div>
    </section>
  );
}
