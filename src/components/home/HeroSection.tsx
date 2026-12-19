"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, BadgeCheck, Download, Sparkles, Star } from "lucide-react";
import { api } from "@/lib/axios";
import { useApiData } from "@/lib/hooks";
import type { Product } from "@/lib/types";
import { formatCurrency, imageFallback, openAiFinder } from "@/lib/utils";

const MARQUEE_ITEMS = [
  "UI Kits",
  "Icons & Graphics",
  "Display Fonts",
  "3D Assets",
  "Pitch Decks",
  "Code Starters",
  "Mockups",
  "Audio Packs",
  "Illustrations",
  "Notion Templates",
];

const HERO_STATS = [
  { value: "90%", label: "of every sale goes to the creator" },
  { value: "8", label: "disciplines, one curated foundry" },
  { value: "Instant", label: "secure delivery after checkout" },
];

export default function HeroSection() {
  const { data: featured } = useApiData<Product[]>(
    async () => (await api.get<{ data: Product[] }>("/products/featured?limit=3")).data.data,
    []
  );
  const cards = (featured ?? []).slice(0, 3);

  return (
    <section className="relative overflow-hidden">
      <div className="bg-dots pointer-events-none absolute inset-x-0 top-0 h-[420px] opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent)]" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-32 top-4 h-[420px] w-[420px] rounded-full bg-accent/15 blur-3xl" aria-hidden="true" />
      <div className="pointer-events-none absolute -left-24 top-64 h-72 w-72 rounded-full bg-lime/25 blur-3xl" aria-hidden="true" />

      <div className="container-x relative pb-14 pt-10 sm:pt-14 lg:pb-20 lg:pt-20">
        <div className="grid items-center gap-14 lg:grid-cols-[1.04fr_0.96fr] lg:gap-10">
          {/* Copy */}
          <div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2.5 rounded-full border border-ink/12 bg-cream/90 px-3.5 py-1.5 shadow-sm backdrop-blur"
            >
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-accent opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
              </span>
              <span className="eyebrow text-ink/75">Creative Studio &amp; Digital Foundry</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1], delay: 0.06 }}
              className="mt-6 text-balance font-display text-[2.7rem] font-extrabold leading-[0.97] tracking-[-0.045em] text-ink sm:text-[3.7rem] lg:text-[4.35rem]"
            >
              Digital assets,
              <br />
              forged for{" "}
              <span className="relative inline-block">
                <span className="relative z-10 text-accent">bold</span>
                <svg
                  viewBox="0 0 220 18"
                  className="absolute -bottom-1.5 left-0 z-0 h-3.5 w-full text-accent/45 sm:-bottom-2 sm:h-4"
                  fill="none"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path d="M4 12C46 3 122 2 216 8" stroke="currentColor" strokeWidth="7" strokeLinecap="round" />
                </svg>
              </span>{" "}
              work.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.14 }}
              className="mt-6 max-w-xl text-[15.5px] leading-relaxed text-muted sm:text-base"
            >
              PixelMart is the marketplace for independent designers and developers to drop — and discover — UI kits,
              typefaces, icon sets, 3D, templates and code. Every asset is reviewed by humans, licensed for real work,
              and delivered the second you check out.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.22 }}
              className="mt-8 flex flex-wrap items-center gap-3"
            >
              <Link href="/explore" className="btn-primary btn-lg">
                Explore the foundry
                <ArrowRight className="h-4 w-4" />
              </Link>
              <button type="button" onClick={openAiFinder} className="btn-outline btn-lg bg-cream/60">
                <Sparkles className="h-4 w-4 text-accent" />
                Find with AI
              </button>
            </motion.div>

            <motion.dl
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
              className="mt-10 grid max-w-xl grid-cols-1 gap-5 border-t border-ink/10 pt-6 sm:grid-cols-3 sm:gap-6"
            >
              {HERO_STATS.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-[1.7rem]">{stat.value}</dt>
                  <dd className="mt-1 text-[12.5px] leading-snug text-muted">{stat.label}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* Collage */}
          <div className="relative mx-auto h-[430px] w-full max-w-[540px] sm:h-[490px] lg:h-[540px]">
            <motion.div
              initial={{ opacity: 0, scale: 0.92, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -5 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
              className="absolute left-[2%] top-[10%] z-10 w-[68%]"
            >
              <HeroCard product={cards[0]} label="01 / Featured drop" fallbackSeed="hero-a" tall />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 8 }}
              animate={{ opacity: 1, scale: 1, rotate: 5 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.28 }}
              className="absolute right-0 top-0 z-20 w-[46%] animate-float"
              style={{ animationDelay: "0.6s" }}
            >
              <HeroCard product={cards[1]} label="02 / Fresh type" fallbackSeed="hero-b" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9, rotate: 6 }}
              animate={{ opacity: 1, scale: 1, rotate: -3 }}
              transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.4 }}
              className="absolute bottom-[3%] right-[4%] z-30 w-[54%] animate-float"
              style={{ animationDelay: "1.6s" }}
            >
              <HeroCard product={cards[2]} label="03 / Studio pick" fallbackSeed="hero-c" />
            </motion.div>

            {/* Rotating sticker badge */}
            <motion.div
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.55, type: "spring", stiffness: 200, damping: 16 }}
              className="absolute bottom-[9%] left-[1%] z-40 inline-flex h-[92px] w-[92px] items-center justify-center rounded-full border border-ink bg-lime shadow-brutal sm:h-[108px] sm:w-[108px]"
            >
              <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full animate-spin-slow" aria-hidden="true">
                <defs>
                  <path id="hero-circle" d="M 50,50 m -36,0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0" />
                </defs>
                <text className="fill-ink font-mono text-[10.5px] font-semibold uppercase" style={{ letterSpacing: "2.1px" }}>
                  <textPath href="#hero-circle">CURATED • LICENSED • DELIVERED • </textPath>
                </text>
              </svg>
              <Sparkles className="h-6 w-6 text-ink" />
            </motion.div>

            {/* Floating chips */}
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.65 }}
              className="absolute left-[40%] top-[43%] z-30 hidden items-center gap-1.5 rounded-full border border-ink/10 bg-cream px-3 py-1.5 text-[11px] font-semibold shadow-lift sm:inline-flex"
            >
              <BadgeCheck className="h-3.5 w-3.5 text-moss" />
              Verified creators
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.75 }}
              className="absolute right-[6%] top-[46%] z-40 hidden items-center gap-1.5 rounded-full border border-ink/10 bg-cream px-3 py-1.5 text-[11px] font-semibold shadow-lift md:inline-flex"
            >
              <Download className="h-3.5 w-3.5 text-accent" />
              Instant download
            </motion.div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.8 }}
              className="absolute -right-1 bottom-[26%] z-40 hidden items-center gap-1 rounded-full border border-ink/10 bg-ink px-3 py-1.5 text-[11px] font-semibold text-paper shadow-lift md:inline-flex"
            >
              <Star className="h-3.5 w-3.5 fill-gold text-gold" />
              4.8 avg from real buyers
            </motion.div>
          </div>
        </div>

        {/* Discipline marquee */}
        <div className="relative mt-14 overflow-hidden rounded-2xl border border-ink/10 bg-ink py-4 text-paper sm:mt-16">
          <div className="flex w-max animate-marquee items-center gap-8 pr-8">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, index) => (
              <span key={`${item}-${index}`} className="flex items-center gap-8">
                <span className="font-display text-lg font-bold tracking-tight text-paper/90 sm:text-xl">{item}</span>
                <Sparkles className="h-4 w-4 shrink-0 text-accent" />
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HeroCard({
  product,
  label,
  fallbackSeed,
  tall = false,
}: {
  product?: Product;
  label: string;
  fallbackSeed: string;
  tall?: boolean;
}) {
  const inner = (
    <div className="overflow-hidden rounded-2xl border-[5px] border-cream bg-cream shadow-lift">
      <div className={tall ? "relative aspect-[16/11] overflow-hidden rounded-xl bg-ink/10" : "relative aspect-[16/10] overflow-hidden rounded-xl bg-ink/10"}>
        {product ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={product.thumbnail}
            alt={product.name}
            referrerPolicy="no-referrer"
            onError={(event) => {
              event.currentTarget.src = imageFallback(product.id, product.name);
            }}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="skeleton h-full w-full rounded-none" />
        )}
        <span className="absolute left-2.5 top-2.5 rounded-full bg-cream/95 px-2.5 py-1 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-ink">
          {label}
        </span>
      </div>
      <div className="flex items-center justify-between gap-2 px-2.5 py-2.5">
        <div className="min-w-0">
          <p className="truncate text-[12.5px] font-bold leading-tight text-ink">{product?.name ?? "Loading pick…"}</p>
          <p className="truncate font-mono text-[9.5px] uppercase tracking-wider text-muted">
            {product ? `${product.category} · ${product.fileType}` : "Curating"}
          </p>
        </div>
        <span className="shrink-0 font-display text-sm font-extrabold text-ink">
          {product ? formatCurrency(product.price) : "—"}
        </span>
      </div>
    </div>
  );

  if (!product) return inner;
  return (
    <Link href={`/products/${product.id}`} className="block transition-transform duration-300 hover:scale-[1.02]" aria-label={`View ${product.name}`}>
      {inner}
    </Link>
  );
}
