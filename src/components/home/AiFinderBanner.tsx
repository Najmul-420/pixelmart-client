"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import { openAiFinder } from "@/lib/utils";

const MOCK_RESULTS = [
  { label: "Fintech dashboard kit", match: 96, tone: "bg-lime text-ink" },
  { label: "Mono icon system", match: 91, tone: "bg-cream text-ink" },
  { label: "Grotesk display font", match: 88, tone: "bg-cream text-ink" },
];

export default function AiFinderBanner() {
  return (
    <section id="ai-finder" className="container-x scroll-mt-24 py-4 sm:py-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-accent px-5 py-12 text-white sm:rounded-[2.5rem] sm:px-10 sm:py-14 lg:px-14">
        <div className="pointer-events-none absolute inset-0 opacity-[0.14]" aria-hidden="true">
          <svg width="100%" height="100%">
            <defs>
              <pattern id="ai-grid" width="36" height="36" patternUnits="userSpaceOnUse">
                <path d="M 36 0 L 0 0 0 36" fill="none" stroke="white" strokeWidth="1" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#ai-grid)" />
          </svg>
        </div>
        <div className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-lime/30 blur-3xl" aria-hidden="true" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <Reveal>
              <p className="eyebrow flex items-center gap-2 text-white/80">
                <Sparkles className="h-3.5 w-3.5" />
                Gemini-powered discovery
              </p>
              <h2 className="mt-4 max-w-xl text-balance text-3xl font-extrabold leading-[1.02] sm:text-4xl lg:text-[3rem]">
                Can&apos;t name it?
                <br />
                Describe it instead.
              </h2>
              <p className="mt-4 max-w-lg text-[15px] leading-relaxed text-white/85">
                Tell our AI Asset Finder what you&apos;re building, your vibe and your budget. It reads the live catalog
                and hands back a shortlist with the reason each asset made the cut.
              </p>
              <button type="button" onClick={openAiFinder} className="btn-light btn-lg mt-7">
                Open the AI Asset Finder
                <ArrowRight className="h-4 w-4" />
              </button>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="relative mx-auto w-full max-w-md">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="rounded-3xl border border-white/25 bg-ink/90 p-5 shadow-2xl backdrop-blur"
              >
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                  <span className="h-2.5 w-2.5 rounded-full bg-gold" />
                  <span className="h-2.5 w-2.5 rounded-full bg-lime" />
                  <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.18em] text-paper/45">PixelMart AI · Finder</span>
                </div>
                <div className="mt-4 rounded-2xl border border-paper/10 bg-paper/8 px-4 py-3 text-[13px] leading-relaxed text-paper/85">
                  “I need a dark dashboard UI kit and some chunky type for a fintech landing page — under $80.”
                  <span className="ml-0.5 inline-block h-3.5 w-[2px] translate-y-0.5 animate-pulse-soft bg-lime" />
                </div>
                <div className="mt-4 space-y-2">
                  {MOCK_RESULTS.map((result, index) => (
                    <motion.div
                      key={result.label}
                      initial={{ opacity: 0, x: 14 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.25 + index * 0.14, duration: 0.4 }}
                      className="flex items-center justify-between gap-3 rounded-xl border border-paper/10 bg-paper/5 px-3.5 py-2.5"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <Sparkles className="h-3.5 w-3.5 shrink-0 text-lime" />
                        <span className="truncate text-[13px] font-semibold text-paper">{result.label}</span>
                      </span>
                      <span className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${result.tone}`}>
                        {result.match}% match
                      </span>
                    </motion.div>
                  ))}
                </div>
                <p className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-paper/40">
                  If Gemini is offline, smart keyword matching takes over.
                </p>
              </motion.div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
