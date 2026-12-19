"use client";

import ProductCard, { ProductCardSkeleton } from "@/components/shared/ProductCard";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { api } from "@/lib/axios";
import { useApiData } from "@/lib/hooks";
import type { Product } from "@/lib/types";
import { RefreshCw } from "lucide-react";

export default function FeaturedProducts() {
  const { data, loading, error, reload } = useApiData<Product[]>(
    async () => (await api.get<{ data: Product[] }>("/products/featured?limit=6")).data.data,
    []
  );
  const products = data ?? [];

  return (
    <section className="container-x py-16 sm:py-20">
      <SectionHeading
        eyebrow="Curated this week"
        title="Featured in the foundry"
        description="Hand-picked assets with the sharpest craft, the cleanest files and the best reviews from real buyers."
        action={{ label: "Explore all assets", href: "/explore" }}
      />

      {error ? (
        <div className="mt-8 flex flex-col items-center justify-between gap-4 rounded-2xl border border-rose/25 bg-rose-soft px-5 py-5 sm:flex-row">
          <p className="text-sm text-[#8c2037]">Couldn&apos;t load featured assets. {error}</p>
          <button type="button" onClick={reload} className="btn-outline btn-sm">
            <RefreshCw className="h-3.5 w-3.5" />
            Try again
          </button>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {loading
            ? Array.from({ length: 6 }).map((_, index) => <ProductCardSkeleton key={index} />)
            : products.map((product, index) => (
                <Reveal key={product.id} delay={Math.min(index, 5) * 0.05} className="h-full">
                  <ProductCard product={product} index={index} />
                </Reveal>
              ))}
        </div>
      )}

      {!loading && !error && products.length === 0 && (
        <p className="mt-8 rounded-2xl border border-dashed border-ink/15 px-5 py-10 text-center text-sm text-muted">
          Fresh assets are being reviewed right now. Check back shortly.
        </p>
      )}
    </section>
  );
}
