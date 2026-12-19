"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { api } from "@/lib/axios";
import { useApiData } from "@/lib/hooks";
import type { Category } from "@/lib/types";

const CATEGORY_ACCENTS = [
  "bg-accent-soft text-accent-dark",
  "bg-lime-soft text-[#4b6108]",
  "bg-violet-soft text-violet",
  "bg-sky-soft text-sky",
  "bg-moss-soft text-moss",
  "bg-gold-soft text-[#8a6208]",
  "bg-rose-soft text-[#a62642]",
  "bg-ink/5 text-ink",
];

const CATEGORY_GLYPHS = ["◈", "✦", "Aa", "◎", "▣", "▤", "{ }", "♪"];

export default function CategoryStrip() {
  const { data: categories, loading } = useApiData<Category[]>(
    async () => (await api.get<{ data: Category[] }>("/categories")).data.data,
    []
  );

  const list = categories ?? [];

  return (
    <section className="container-x pb-16 pt-4 sm:pb-20">
      <SectionHeading
        eyebrow="Browse by discipline"
        title="Pick your lane. Or wander across all of them."
        description="Eight tight collections, each curated by humans who actually use this stuff."
        action={{ label: "View everything", href: "/explore" }}
      />

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="h-[112px] rounded-2xl border border-ink/10 bg-cream p-4">
                <div className="skeleton h-8 w-8" />
                <div className="skeleton mt-3 h-4 w-2/3" />
                <div className="skeleton mt-2 h-3 w-1/3" />
              </div>
            ))
          : list.map((category, index) => (
              <Reveal key={category.id} delay={Math.min(index, 6) * 0.04}>
                <Link
                  href={`/explore?category=${encodeURIComponent(category.name)}`}
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-ink/10 bg-cream p-4 transition-all duration-300 hover:-translate-y-1 hover:border-ink hover:shadow-lift sm:p-5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl font-display text-base font-extrabold ${
                        CATEGORY_ACCENTS[index % CATEGORY_ACCENTS.length]
                      }`}
                      aria-hidden="true"
                    >
                      {CATEGORY_GLYPHS[index % CATEGORY_GLYPHS.length]}
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-ink/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent" />
                  </div>
                  <div className="mt-5">
                    <h3 className="text-[15px] font-bold leading-snug tracking-tight text-ink">{category.name}</h3>
                    <p className="mt-1 font-mono text-[10.5px] uppercase tracking-wider text-muted">
                      {category.productCount ?? 0} {(category.productCount ?? 0) === 1 ? "asset" : "assets"}
                    </p>
                  </div>
                </Link>
              </Reveal>
            ))}
      </div>
    </section>
  );
}
