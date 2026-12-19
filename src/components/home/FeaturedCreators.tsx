"use client";

import { BadgeCheck, Package, Star, TrendingUp } from "lucide-react";
import Reveal from "@/components/shared/Reveal";
import SectionHeading from "@/components/shared/SectionHeading";
import { api } from "@/lib/axios";
import { useApiData } from "@/lib/hooks";
import type { FeaturedCreator } from "@/lib/types";
import { formatCompactNumber, formatDate, imageFallback, initials } from "@/lib/utils";

export default function FeaturedCreators() {
  const { data, loading } = useApiData<FeaturedCreator[]>(
    async () => (await api.get<{ data: FeaturedCreator[] }>("/sellers/featured?limit=4")).data.data,
    []
  );
  const creators = data ?? [];

  return (
    <section id="creators" className="container-x scroll-mt-24 py-16 sm:py-20">
      <SectionHeading
        eyebrow="Meet the makers"
        title="Featured creators"
        description="Independent designers, type nerds and developers who consistently ship assets worth building on."
        action={{ label: "Become a creator", href: "/become-a-seller" }}
      />

      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="rounded-2xl border border-ink/10 bg-cream p-5">
                <div className="skeleton h-16 w-16 rounded-2xl" />
                <div className="skeleton mt-4 h-4 w-2/3" />
                <div className="skeleton mt-2 h-3 w-full" />
                <div className="skeleton mt-1.5 h-3 w-5/6" />
                <div className="skeleton mt-5 h-10 w-full" />
              </div>
            ))
          : creators.map((creator, index) => (
              <Reveal key={creator.id} delay={index * 0.06} className="h-full">
                <article className="group flex h-full flex-col rounded-2xl border border-ink/10 bg-cream p-5 transition-all duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-lift">
                  <div className="flex items-start justify-between gap-3">
                    <div className="relative">
                      {creator.image ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={creator.image}
                          alt={creator.name}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={(event) => {
                            event.currentTarget.src = imageFallback(creator.id, creator.name);
                          }}
                          className="h-16 w-16 rounded-2xl border border-ink/10 object-cover"
                        />
                      ) : (
                        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-ink font-mono text-lg font-bold text-lime">
                          {initials(creator.name)}
                        </span>
                      )}
                      {creator.isVerifiedSeller && (
                        <span
                          className="absolute -bottom-1.5 -right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full border-2 border-cream bg-moss text-white"
                          title="Verified creator"
                        >
                          <BadgeCheck className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <span className="rounded-full bg-gold-soft px-2.5 py-1 font-mono text-[10.5px] font-semibold text-[#8a6208]">
                      ★ {creator.avgRating > 0 ? creator.avgRating.toFixed(1) : "New"}
                    </span>
                  </div>

                  <h3 className="mt-4 flex items-center gap-1.5 text-base font-extrabold tracking-tight">
                    {creator.name}
                    {creator.isVerifiedSeller && (
                      <span className="rounded-full bg-moss-soft px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-moss">
                        Verified
                      </span>
                    )}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-muted">
                    {creator.bio || "Independent creator on PixelMart."}
                  </p>

                  <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                    <div className="rounded-xl border border-ink/8 bg-white/70 px-3 py-2">
                      <p className="flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-wider text-muted">
                        <Package className="h-3 w-3" /> Assets
                      </p>
                      <p className="mt-0.5 font-display text-lg font-extrabold leading-none">{creator.productCount}</p>
                    </div>
                    <div className="rounded-xl border border-ink/8 bg-white/70 px-3 py-2">
                      <p className="flex items-center gap-1 font-mono text-[9.5px] uppercase tracking-wider text-muted">
                        <TrendingUp className="h-3 w-3" /> Sales
                      </p>
                      <p className="mt-0.5 font-display text-lg font-extrabold leading-none">{formatCompactNumber(creator.totalSales)}</p>
                    </div>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
                    <Star className="h-3 w-3 text-gold" />
                    On PixelMart since {formatDate(creator.memberSince, { year: "numeric", month: "short" })}
                  </p>
                </article>
              </Reveal>
            ))}
      </div>

      {!loading && creators.length === 0 && (
        <p className="mt-8 rounded-2xl border border-dashed border-ink/15 px-5 py-10 text-center text-sm text-muted">
          Our first cohort of creators is setting up shop. Check back soon.
        </p>
      )}
    </section>
  );
}
