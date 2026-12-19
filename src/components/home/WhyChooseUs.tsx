"use client";

import { motion } from "framer-motion";
import { BadgeCheck, CreditCard, FileCheck2, ShieldCheck, Sparkles, Star } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";

const CHECKLIST = [
  "Human review on every submission",
  "Clear file types, sizes & what's included",
  "Rejection reasons — never silent takedowns",
];

export default function WhyChooseUs() {
  return (
    <section className="container-x py-16 sm:py-20">
      <SectionHeading
        eyebrow="Why PixelMart"
        title="A marketplace built like a studio, not a flea market."
        description="No endless scroll of recycled packs. No mystery files. Just carefully reviewed work, fair creator economics and a checkout you can trust."
        align="center"
      />

      <div className="mt-10 grid gap-4 md:grid-cols-6 lg:gap-5">
        {/* Big curation card */}
        <Reveal className="md:col-span-4 lg:col-span-3" delay={0}>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-ink bg-cream p-7 shadow-brutal sm:p-8"
          >
            <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/15 blur-2xl" aria-hidden="true" />
            <div className="relative">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-accent text-white">
                <BadgeCheck className="h-5 w-5" />
              </span>
              <h3 className="mt-5 text-2xl font-extrabold leading-tight sm:text-[1.75rem]">
                Curated, not cluttered.
              </h3>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                Every product passes through an admin review before it goes live. We check the craft, the files and the
                listing itself so you can buy with confidence.
              </p>
            </div>
            <ul className="relative mt-6 space-y-2.5">
              {CHECKLIST.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm font-medium text-ink">
                  <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-ink">
                    <Sparkles className="h-3 w-3" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </motion.div>
        </Reveal>

        {/* 90% payout */}
        <Reveal className="md:col-span-2 lg:col-span-3" delay={0.08}>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-ink bg-lime p-7 text-ink sm:p-8"
          >
            <div>
              <p className="eyebrow text-ink/60">Creator economics</p>
              <p className="mt-4 font-display text-[4.5rem] font-extrabold leading-[0.85] tracking-[-0.06em] sm:text-[5.5rem]">
                90<span className="text-[0.55em] align-top">%</span>
              </p>
              <h3 className="mt-3 text-xl font-extrabold leading-tight sm:text-2xl">
                of every sale goes straight to the creator.
              </h3>
              <p className="mt-2.5 max-w-sm text-sm leading-relaxed text-ink/70">
                We keep a flat 10% to run the foundry — hosting, payments, review and support. No hidden tiers, no
                pay-to-rank.
              </p>
            </div>
            <div className="mt-7">
              <div className="flex h-3 w-full overflow-hidden rounded-full border border-ink/20 bg-cream/50">
                <span className="block h-full bg-ink" style={{ width: "90%" }} />
                <span className="block h-full bg-accent" style={{ width: "10%" }} />
              </div>
              <div className="mt-2 flex justify-between font-mono text-[10px] font-semibold uppercase tracking-wider">
                <span>Creator 90%</span>
                <span className="text-ink/60">Platform 10%</span>
              </div>
            </div>
          </motion.div>
        </Reveal>

        {/* Secure checkout */}
        <Reveal className="md:col-span-2" delay={0.05}>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="flex h-full flex-col rounded-3xl border border-ink/10 bg-cream p-6 sm:p-7"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-soft text-sky">
              <CreditCard className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-lg font-extrabold leading-tight">Stripe-secured checkout</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Card details never touch PixelMart. Totals and coupons are recalculated server-side before you pay.
            </p>
            <div className="mt-auto flex flex-wrap gap-1.5 pt-5">
              {["Visa", "Mastercard", "Amex", "Apple Pay", "Google Pay"].map((method) => (
                <span key={method} className="rounded-md border border-ink/10 bg-white px-2 py-1 font-mono text-[10px] font-semibold text-ink/70">
                  {method}
                </span>
              ))}
            </div>
          </motion.div>
        </Reveal>

        {/* Verified reviews */}
        <Reveal className="md:col-span-2" delay={0.1}>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-ink p-6 text-paper sm:p-7"
          >
            <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full bg-lime/20 blur-2xl" aria-hidden="true" />
            <span className="relative inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-paper/10 text-gold">
              <Star className="h-5 w-5 fill-gold" />
            </span>
            <h3 className="relative mt-5 text-lg font-extrabold leading-tight">Reviews from real buyers only</h3>
            <p className="relative mt-2 text-sm leading-relaxed text-paper/65">
              You can only review an asset after a paid order. No drive-by ratings, no fake five-star noise.
            </p>
            <div className="relative mt-auto flex items-center gap-2 pt-5 font-mono text-[10.5px] uppercase tracking-wider text-lime">
              <ShieldCheck className="h-4 w-4" />
              Verified purchase required
            </div>
          </motion.div>
        </Reveal>

        {/* Licensed downloads */}
        <Reveal className="md:col-span-2" delay={0.15}>
          <motion.div
            whileHover={{ y: -4 }}
            transition={{ duration: 0.25 }}
            className="flex h-full flex-col rounded-3xl border border-ink/10 bg-cream p-6 sm:p-7"
          >
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-soft text-violet">
              <FileCheck2 className="h-5 w-5" />
            </span>
            <h3 className="mt-5 text-lg font-extrabold leading-tight">Licensed, tracked downloads</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Every paid order unlocks a personal license receipt tied to your account — re-download any time from your
              dashboard.
            </p>
            <p className="mt-auto pt-5 font-mono text-[10.5px] uppercase tracking-wider text-muted">
              Commercial use · non-transferable
            </p>
          </motion.div>
        </Reveal>
      </div>
    </section>
  );
}
