"use client";

import Image from "next/image";
import { motion } from "motion/react";

const SPECS: { label: string; value: string; note: string }[] = [
  {
    label: "Body",
    value: "Ebonite",
    note: "Turned, polished, finished in five urushi coats over ninety days.",
  },
  {
    label: "Nib",
    value: "14k gold",
    note: "Hand-polished. Ground F, M, B, or stub. 0.6mm tine standard.",
  },
  {
    label: "Cap",
    value: "Threaded ebonite",
    note: "Single-turn unscrew. Posts deep but does not balance long.",
  },
  {
    label: "Feed",
    value: "Ebonite",
    note: "Heat-set to the section. Tuned with the nib as a pair.",
  },
];

export default function Materials() {
  return (
    <section className="relative bg-ink-soft px-6 py-32 md:py-48">
      <div className="mx-auto max-w-6xl">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1 }}
          className="text-center font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70"
        >
          The Beacon — Materials
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.1, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-center font-display text-3xl leading-tight text-paper-warm md:text-4xl"
        >
          Real materials. Real numbers.
        </motion.h2>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.4, delay: 0.2 }}
          className="mt-20 grid grid-cols-1 gap-16 md:grid-cols-12 md:gap-12"
        >
          <div className="md:col-span-7">
            <div className="relative aspect-[3/2] w-full overflow-hidden bg-ink">
              <Image
                src="/images/hero/pen-still.png"
                alt="The Beacon — fountain pen with deep urushi-vermillion body and 14k gold nib."
                fill
                sizes="(min-width: 768px) 720px, 100vw"
                quality={90}
                className="object-cover"
              />
            </div>
          </div>
          <ul className="md:col-span-5 md:pt-4">
            {SPECS.map((spec, i) => (
              <motion.li
                key={spec.label}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-15%" }}
                transition={{ duration: 0.8, delay: 0.05 * i }}
                className="border-t border-paper-soft/15 py-6"
              >
                <div className="flex items-baseline justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/60">
                    {spec.label}
                  </span>
                  <span className="font-display text-sm text-paper-warm">
                    {spec.value}
                  </span>
                </div>
                <p className="mt-2 font-display text-sm leading-relaxed text-paper-soft/85">
                  {spec.note}
                </p>
              </motion.li>
            ))}
          </ul>
        </motion.div>
      </div>
    </section>
  );
}
