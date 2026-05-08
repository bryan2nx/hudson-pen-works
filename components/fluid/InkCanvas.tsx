"use client";

import { useEffect, useRef, useState } from "react";
import { FluidSim, type FluidSimOptions } from "@/lib/fluid/sim";

type Props = FluidSimOptions & {
  className?: string;
  /** Reduced-motion / unsupported-WebGL fallback poster URL. */
  fallbackSrc?: string;
  /** Lower simResolution on devices with hardwareConcurrency <= 4. */
  mobileSimResolution?: number;
  /** Cap the per-frame dt so a slow tab doesn't cause velocity blowups. */
  maxDt?: number;
  /** Honor prefers-reduced-motion (default true). Set false in demos. */
  respectReducedMotion?: boolean;
  /** Show a small overlay with init status + pointer event count (debug). */
  debug?: boolean;
  /** Called once after the sim is initialized and ready. Use to call setColors / setOptions / clear / splatStatic from a parent. */
  onReady?: (sim: FluidSim) => void;
  /** Touch behavior. 'capture' = touch-action: none (full ink interaction, blocks scroll). 'pan-y' = horizontal touch draws, vertical scroll passes through. 'none' = touch ignored entirely (mouse-only). Default 'capture'. */
  touchMode?: "capture" | "pan-y" | "none";
};

export default function InkCanvas({
  className,
  fallbackSrc,
  mobileSimResolution = 128,
  maxDt = 1 / 30,
  respectReducedMotion = true,
  debug = false,
  onReady,
  touchMode = "capture",
  ...simOptions
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [fallback, setFallback] = useState(false);
  const [status, setStatus] = useState<string>("init");
  const [eventCount, setEventCount] = useState(0);

  // touchMode flips after hydration on touch devices; the canvas useEffect
  // has empty deps and would otherwise capture the initial value forever.
  // Read via ref so the live value is always honored in event handlers.
  const touchModeRef = useRef(touchMode);
  useEffect(() => {
    touchModeRef.current = touchMode;
  }, [touchMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduce =
      respectReducedMotion &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setStatus("reduced-motion");
      setFallback(true);
      return;
    }
    if (!FluidSim.isSupported(canvas)) {
      setStatus("no-webgl2");
      setFallback(true);
      return;
    }

    const isMobile =
      typeof navigator !== "undefined" &&
      (navigator.hardwareConcurrency ?? 8) <= 4;

    let sim: FluidSim;
    try {
      // Build options without ever assigning `undefined` (spread of an
      // undefined value still overwrites the default in the FluidSim ctor).
      const resolvedOptions: FluidSimOptions = { ...simOptions };
      if (isMobile) resolvedOptions.simResolution = mobileSimResolution;
      sim = new FluidSim(canvas, resolvedOptions);
      setStatus("init: waiting for layout");
    } catch (err) {
      console.warn("[InkCanvas] init failed, falling back", err);
      setStatus(`init-error: ${(err as Error).message}`);
      setFallback(true);
      return;
    }

    let firstReady = true;
    const onResizeReady = () => {
      sim.resize();
      if (firstReady && sim.isReady()) {
        firstReady = false;
        onReady?.(sim);
      }
      if (debug) {
        const d = sim.dimensions;
        setStatus(
          sim.isReady()
            ? `running ${d.canvasW}x${d.canvasH} sim ${d.simW}x${d.simH}`
            : `waiting for layout ${d.canvasW}x${d.canvasH}`,
        );
      }
    };

    let lastTime = performance.now();
    let raf = 0;
    let lastDensityCheck = 0;

    const loop = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, maxDt);
      lastTime = now;
      sim.step(dt);
      sim.render();
      if (debug && sim.isReady() && now - lastDensityCheck > 1000) {
        lastDensityCheck = now;
        const sampled = sim.sampleDensity(0.5, 0.5);
        const d = sim.dimensions;
        setStatus(
          `running ${d.canvasW}x${d.canvasH} sim ${d.simW}x${d.simH} · d@center=${sampled.toFixed(3)}`,
        );
      }
      raf = requestAnimationFrame(loop);
    };

    const onResize = () => onResizeReady();

    // Touch handling depends on touchMode (read via ref, since the value can
    // change after hydration when the parent detects mobile):
    //   capture: any pointer draws, touch-action: none (blocks scroll)
    //   pan-y: any pointer draws but browser keeps vertical scroll
    //   none: touch ignored entirely (mouse-only) — for full-bleed Hero
    const ignoreTouch = () => touchModeRef.current === "none";

    const isActive = (e: PointerEvent) =>
      e.pointerType === "mouse" ? true : e.buttons > 0 || e.pressure > 0;

    let moveCount = 0;
    const onPointerMove = (e: PointerEvent) => {
      if (ignoreTouch() && e.pointerType !== "mouse") return;
      sim.splatPointer(e.pointerId, e.clientX, e.clientY, isActive(e));
      if (debug) {
        moveCount++;
        if (moveCount % 10 === 0) setEventCount(moveCount);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (ignoreTouch() && e.pointerType !== "mouse") return;
      try { canvas.setPointerCapture(e.pointerId); } catch {}
      sim.splatPointer(e.pointerId, e.clientX, e.clientY, true);
    };
    const onPointerUp = (e: PointerEvent) => {
      sim.endPointer(e.pointerId);
    };
    const onPointerLeave = (e: PointerEvent) => {
      if (e.pointerType === "mouse") sim.endPointer(e.pointerId);
    };

    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("pointerleave", onPointerLeave);

    const ro = new ResizeObserver(() => onResizeReady());
    ro.observe(canvas);
    // Run once after first paint in case ResizeObserver fires too early
    // with the initial 0x0 box on some browsers.
    requestAnimationFrame(() => onResizeReady());
    window.addEventListener("resize", onResize);

    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      ro.disconnect();
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      sim.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (fallback && fallbackSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={fallbackSrc}
        alt=""
        className={className}
        aria-hidden="true"
      />
    );
  }

  return (
    <>
      <canvas
        ref={canvasRef}
        className={className}
        style={{
          touchAction:
            touchMode === "capture"
              ? "none"
              : touchMode === "pan-y"
                ? "pan-y"
                : "auto",
        }}
      />
      {debug && (
        <div className="pointer-events-none fixed top-3 left-3 z-50 rounded bg-black/70 px-2 py-1 font-mono text-[10px] text-white">
          status: {status} {fallback ? "(fallback)" : ""} · pointermove: {eventCount}
        </div>
      )}
    </>
  );
}
