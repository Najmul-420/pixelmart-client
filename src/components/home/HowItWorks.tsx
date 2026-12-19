"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, BadgeCheck, CreditCard, Download, FileUp, Search, Wallet } from "lucide-react";
import { useState } from "react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { cn, openAiFinder } from "@/lib/utils";

const TRACKS = {
  buyers: {
    label: "For buyers",
    steps: [
      {
        icon: Search,
        title: "Discover",
        text: "Browse by discipline, filter by price, file type and rating — or describe your brief in plain language and let the AI Asset Finder shortlist it for you.",
        accent: "bg-accent-soft text-accent-dark",
      },
      {
        icon: CreditCard,
        title: "Checkout securely",
        text: "Add assets to your cart, apply a coupon and pay through Stripe Checkout. Prices and discounts are always verified on the server.",
        accent: "bg-sky-soft text-sky",
      },
      {
        icon: Download,
        title: "Download & build",
        text: "The moment payment clears, your assets unlock in your dashboard with a personal license receipt. Re-download whenever you need.",
        accent: "bg-lime-soft text-[#4b6108]",
      },
    ],
    cta: { label: "Start exploring", href: "/explore" },
  },
  creators: {
    label: "For creators",
    steps: [
      {
        icon: FileUp,
        title: "Apply to sell",
        text: "Tell us what you make and share a portfolio. An admin reviews every application by hand — no bots, no auto-approval.",
        accent: "bg-violet-soft text-violet",
      },
      {
        icon: BadgeCheck,
        title: "Publish your work",
        text: "Upload thumbnails, gallery shots, tags and exactly what's included. Our review team checks quality before your listing goes live.",
        accent: "bg-gold-soft text-[#8a6208]",
      },
      {
        icon: Wallet,
        title: "Earn 90% on every sale",
        text: "Track sales, net earnings and reviews in a live dashboard. You keep 90% of every order — the platform fee is a flat 10%.",
        accent: "bg-moss-soft text-moss",
      },
    ],
    cta: { label: "Become a seller", href: "/become-a-seller" },
  },
} as const;

type TrackKey = keyof typeof TRACKS;

export default function HowItWorks() {
  const [track, setTrack] = useState<TrackKey>("buyers");
  const active = TRACKS[track];

  return (
    <section className="container-x py-16 sm:py-20">
      <div className="rounded-[2rem] border border-ink/10 bg-cream px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <SectionHeading
            eyebrow="How it works"
            title="From “ooh” to shipped in three steps."
            description="One foundry, two sides of the counter. Pick your path and see how simple it is."
          />
          <div className="inline-flex shrink-0 self-start rounded-full border border-ink/10 bg-paper p-1 md:self-auto" role="tablist" aria-label="Choose your path">
            {(Object.keys(TRACKS) as TrackKey[]).map((key) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={track === key}
                onClick={() => setTrack(key)}
                className={cn(
                  "relative rounded-full px-4 py-2 text-[13px] font-semibold transition-colors sm:px-5",
                  track === key ? "text-paper" : "text-ink/65 hover:text-ink"
                )}
              >
                {track === key && (
                  <motion.span
                    layoutId="how-tab"
                    className="absolute inset-0 rounded-full bg-ink"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <span className="relative z-10">{TRACKS[key].label}</span>
              </button>
            ))}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={track}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="mt-10"
          >
            <ol className="relative grid gap-6 md:grid-cols-3 md:gap-5">
              {active.steps.map((step, index) => {
                const Icon = step.icon;
                return (
                  <Reveal key={step.title} delay={index * 0.07} as="li" className="h-full">
                    <div className="relative flex h-full flex-col rounded-2xl border border-ink/10 bg-white p-6">
                      <div className="flex items-center justify-between">
                        <span className={cn("inline-flex h-11 w-11 items-center justify-center rounded-2xl", step.accent)}>
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-display text-4xl font-extrabold leading-none tracking-tight text-ink/10">
                          0{index + 1}
                        </span>
                      </div>
                      <h3 className="mt-5 text-xl font-extrabold leading-tight">{step.title}</h3>
                      <p className="mt-2.5 text-sm leading-relaxed text-muted">{step.text}</p>
                    </div>
                  </Reveal>
                );
              })}
            </ol>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href={active.cta.href} className="btn-primary">
                {active.cta.label}
                <ArrowRight className="h-4 w-4" />
              </Link>
              {track === "buyers" ? (
                <button type="button" onClick={openAiFinder} className="btn-ghost text-sm text-ink/70">
                  Not sure what you need? Try the AI Asset Finder →
                </button>
              ) : (
                <span className="text-sm text-muted">Free to apply · Reviewed within 1–2 business days.</span>
              )}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
