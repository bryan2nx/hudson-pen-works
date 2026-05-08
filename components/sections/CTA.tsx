"use client";

import Link from "next/link";
import { motion } from "motion/react";

export default function CTA() {
  return (
    <section className="relative bg-ink px-6 py-32 md:py-48">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-10%" }}
        transition={{ duration: 1 }}
        className="mx-auto max-w-xl text-center"
      >
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70">
          Reserve
        </p>
        <h2 className="mt-6 font-display text-3xl leading-tight text-paper-warm md:text-4xl">
          The Beacon — by request.
        </h2>
        <p className="mx-auto mt-6 max-w-md font-display text-base leading-relaxed text-paper-soft">
          Twelve pens a year, made to order. Delivery is roughly four months
          from the day we agree on a finish.
        </p>
        <Link
          href="/reveal"
          className="mt-14 inline-block border border-paper-warm/80 px-8 py-4 font-mono text-[11px] uppercase tracking-[0.3em] text-paper-warm transition hover:bg-paper-warm hover:text-ink"
        >
          Add me to the list
        </Link>
        <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.25em] text-paper-soft/45">
          We&apos;ll write back.
        </p>
      </motion.div>
    </section>
  );
}
