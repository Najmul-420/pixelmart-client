"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  Compass,
  Package,
  Search,
  Sparkles,
  Star,
  TrendingUp,
  Users,
  X,
} from "lucide-react";
import EmptyState from "@/components/shared/EmptyState";
import Reveal from "@/components/shared/Reveal";
import { apiGet } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { FeaturedCreator } from "@/lib/types";
import { cn, formatCompactNumber, formatDate, imageFallback, initials } from "@/lib/utils";

type FilterKey = "all" | "verified";
type SortKey = "sales" | "rating" | "assets" | "newest";

const FILTERS: Array<{ key: FilterKey; label: string }> = [
  { key: "all", label: "All creators" },
  { key: "verified", label: "Verified" },
];

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "sales", label: "Best selling" },
  { value: "rating", label: "Highest rated" },
  { value: "assets", label: "Most assets" },
  { value: "newest", label: "Newest joiners" },
];

function timeValue(value: string): number {
  const time = new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
}

export default function CreatorsClient() {
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query, 220);
  const [filter, setFilter] = useState<FilterKey>("all");
  const [sort, setSort] = useState<SortKey>("sales");

  const { data, loading, error, reload } = useApiData<FeaturedCreator[]>(
    () => apiGet<FeaturedCreator[]>("/sellers/featured", { limit: 12 }),
    []
  );

  const creators = useMemo(() => data ?? [], [data]);

  const summary = useMemo(() => {
    const verified = creators.filter((creator) => creator.isVerifiedSeller).length;
    const assets = creators.reduce((sum, creator) => sum + creator.productCount, 0);
    const sales = creators.reduce((sum, creator) => sum + creator.totalSales, 0);
    return { total: creators.length, verified, assets, sales };
  }, [creators]);

  const visible = useMemo(() => {
    const needle = debouncedQuery.trim().toLowerCase();
    const filtered = creators.filter((creator) => {
      if (filter === "verified" && !creator.isVerifiedSeller) return false;
      if (!needle) return true;
      return creator.name.toLowerCase().includes(needle) || creator.bio.toLowerCase().includes(needle);
    });

    return [...filtered].sort((a, b) => {
      if (sort === "rating") return b.avgRating - a.avgRating || b.totalSales - a.totalSales;
      if (sort === "assets") return b.productCount - a.productCount || b.totalSales - a.totalSales;
      if (sort === "newest") return timeValue(b.memberSince) - timeValue(a.memberSince);
      return b.totalSales - a.totalSales || b.productCount - a.productCount;
    });
  }, [creators, debouncedQuery, filter, sort]);

  const stats = [
    { label: "Creators", value: formatCompactNumber(summary.total), icon: Users },
    { label: "Verified", value: formatCompactNumber(summary.verified), icon: BadgeCheck },
    { label: "Live assets", value: formatCompactNumber(summary.assets), icon: Package },
    { label: "Assets sold", value: formatCompactNumber(summary.sales), icon: TrendingUp },
  ];

  const clearFilters = () => {
    setQuery("");
    setFilter("all");
  };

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
        <div className="container-x relative py-16 sm:py-24">
          <div className="max-w-3xl">
            <p className="eyebrow flex items-center gap-2 text-lime">
              <span className="h-1.5 w-1.5 rounded-full bg-lime" />
              The PixelMart roster
            </p>
            <h1 className="mt-4 text-balance font-display text-4xl font-extrabold leading-[1.02] text-cream sm:text-6xl">
              Meet the makers behind the <span className="text-lime">craft.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[16px] leading-relaxed text-paper/70">
              Every storefront on PixelMart belongs to an independent creator — illustrators, type designers,
              product designers and developers shipping assets they would use themselves.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative w-full sm:max-w-md">
                <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-paper/50" />
                <input
                  type="search"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search creators by name or craft…"
                  aria-label="Search creators"
                  className="h-12 w-full rounded-full border border-paper/15 bg-paper/10 pl-11 pr-11 text-sm text-paper outline-none transition placeholder:text-paper/45 focus:border-lime/70 focus:ring-2 focus:ring-lime/25 [&::-webkit-search-cancel-button]:hidden"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-paper/60 transition hover:bg-paper/15 hover:text-paper"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <Link
                href="/become-a-seller"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-full border border-paper/25 px-6 text-sm font-semibold text-cream transition hover:border-lime hover:bg-lime hover:text-ink"
              >
                <Sparkles className="h-4 w-4" />
                Join as a creator
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live stats */}
      <section className="border-b border-ink/10 bg-cream">
        <div className="container-x grid grid-cols-2 gap-6 py-8 sm:grid-cols-4 sm:py-10">
          {stats.map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.05}>
              <p className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted">
                <stat.icon className="h-3.5 w-3.5 text-accent" />
                {stat.label}
              </p>
              <p className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                {loading ? <span className="skeleton inline-block h-8 w-14 align-middle" /> : stat.value}
              </p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* Directory */}
      <section className="container-x py-10 sm:py-14">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="eyebrow flex items-center gap-2 text-accent">
              <span className="h-1.5 w-1.5 rounded-full bg-accent" />
              Creator directory
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold text-ink sm:text-3xl">
              {loading
                ? "Loading creators…"
                : `${visible.length} ${visible.length === 1 ? "creator" : "creators"}${
                    debouncedQuery.trim() ? " match your search" : " to explore"
                  }`}
            </h2>
            <p className="mt-2 text-sm text-muted">
              Browse storefronts, check the numbers and jump straight into their catalog.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTERS.map((option) => {
              const active = filter === option.key;
              const count = option.key === "verified" ? summary.verified : summary.total;
              return (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => setFilter(option.key)}
                  aria-pressed={active}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition",
                    active
                      ? "border-ink bg-ink text-paper"
                      : "border-ink/12 bg-cream text-ink/70 hover:border-ink/40 hover:text-ink"
                  )}
                >
                  {option.label}
                  <span className={cn("font-mono text-[10px]", active ? "text-paper/60" : "text-muted")}>{count}</span>
                </button>
              );
            })}

            <label className="sr-only" htmlFor="creator-sort">
              Sort creators
            </label>
            <select
              id="creator-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="input h-10 w-auto cursor-pointer rounded-full py-0 pr-8 text-xs font-semibold"
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <div role="alert" className="mt-8 rounded-3xl border border-rose/25 bg-rose-soft px-6 py-12 text-center">
            <p className="font-display text-lg font-bold text-[#a62642]">We could not load the creator directory.</p>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#a62642]/80">{error}</p>
            <button type="button" onClick={reload} className="btn-outline btn-sm mt-6">
              Try again
            </button>
          </div>
        ) : loading ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="rounded-3xl border border-ink/10 bg-cream p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="skeleton h-16 w-16 rounded-2xl" />
                  <div className="skeleton h-6 w-16 rounded-full" />
                </div>
                <div className="skeleton mt-4 h-5 w-2/3" />
                <div className="skeleton mt-3 h-3 w-full" />
                <div className="skeleton mt-1.5 h-3 w-5/6" />
                <div className="skeleton mt-1.5 h-3 w-4/6" />
                <div className="mt-5 grid grid-cols-3 gap-2">
                  {Array.from({ length: 3 }).map((__, cell) => (
                    <div key={cell} className="skeleton h-14 rounded-xl" />
                  ))}
                </div>
                <div className="skeleton mt-5 h-10 w-full rounded-full" />
              </div>
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-8">
            <EmptyState
              icon={Users}
              title="No creators match that search"
              description="Try a different name or craft, or clear the filters to browse the full roster."
              action={
                <button type="button" onClick={clearFilters} className="btn-primary btn-sm">
                  Clear filters
                </button>
              }
            />
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((creator, index) => (
              <Reveal key={creator.id} delay={index * 0.04} className="h-full">
                <article className="group flex h-full flex-col rounded-3xl border border-ink/10 bg-cream p-6 transition-all duration-300 hover:-translate-y-1 hover:border-ink/25 hover:shadow-lift">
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

                  <h3 className="mt-4 flex flex-wrap items-center gap-2 font-display text-lg font-extrabold tracking-tight text-ink">
                    {creator.name}
                    {creator.isVerifiedSeller && (
                      <span className="rounded-full bg-moss-soft px-2 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-moss">
                        Verified
                      </span>
                    )}
                  </h3>
                  <p className="mt-2 line-clamp-3 min-h-[3.75rem] text-sm leading-relaxed text-muted">
                    {creator.bio || "Independent creator on PixelMart."}
                  </p>

                  <dl className="mt-5 grid grid-cols-3 gap-2">
                    <div className="rounded-xl border border-ink/8 bg-paper/60 px-2.5 py-2">
                      <dt className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-muted">
                        <Package className="h-3 w-3" /> Assets
                      </dt>
                      <dd className="mt-1 font-display text-lg font-extrabold leading-none text-ink">
                        {creator.productCount}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-ink/8 bg-paper/60 px-2.5 py-2">
                      <dt className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-muted">
                        <TrendingUp className="h-3 w-3" /> Sales
                      </dt>
                      <dd className="mt-1 font-display text-lg font-extrabold leading-none text-ink">
                        {formatCompactNumber(creator.totalSales)}
                      </dd>
                    </div>
                    <div className="rounded-xl border border-ink/8 bg-paper/60 px-2.5 py-2">
                      <dt className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-muted">
                        <Star className="h-3 w-3" /> Rating
                      </dt>
                      <dd className="mt-1 font-display text-lg font-extrabold leading-none text-ink">
                        {creator.avgRating > 0 ? creator.avgRating.toFixed(1) : "—"}
                      </dd>
                    </div>
                  </dl>

                  <p className="mt-4 flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
                    <Star className="h-3 w-3 text-gold" />
                    On PixelMart since {formatDate(creator.memberSince, { month: "short", year: "numeric" })}
                  </p>

                  <div className="mt-auto pt-5">
                    <Link
                      href={`/explore?search=${encodeURIComponent(creator.name)}`}
                      className="btn-primary w-full justify-center text-[13px]"
                    >
                      Explore assets
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="container-x pb-16 sm:pb-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-paper sm:px-12 sm:py-12">
            <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-accent/40 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <p className="eyebrow flex items-center gap-2 text-lime">
                  <Sparkles className="h-4 w-4" />
                  Your name, on this page
                </p>
                <h2 className="mt-3 text-balance font-display text-2xl font-bold leading-[1.1] text-cream sm:text-3xl">
                  Sell your assets with a 90% revenue share.
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-paper/65">
                  Apply in a few minutes. Once approved you get a full seller dashboard, real analytics and a
                  storefront buyers can trust.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/become-a-seller" className="btn-accent">
                  Become a creator
                  <ArrowUpRight className="h-4 w-4" />
                </Link>
                <Link href="/explore" className="btn-light">
                  <Compass className="h-4 w-4" />
                  Explore the catalog
                </Link>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
