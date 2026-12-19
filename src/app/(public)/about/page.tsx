import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Compass,
  HeartHandshake,
  Palette,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";

export const metadata: Metadata = {
  title: "About",
  description:
    "PixelMart is a curated digital asset foundry connecting independent creators with designers, developers and founders worldwide.",
};

const STATS = [
  { value: "12k+", label: "Assets curated" },
  { value: "4.8/5", label: "Average asset rating" },
  { value: "90%", label: "Revenue paid to creators" },
  { value: "40+", label: "Countries shopping" },
];

const VALUES = [
  {
    icon: Palette,
    title: "Craft over clutter",
    text: "Every asset is reviewed by a human before it reaches the marketplace. If it wouldn't ship in our own work, it doesn't ship here.",
    tone: "bg-accent-soft text-accent-dark",
  },
  {
    icon: HeartHandshake,
    title: "Creators first",
    text: "Creators keep 90% of every sale. No hidden tiers, no pay-to-rank placement — just a flat, transparent platform fee.",
    tone: "bg-moss-soft text-moss",
  },
  {
    icon: ShieldCheck,
    title: "Trust by default",
    text: "Verified purchase reviews, secure Stripe checkout and server-side download checks protect buyers and sellers alike.",
    tone: "bg-violet-soft text-violet",
  },
  {
    icon: Sparkles,
    title: "Discovery that feels human",
    text: "Our AI Finder reads natural-language briefs and matches them against the live catalog — with smart fallbacks when AI isn't available.",
    tone: "bg-gold-soft text-[#8a6208]",
  },
];

const TIMELINE = [
  {
    year: "2023",
    title: "A frustrating hunt",
    text: "Our founders — two designers and a developer — spent weeks stitching together UI kits, icons and fonts from a dozen scattered sites. PixelMart started as a shared spreadsheet of assets that actually shipped.",
  },
  {
    year: "2024",
    title: "The foundry opens",
    text: "We invited our first cohort of independent creators and built the review workflow that still gates every listing today: quality, licensing clarity and originality.",
  },
  {
    year: "2025",
    title: "Built for trust",
    text: "Stripe-powered checkout, verified purchase reviews and creator analytics launched — giving makers the same insight into their store as a full storefront.",
  },
  {
    year: "Today",
    title: "A studio, not a flea market",
    text: "Thousands of creators and teams use PixelMart to ship faster. We keep the catalog intentionally tight, the licensing crystal clear and the payout split fair.",
  },
];

export default function AboutPage() {
  return (
    <div className="bg-paper">
      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full bg-accent/35 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -left-20 bottom-0 h-80 w-80 rounded-full bg-lime/15 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative py-20 sm:py-28">
          <div className="max-w-3xl">
            <p className="eyebrow flex items-center gap-2 text-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              About PixelMart
            </p>
            <h1 className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.02] text-cream sm:text-6xl">
              We&apos;re a digital foundry for <span className="text-lime">makers who ship.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-paper/70">
              PixelMart is a curated marketplace for UI kits, icons, fonts, illustrations, templates, code and audio —
              built so independent creators can earn a real living and teams can find production-ready assets in
              minutes, not weekends.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/explore" className="btn-accent btn-lg">
                <Compass className="h-4 w-4" />
                Explore the catalog
              </Link>
              <Link
                href="/become-a-seller"
                className="btn-lg inline-flex items-center justify-center gap-2 rounded-full border border-paper/25 px-7 py-3.5 text-[15px] font-semibold text-cream transition hover:border-lime hover:bg-lime hover:text-ink"
              >
                Sell your work
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-ink/10 bg-cream">
        <div className="container-x grid grid-cols-2 gap-6 py-10 sm:grid-cols-4 sm:py-12">
          {STATS.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.06} className="text-center sm:text-left">
              <p className="font-display text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">{stat.value}</p>
              <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Story / mission */}
      <section className="container-x py-16 sm:py-24">
        <div className="grid gap-12 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">
          <Reveal>
            <p className="eyebrow flex items-center gap-2 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Why we exist
            </p>
            <h2 className="mt-3 text-balance font-display text-3xl font-bold leading-[1.08] text-ink sm:text-4xl">
              Great digital work deserves a better shelf — and a fairer split.
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted">
              <p>
                Most marketplaces optimize for volume: endless near-duplicate listings, opaque search ranking and
                fees that quietly eat into a creator&apos;s margin. Buyers end up sifting through noise; creators end
                up competing on price instead of craft.
              </p>
              <p>
                PixelMart takes the opposite approach. We curate tightly, review every asset before it goes live, and
                charge a flat 10% platform fee — so creators keep 90 cents of every dollar. In return, buyers get
                assets they can trust in production, with clear file types, licensing and verified reviews.
              </p>
              <p>
                We&apos;re a small, remote team of designers and engineers who have shipped our own products. Every
                feature we build starts with a simple question: does this help someone ship something great today?
              </p>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-2">
              <div className="rounded-2xl border border-ink/10 bg-cream p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-ink">
                  <Users className="h-4 w-4 text-accent" />
                  Built with creators
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                  Our review standards and payout model were shaped with our first 50 sellers.
                </p>
              </div>
              <div className="rounded-2xl border border-ink/10 bg-cream p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-ink">
                  <TrendingUp className="h-4 w-4 text-accent" />
                  Transparent by design
                </p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
                  Sellers see gross sales, fees, net earnings and payouts in real time — no black boxes.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="space-y-4">
            {TIMELINE.map((item, index) => (
              <Reveal key={item.year} delay={index * 0.07}>
                <div className="group flex gap-5 rounded-3xl border border-ink/10 bg-cream p-5 transition hover:border-ink/25 hover:shadow-lift sm:p-6">
                  <div className="flex flex-col items-center">
                    <span className="inline-flex h-11 min-w-11 items-center justify-center rounded-full bg-ink px-3 font-mono text-[11px] font-semibold text-lime">
                      {item.year}
                    </span>
                    {index < TIMELINE.length - 1 && <span className="mt-2 w-px flex-1 bg-ink/10" />}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink">{item.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{item.text}</p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="border-y border-ink/10 bg-cream py-16 sm:py-24">
        <div className="container-x">
          <SectionHeading
            eyebrow="What we stand for"
            title="Four principles behind every listing"
            description="They shape which assets we accept, how creators get paid and how we build the product."
            align="center"
          />
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map((value, index) => (
              <Reveal key={value.title} delay={index * 0.06} className="h-full">
                <div className="flex h-full flex-col rounded-3xl border border-ink/10 bg-paper p-6 transition hover:-translate-y-1 hover:shadow-lift">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl ${value.tone}`}>
                    <value.icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-5 font-display text-lg font-bold text-ink">{value.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{value.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="container-x py-16 sm:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-12 text-paper sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent/40 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="eyebrow flex items-center gap-2 text-lime">
                  <BadgeCheck className="h-4 w-4" />
                  Join the foundry
                </p>
                <h2 className="mt-3 text-balance font-display text-3xl font-bold leading-[1.08] text-cream sm:text-4xl">
                  Sell your assets to a catalog people actually trust.
                </h2>
                <p className="mt-4 text-[15px] leading-relaxed text-paper/65">
                  Apply in a few minutes. Once approved, you get a full seller dashboard with analytics, product
                  management and a 90% revenue share on every sale.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/become-a-seller" className="btn-accent btn-lg">
                  Become a seller
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/contact" className="btn-light btn-lg">
                  Talk to the team
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
