"use client";

import Link from "next/link";
import { motion } from "motion/react";

const ease = [0.16, 1, 0.3, 1] as const;

export default function RevealPage() {
  return (
    <main className="relative flex min-h-svh flex-col items-center justify-center bg-ink px-6 text-center text-paper-warm">
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.2, ease }}
        className="mb-12 font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/70"
      >
        Hudson Pen Works · 林
      </motion.p>

      <motion.h1
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease, delay: 0.35 }}
        className="font-display max-w-[18ch] text-4xl font-medium leading-[1.05] tracking-[-0.02em] md:text-6xl lg:text-7xl"
      >
        Hudson Pen Works isn&rsquo;t real.
      </motion.h1>

      <motion.h2
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.2, ease, delay: 1.2 }}
        className="font-display mt-6 max-w-[22ch] text-4xl font-medium leading-[1.05] tracking-[-0.02em] text-paper-warm/70 md:text-6xl lg:text-7xl"
      >
        But the team that built this is.
      </motion.h2>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2.4 }}
        className="mt-16"
      >
        <a
          href="https://2nx.co"
          className="group inline-flex items-center gap-4 border border-paper-soft/30 px-8 py-5 transition-colors hover:border-paper-warm"
        >
          <span className="font-mono text-xs tracking-[0.25em]">
            SEE MORE WORK AT 2NX.CO
          </span>
          <span className="transition-transform group-hover:translate-x-1">↗</span>
        </a>
      </motion.div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 2.8 }}
        className="mt-16 max-w-md font-mono text-[10px] leading-relaxed tracking-[0.15em] text-paper-soft/40"
      >
        HUDSON PEN WORKS IS A FICTIONAL BRAND CREATED AS A DESIGN EXERCISE BY 2NX
        PARTNERS LLC. ASSETS WERE GENERATED WITH HIGGSFIELD AI; THE FOUNTAIN-PEN
        TRADITIONS REFERENCED ARE REAL.
      </motion.p>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1, delay: 3.2 }}
        className="mt-12"
      >
        <Link
          href="/"
          className="font-mono text-[10px] uppercase tracking-[0.3em] text-paper-soft/50 hover:text-paper-warm"
        >
          ← Back to the page
        </Link>
      </motion.div>
    </main>
  );
}
