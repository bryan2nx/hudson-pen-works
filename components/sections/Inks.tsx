"use client";

import { useRef, useState } from "react";
import { motion } from "motion/react";
import InkCanvas from "@/components/fluid/InkCanvas";
import type { FluidSim, FluidSimOptions } from "@/lib/fluid/sim";

type Ink = {
  id: string;
  name: string;
  jp: string;
  blurb: string;
  swatch: string;
  // sim params
  paperColor: [number, number, number];
  inkColor: [number, number, number];
  densityDissipation: number;
  velocityDissipation: number;
  splatRadius: number;
  densityStrength: number;
};

const INKS: Ink[] = [
  {
    id: "sumi",
    name: "Sumi",
    jp: "墨",
    blurb: "Soot-based. Watery. Floods fast and dries matte.",
    swatch: "#08080c",
    paperColor: [0.91, 0.878, 0.816],
    inkColor: [0.031, 0.031, 0.047],
    densityDissipation: 0.992,
    velocityDissipation: 0.985,
    splatRadius: 0.0028,
    densityStrength: 0.55,
  },
  {
    id: "indigo",
    name: "Indigo",
    jp: "藍",
    blurb: "Dye-based. Thick. Holds an edge longer.",
    swatch: "#0e1a3a",
    paperColor: [0.91, 0.878, 0.816],
    inkColor: [0.055, 0.102, 0.227],
    densityDissipation: 0.996,
    velocityDissipation: 0.978,
    splatRadius: 0.0035,
    densityStrength: 0.7,
  },
  {
    id: "iron",
    name: "Iron-gall",
    jp: "鉄胆",
    blurb: "Spreads. Oxidizes. Warms toward rust over time.",
    swatch: "#1a1810",
    paperColor: [0.91, 0.878, 0.816],
    inkColor: [0.102, 0.094, 0.063],
    densityDissipation: 0.989,
    velocityDissipation: 0.992,
    splatRadius: 0.004,
    densityStrength: 0.5,
  },
];

export default function Inks() {
  const simRef = useRef<FluidSim | null>(null);
  const [active, setActive] = useState(INKS[0].id);

  const applyInk = (ink: Ink) => {
    setActive(ink.id);
    const sim = simRef.current;
    if (!sim) return;
    sim.clear();
    sim.setOptions({
      paperColor: ink.paperColor,
      inkColor: ink.inkColor,
      densityDissipation: ink.densityDissipation,
      velocityDissipation: ink.velocityDissipation,
      splatRadius: ink.splatRadius,
      densityStrength: ink.densityStrength,
    } satisfies Partial<FluidSimOptions>);
  };

  const initial = INKS[0];

  return (
    <section className="relative bg-ink px-6 py-32 md:py-48">
      <div className="mx-auto max-w-6xl">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1 }}
          className="text-center font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70"
        >
          Inks
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.1, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-center font-display text-3xl leading-tight text-paper-warm md:text-4xl"
        >
          Three inks, mixed by hand. Pick one to draw with.
        </motion.h2>

        <div className="mt-20 grid grid-cols-1 gap-12 md:grid-cols-12 md:gap-12">
          <div className="md:col-span-8">
            <div className="relative aspect-[16/10] w-full overflow-hidden border border-paper-soft/10 bg-paper-warm">
              <InkCanvas
                className="absolute inset-0 h-full w-full"
                respectReducedMotion={false}
                paperColor={initial.paperColor}
                inkColor={initial.inkColor}
                densityDissipation={initial.densityDissipation}
                velocityDissipation={initial.velocityDissipation}
                splatRadius={initial.splatRadius}
                densityStrength={initial.densityStrength}
                grain={0.01}
                onReady={(sim) => (simRef.current = sim)}
              />
              <span className="pointer-events-none absolute bottom-3 right-4 font-mono text-[10px] uppercase tracking-[0.3em] text-ink/40">
                drag to write
              </span>
            </div>
          </div>
          <ul className="md:col-span-4">
            {INKS.map((ink) => (
              <li key={ink.id}>
                <button
                  type="button"
                  onClick={() => applyInk(ink)}
                  className={`group flex w-full items-start gap-4 border-t border-paper-soft/15 py-5 text-left transition ${
                    active === ink.id ? "opacity-100" : "opacity-60 hover:opacity-90"
                  }`}
                >
                  <span
                    className="mt-1 inline-block h-3 w-3 shrink-0 rounded-full ring-1 ring-paper-soft/30"
                    style={{ background: ink.swatch }}
                    aria-hidden="true"
                  />
                  <div className="flex-1">
                    <div className="flex items-baseline justify-between">
                      <span className="font-display text-base text-paper-warm">
                        {ink.name}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/55">
                        {ink.jp}
                      </span>
                    </div>
                    <p className="mt-1 font-display text-sm leading-relaxed text-paper-soft/85">
                      {ink.blurb}
                    </p>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
