"use client";

import { useEffect, useRef } from "react";
import { FluidSim } from "@/lib/fluid/sim";

type Props = {
  className?: string;
  /** Ink color RGB 0..1. Defaults to sumi. */
  inkColor?: [number, number, number];
  /** Paper-base color the canvas reveals. Defaults to paper-warm. */
  paperColor?: [number, number, number];
  /** Number of bloom splats fired on viewport entry. */
  bloomCount?: number;
};

/**
 * Auto-blooms an ink dispersion when scrolled into view. No pointer
 * interaction — punctuation between sections.
 */
export default function InkInterstitial({
  className,
  inkColor = [0.031, 0.031, 0.047],
  paperColor = [0.91, 0.878, 0.816],
  bloomCount = 6,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const simRef = useRef<FluidSim | null>(null);
  const bloomedRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (!FluidSim.isSupported(canvas)) return;

    let sim: FluidSim;
    try {
      sim = new FluidSim(canvas, {
        simResolution: 192,
        paperColor,
        inkColor,
        densityStrength: 1.2,
        velocityStrength: 4000,
        densityDissipation: 0.985,
        velocityDissipation: 0.978,
        splatRadius: 0.005,
        grain: 0.008,
      });
    } catch (err) {
      console.warn("[InkInterstitial] init failed", err);
      return;
    }
    simRef.current = sim;

    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 1 / 30);
      last = now;
      sim.step(dt);
      sim.render();
      raf = requestAnimationFrame(loop);
    };

    const ro = new ResizeObserver(() => sim.resize());
    ro.observe(canvas);

    const triggerBloom = () => {
      if (!sim.isReady() || bloomedRef.current) return;
      bloomedRef.current = true;
      // Sequence a few off-axis splats for organic bloom
      for (let i = 0; i < bloomCount; i++) {
        const t = i / bloomCount;
        const angle = t * Math.PI * 2 + Math.random() * 0.4;
        const radius = 0.12 + Math.random() * 0.08;
        const cx = 0.5 + Math.cos(angle) * radius;
        const cy = 0.5 + Math.sin(angle) * radius * 0.6;
        const vx = Math.cos(angle) * 30;
        const vy = Math.sin(angle) * 30;
        // Use the sim's pointer API by faking client coords from normalized
        const rect = canvas.getBoundingClientRect();
        sim.splatPointer(
          1000 + i,
          rect.left + cx * rect.width,
          rect.top + (1 - cy) * rect.height,
          true,
        );
        sim.splatPointer(
          1000 + i,
          rect.left + cx * rect.width + vx,
          rect.top + (1 - cy) * rect.height - vy,
          true,
        );
        sim.endPointer(1000 + i);
      }
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            // Defer slightly so resize lands first
            requestAnimationFrame(() => requestAnimationFrame(triggerBloom));
          }
        }
      },
      { threshold: 0.4 },
    );
    io.observe(canvas);

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      sim.dispose();
      simRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      // No pointer interaction — auto-blooms only. Let scroll pass through.
      style={{ touchAction: "auto", pointerEvents: "none" }}
      aria-hidden="true"
    />
  );
}
