"use client";

import Image from "next/image";
import { motion } from "motion/react";

const SHOTS: { src: string; alt: string; caption: string; aspect: string }[] = [
  {
    src: "/images/workshop/establishing.png",
    alt: "The workshop interior at late afternoon.",
    caption: "A converted dairy barn on family land. Late afternoon light through steel-frame windows.",
    aspect: "16/9",
  },
  {
    src: "/images/workshop/ebonite.png",
    alt: "Hands inspecting a freshly turned ebonite pen body.",
    caption: "Ebonite is turned on the lathe — slim, tapered, around 12mm in diameter, 135mm long.",
    aspect: "16/9",
  },
  {
    src: "/images/workshop/coating.png",
    alt: "Brushing a layer of urushi onto an ebonite body.",
    caption: "Five coats of urushi over ninety days. The barrel cures hanging in the cabinet behind me.",
    aspect: "16/9",
  },
  {
    src: "/images/workshop/nib-loupe.png",
    alt: "Polishing a 14k nib under a watchmaker's loupe.",
    caption: "Each 14k nib is hand-polished and ground in F, M, B, or stub. Tined to your hand.",
    aspect: "16/9",
  },
];

export default function Workshop() {
  return (
    <section className="relative bg-ink px-6 py-32 md:py-48">
      <div className="mx-auto max-w-5xl">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1 }}
          className="text-center font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70"
        >
          Workshop
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-10%" }}
          transition={{ duration: 1.1, delay: 0.1 }}
          className="mx-auto mt-6 max-w-2xl text-balance text-center font-display text-3xl leading-tight text-paper-warm md:text-4xl"
        >
          Made by hand, in four steps, over ninety days.
        </motion.h2>
        <div className="mt-24 space-y-32 md:mt-32 md:space-y-40">
          {SHOTS.map((shot, i) => (
            <motion.figure
              key={shot.src}
              initial={{ opacity: 0, y: 32 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-15%" }}
              transition={{ duration: 1, ease: "easeOut" }}
              className={
                i % 2 === 0
                  ? "md:ml-0 md:mr-auto md:max-w-3xl"
                  : "md:ml-auto md:mr-0 md:max-w-3xl"
              }
            >
              <div
                className="relative w-full overflow-hidden bg-ink-soft"
                style={{ aspectRatio: shot.aspect }}
              >
                <Image
                  src={shot.src}
                  alt={shot.alt}
                  fill
                  sizes="(min-width: 768px) 720px, 100vw"
                  quality={85}
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-5 max-w-md font-display text-sm leading-relaxed text-paper-soft md:text-base">
                <span className="mr-3 font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {shot.caption}
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
