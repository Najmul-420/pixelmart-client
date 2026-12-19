"use client";

import { RefreshCw } from "lucide-react";
import ProductCard, { ProductCardSkeleton } from "@/components/shared/ProductCard";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { api } from "@/lib/axios";
import { useApiData } from "@/lib/hooks";
import type { Product } from "@/lib/types";

export default function TrendingProducts() {
  const { data, loading, error, reload } = useApiData<Product[]>(
    async () => (await api.get<{ data: Product[] }>("/products/trending?limit=8")).data.data,
    []
  );
  const products = data ?? [];

  return (
    <section className="container-x py-4 sm:py-6">
      <div className="relative overflow-hidden rounded-[2rem] bg-ink px-5 py-12 text-paper sm:rounded-[2.5rem] sm:px-8 sm:py-14 lg:px-12 lg:py-16">
        <div className="bg-dots-light pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/30 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-28 -left-16 h-72 w-72 rounded-full bg-lime/15 blur-3xl" aria-hidden="true" />

        <div className="relative">
          <SectionHeading
            tone="dark"
            eyebrow="Moving fast"
            title="Trending in the studio"
            description="What creators and teams are downloading and shipping with right now — ranked by real sales, not paid placement."
            action={{ label: "See the full chart", href: "/explore?sort=best_selling" }}
          />

          {error ? (
            <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-paper/15 bg-paper/5 px-5 py-5 sm:flex-row">
              <p className="text-sm text-paper/70">Couldn&apos;t load trending assets. {error}</p>
              <button type="button" onClick={reload} className="btn-light btn-sm">
                <RefreshCw className="h-3.5 w-3.5" />
                Try again
              </button>
            </div>
          ) : (
            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {loading
                ? Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="opacity-90">
                      <ProductCardSkeleton />
                    </div>
                  ))
                : products.map((product, index) => (
                    <Reveal key={product.id} delay={Math.min(index, 6) * 0.04} className="h-full">
                      <ProductCard product={product} index={index} />
                    </Reveal>
                  ))}
            </div>
          )}

          {!loading && !error && products.length === 0 && (
            <p className="mt-8 rounded-2xl border border-dashed border-paper/20 px-5 py-10 text-center text-sm text-paper/60">
              Nothing trending yet — be the first to set the pace.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
