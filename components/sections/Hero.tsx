"use client";

import { useEffect, useState } from "react";
import { motion } from "motion/react";
import InkCanvas from "@/components/fluid/InkCanvas";

export default function Hero() {
  // Detect touch-only / no-hover devices at hydration so we can swap
  // interaction model: mobile gets touch ink + an explicit "continue" button
  // (since the canvas captures vertical drag), desktop gets cursor ink + normal scroll.
  const [isTouch, setIsTouch] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsTouch(window.matchMedia("(hover: none)").matches);
  }, []);

  const continuePastHero = () => {
    const target = document.getElementById("after-hero");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: "smooth" });
    }
  };

  return (
    <section className="relative h-svh bg-ink overflow-hidden">
      <InkCanvas
        className="absolute inset-0 h-full w-full"
        paperColor={[0.039, 0.039, 0.047]}
        inkColor={[0.91, 0.878, 0.816]}
        densityDissipation={0.988}
        velocityDissipation={0.982}
        splatRadius={0.004}
        grain={0.005}
        // Mobile: capture touch (drawing experience preserved) — user taps the
        // continue button below to scroll past. Desktop: ignore touch since
        // mouse hover handles drawing and normal scroll is wanted.
        touchMode={isTouch ? "capture" : "none"}
      />
      <div className="pointer-events-none relative z-10 grid h-full place-items-center px-6">
        <div className="text-center">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70"
          >
            林 — Hudson Valley, NY
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.6, delay: 0.2, ease: "easeOut" }}
            className="font-display mt-6 text-5xl font-light tracking-tight text-paper-warm sm:text-7xl md:text-8xl"
          >
            Hudson Pen Works
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.6, delay: 1.0 }}
            className="mt-8 max-w-md text-balance font-display text-base leading-relaxed text-paper-soft sm:text-lg"
          >
            A fountain pen made by one person, by hand,
            <br className="hidden sm:inline" /> in a converted barn upstate.
          </motion.p>
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 1.8 }}
        className="absolute inset-x-0 bottom-8 z-20 flex flex-col items-center"
      >
        {isTouch ? (
          <button
            type="button"
            onClick={continuePastHero}
            className="group flex flex-col items-center gap-3 px-6 py-3 -mx-6 -my-3"
            aria-label="Continue past hero"
          >
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70 group-active:text-paper-warm">
              draw — then continue
            </span>
            <span className="block h-[1px] w-10 bg-paper-soft/40 transition group-active:w-14 group-active:bg-paper-warm" />
            <span className="font-mono text-[12px] text-paper-soft/60 group-active:text-paper-warm">
              ↓
            </span>
          </button>
        ) : (
          <div className="pointer-events-none flex flex-col items-center">
            <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/60">
              move the cursor
            </span>
            <span className="mt-3 block h-[1px] w-8 bg-paper-soft/40" />
          </div>
        )}
      </motion.div>
    </section>
  );
}
