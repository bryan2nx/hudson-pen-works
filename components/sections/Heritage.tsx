"use client";

import Image from "next/image";
import { motion } from "motion/react";

export default function Heritage() {
  return (
    <section className="relative bg-ink-soft px-6 py-32 md:py-48">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 md:grid-cols-12 md:gap-16">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="md:col-span-5"
        >
          <div className="aspect-[4/5] overflow-hidden bg-ink">
            <Image
              src="/images/portrait/maker.png"
              alt="The maker, in profile, in his Hudson Valley workshop."
              width={1280}
              height={1600}
              quality={85}
              className="h-full w-full object-cover"
              priority
            />
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15%" }}
          transition={{ duration: 1, delay: 0.15, ease: "easeOut" }}
          className="md:col-span-7 md:pt-12"
        >
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70">
            Origin
          </p>
          <h2 className="mt-6 font-display text-3xl leading-tight text-paper-warm md:text-4xl">
            One pen at a time, finished by the hand that turned it.
          </h2>
          <div className="mt-8 max-w-xl space-y-5 font-display text-base leading-relaxed text-paper-soft">
            <p>
              I apprenticed in Wajima for three years — long enough to learn the
              ten coats of urushi a body needs and the humidity it cures in. Then
              another year in Hiroshima, grinding 14k nibs at Sasagawa-sensei&apos;s
              bench until I could feel a stub line by ear.
            </p>
            <p>
              I came home in 2017 and set up the workshop in my grandfather&apos;s
              dairy barn. The lathe is small. The waiting list is short. I make
              one pen at a time.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
