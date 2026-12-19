"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  Filter,
  Layers,
  RefreshCcw,
  SearchX,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import ProductCard, { ProductCardSkeleton } from "@/components/shared/ProductCard";
import Pagination from "@/components/shared/Pagination";
import EmptyState from "@/components/shared/EmptyState";
import SearchBar from "@/components/shared/SearchBar";
import { useCompare } from "@/components/providers/CompareProvider";
import { api, getErrorMessage } from "@/lib/axios";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { Category, PaginationMeta, Product, SortKey } from "@/lib/types";
import { cn, formatNumber, openAiFinder } from "@/lib/utils";

const PAGE_SIZE = 12;

const SORT_OPTIONS: Array<{ value: SortKey; label: string }> = [
  { value: "recent", label: "Newest first" },
  { value: "best_selling", label: "Best selling" },
  { value: "rating", label: "Top rated" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
];

const FILE_TYPES = ["Figma", "ZIP", "AI", "OTF", "PPTX", "HTML", "PSD"];
const RATING_OPTIONS = [
  { value: "", label: "Any rating" },
  { value: "4", label: "4★ & up" },
  { value: "3", label: "3★ & up" },
  { value: "2", label: "2★ & up" },
];

interface ProductsResult {
  items: Product[];
  meta: PaginationMeta;
}

function toNumber(value: string | null): number | undefined {
  if (value === null || value.trim() === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) ? n : undefined;
}

export default function ExploreClient() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { ids: compareIds, setOpen: setCompareOpen } = useCompare();

  // Read the URL once per search-param change.
  const params = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams]);
  const urlSearch = params.get("search") ?? "";
  const category = params.get("category") ?? "";
  const fileType = params.get("fileType") ?? "";
  const minPrice = params.get("minPrice") ?? "";
  const maxPrice = params.get("maxPrice") ?? "";
  const rating = params.get("rating") ?? "";
  const sort = (params.get("sort") as SortKey) || "recent";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const debouncedSearch = useDebouncedValue(searchInput, 400);
  const [priceDraft, setPriceDraft] = useState({ min: minPrice, max: maxPrice });
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [typing, setTyping] = useState(false);

  const buildQuery = useCallback(
    (updates: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      });
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  // Keep the input in sync when the URL changes from elsewhere (navbar search, category links, back button).
  useEffect(() => {
    setSearchInput((prev) => (prev === urlSearch ? prev : urlSearch));
  }, [urlSearch]);

  useEffect(() => {
    setPriceDraft({ min: minPrice, max: maxPrice });
  }, [minPrice, maxPrice]);

  // Push debounced typing into the URL.
  useEffect(() => {
    if (debouncedSearch === urlSearch) {
      setTyping(false);
      return;
    }
    buildQuery({ search: debouncedSearch.trim() || null }, true);
  }, [debouncedSearch, urlSearch, buildQuery]);

  // The actual API query string (only non-empty, valid params).
  const apiQuery = useMemo(() => {
    const query: Record<string, string | number> = { page, limit: PAGE_SIZE, sort };
    if (urlSearch.trim()) query.search = urlSearch.trim();
    if (category) query.category = category;
    if (fileType) query.fileType = fileType;
    if (minPrice !== "" && toNumber(minPrice) !== undefined) query.minPrice = Number(minPrice);
    if (maxPrice !== "" && toNumber(maxPrice) !== undefined) query.maxPrice = Number(maxPrice);
    if (rating && toNumber(rating) !== undefined) query.rating = Number(rating);
    return JSON.stringify(query);
  }, [page, sort, urlSearch, category, fileType, minPrice, maxPrice, rating]);

  const { data: categories } = useApiData<Category[]>(async () => {
    const response = await api.get<{ data: Category[] }>("/categories");
    return response.data.data;
  }, []);

  const { data, loading, error, reload } = useApiData<ProductsResult>(async () => {
    const query = JSON.parse(apiQuery) as Record<string, string | number>;
    const response = await api.get<{ data: Product[]; meta: PaginationMeta }>("/products", { params: query });
    return { items: response.data.data, meta: response.data.meta };
  }, [apiQuery]);

  const activeFilterCount = [category, fileType, minPrice, maxPrice, rating, urlSearch].filter(Boolean).length;

  const applyPrice = () => {
    const min = priceDraft.min.trim();
    const max = priceDraft.max.trim();
    if (min !== "" && max !== "" && Number(min) > Number(max)) {
      buildQuery({ minPrice: max, maxPrice: min }, true);
      return;
    }
    buildQuery({ minPrice: min || null, maxPrice: max || null }, true);
  };

  const clearAll = () => {
    setSearchInput("");
    setPriceDraft({ min: "", max: "" });
    router.replace(pathname, { scroll: false });
  };

  const removeFilter = (key: string) => {
    if (key === "search") setSearchInput("");
    buildQuery({ [key]: null }, true);
  };

  const activeChips: Array<{ key: string; label: string }> = [];
  if (urlSearch.trim()) activeChips.push({ key: "search", label: `“${urlSearch.trim()}”` });
  if (category) activeChips.push({ key: "category", label: category });
  if (fileType) activeChips.push({ key: "fileType", label: `${fileType} files` });
  if (minPrice !== "" || maxPrice !== "") {
    const label =
      minPrice !== "" && maxPrice !== ""
        ? `$${minPrice} – $${maxPrice}`
        : minPrice !== ""
          ? `From $${minPrice}`
          : `Up to $${maxPrice}`;
    activeChips.push({ key: "price", label });
  }
  if (rating) activeChips.push({ key: "rating", label: `${rating}★ & up` });

  const fileTypeOptions = useMemo(() => {
    const list = [...FILE_TYPES];
    if (fileType && !list.some((t) => t.toLowerCase() === fileType.toLowerCase())) list.unshift(fileType);
    return list;
  }, [fileType]);

  const filterPanel = (
    <div className="space-y-7">
      {/* Category */}
      <div>
        <p className="eyebrow mb-3 text-muted">Category</p>
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => buildQuery({ category: null }, true)}
            className={cn(
              "flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition",
              !category ? "bg-ink font-semibold text-paper" : "text-ink/80 hover:bg-ink/5"
            )}
          >
            All categories
            <span className="font-mono text-[10.5px] opacity-70">{categories?.length ?? "—"}</span>
          </button>
          {(categories ?? []).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => buildQuery({ category: cat.name }, true)}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition",
                category === cat.name ? "bg-ink font-semibold text-paper" : "text-ink/80 hover:bg-ink/5"
              )}
            >
              <span className="truncate">{cat.name}</span>
              <span className="font-mono text-[10.5px] opacity-70">{cat.productCount ?? 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* File type */}
      <div>
        <p className="eyebrow mb-3 text-muted">File type</p>
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => buildQuery({ fileType: null }, true)}
            className={cn(
              "rounded-full border px-3 py-1.5 text-xs font-semibold transition",
              !fileType ? "border-ink bg-ink text-paper" : "border-ink/12 bg-white text-ink/75 hover:border-ink"
            )}
          >
            All
          </button>
          {fileTypeOptions.map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => buildQuery({ fileType: fileType === type ? null : type }, true)}
              className={cn(
                "rounded-full border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wide transition",
                fileType.toLowerCase() === type.toLowerCase()
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/12 bg-white text-ink/75 hover:border-ink"
              )}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Price */}
      <div>
        <p className="eyebrow mb-3 text-muted">Price range (USD)</p>
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted">$</span>
            <input
              type="number"
              min={0}
              step="1"
              inputMode="decimal"
              value={priceDraft.min}
              onChange={(event) => setPriceDraft((prev) => ({ ...prev, min: event.target.value }))}
              onKeyDown={(event) => event.key === "Enter" && applyPrice()}
              placeholder="Min"
              aria-label="Minimum price"
              className="input pl-6"
            />
          </div>
          <span className="text-muted">–</span>
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-xs text-muted">$</span>
            <input
              type="number"
              min={0}
              step="1"
              inputMode="decimal"
              value={priceDraft.max}
              onChange={(event) => setPriceDraft((prev) => ({ ...prev, max: event.target.value }))}
              onKeyDown={(event) => event.key === "Enter" && applyPrice()}
              placeholder="Max"
              aria-label="Maximum price"
              className="input pl-6"
            />
          </div>
        </div>
        <button type="button" onClick={applyPrice} className="btn-outline btn-sm mt-2.5 w-full">
          Apply price
        </button>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {[
            { label: "Under $20", min: "", max: "20" },
            { label: "$20 – $40", min: "20", max: "40" },
            { label: "$40+", min: "40", max: "" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => buildQuery({ minPrice: preset.min || null, maxPrice: preset.max || null }, true)}
              className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-medium text-ink/70 transition hover:border-ink hover:text-ink"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Rating */}
      <div>
        <p className="eyebrow mb-3 text-muted">Minimum rating</p>
        <div className="grid grid-cols-2 gap-1.5">
          {RATING_OPTIONS.map((option) => (
            <button
              key={option.value || "any"}
              type="button"
              onClick={() => buildQuery({ rating: option.value || null }, true)}
              className={cn(
                "inline-flex items-center justify-center gap-1 rounded-full border px-2.5 py-2 text-xs font-semibold transition",
                rating === option.value
                  ? "border-ink bg-ink text-paper"
                  : "border-ink/12 bg-white text-ink/75 hover:border-ink"
              )}
            >
              {option.value && <Star className="h-3 w-3 fill-gold text-gold" />}
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {activeFilterCount > 0 && (
        <button type="button" onClick={clearAll} className="btn-ghost w-full justify-center text-accent-dark hover:bg-accent-soft">
          <RefreshCcw className="h-3.5 w-3.5" />
          Reset all filters
        </button>
      )}
    </div>
  );

  const meta = data?.meta;
  const total = meta?.total ?? 0;
  const totalPages = meta?.totalPages ?? 1;
  const showSkeleton = loading || typing;

  return (
    <div className="bg-paper">
      {/* Header */}
      <section className="relative overflow-hidden border-b border-ink/10 bg-ink text-paper">
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-accent/35 blur-3xl"
          aria-hidden="true"
        />
        <div className="container-x relative py-12 sm:py-16">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="eyebrow flex items-center gap-2 text-lime">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" />
                Explore the foundry
              </p>
              <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.02] text-cream sm:text-5xl">
                Find your next <span className="text-lime">unfair advantage.</span>
              </h1>
              <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-paper/65">
                Search, filter and sort hand-reviewed digital assets from independent creators. Compare up to three
                side by side, save favourites to your wishlist and check out securely in seconds.
              </p>
            </div>
            <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-auto lg:flex-col xl:w-[420px]">
              <SearchBar
                value={searchInput}
                onChange={(value) => {
                  setTyping(true);
                  setSearchInput(value);
                }}
                onSubmit={(value) => {
                  buildQuery({ search: value || null }, true);
                }}
                placeholder="Search kits, icons, fonts, tags…"
                tone="dark"
                size="md"
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={openAiFinder}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-lime/40 bg-lime/10 px-4 py-2.5 text-xs font-semibold text-lime transition hover:bg-lime hover:text-ink"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Ask AI Finder
                </button>
                {compareIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setCompareOpen(true)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-paper/20 bg-paper/10 px-4 py-2.5 text-xs font-semibold text-cream transition hover:border-paper hover:bg-paper hover:text-ink"
                  >
                    <ArrowLeftRight className="h-3.5 w-3.5" />
                    Compare ({compareIds.length}/3)
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-x py-8 sm:py-10">
        <div className="flex gap-8">
          {/* Sidebar (desktop) */}
          <aside className="hidden w-64 shrink-0 lg:block xl:w-72">
            <div className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-2xl border border-ink/10 bg-cream p-5 pb-6">
              <div className="mb-5 flex items-center justify-between">
                <p className="flex items-center gap-2 font-display text-base font-bold text-ink">
                  <SlidersHorizontal className="h-4 w-4 text-accent" />
                  Filters
                </p>
                {activeFilterCount > 0 && (
                  <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 font-mono text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </div>
              {filterPanel}
            </div>
          </aside>

          {/* Results */}
          <div className="min-w-0 flex-1">
            {/* Toolbar */}
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="btn-outline btn-sm lg:hidden"
                >
                  <Filter className="h-3.5 w-3.5" />
                  Filters
                  {activeFilterCount > 0 && (
                    <span className="inline-flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-accent px-1 font-mono text-[9.5px] font-bold text-white">
                      {activeFilterCount}
                    </span>
                  )}
                </button>
                <p className="text-sm text-muted">
                  {loading ? (
                    "Searching the foundry…"
                  ) : (
                    <>
                      <span className="font-semibold text-ink">{formatNumber(total)}</span>{" "}
                      {total === 1 ? "asset" : "assets"} found
                      {meta && totalPages > 1 ? (
                        <span className="hidden sm:inline">
                          {" "}
                          · page {meta.page} of {meta.totalPages}
                        </span>
                      ) : null}
                    </>
                  )}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <label htmlFor="explore-sort" className="hidden text-xs font-medium text-muted sm:block">
                  Sort by
                </label>
                <select
                  id="explore-sort"
                  value={SORT_OPTIONS.some((o) => o.value === sort) ? sort : "recent"}
                  onChange={(event) => buildQuery({ sort: event.target.value === "recent" ? null : event.target.value }, true)}
                  className="input h-10 w-auto min-w-[170px] py-0 pr-8 text-[13px] font-medium"
                >
                  {SORT_OPTIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active chips */}
            {activeChips.length > 0 && (
              <div className="mb-5 flex flex-wrap items-center gap-2">
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    type="button"
                    onClick={() => {
                      if (chip.key === "price") buildQuery({ minPrice: null, maxPrice: null }, true);
                      else removeFilter(chip.key);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink bg-ink py-1 pl-3 pr-2 text-xs font-medium text-paper transition hover:border-accent hover:bg-accent"
                  >
                    <span className="max-w-[200px] truncate">{chip.label}</span>
                    <X className="h-3 w-3" />
                  </button>
                ))}
                <button
                  type="button"
                  onClick={clearAll}
                  className="ml-1 text-xs font-semibold text-accent-dark underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
                >
                  Clear all
                </button>
              </div>
            )}

            {/* Error */}
            {error && !loading && (
              <div className="mb-6 flex flex-col items-start gap-3 rounded-2xl border border-rose/25 bg-rose-soft px-5 py-4 text-sm text-[#a62642] sm:flex-row sm:items-center sm:justify-between">
                <p>{error}</p>
                <button type="button" onClick={reload} className="btn-outline btn-sm">
                  <RefreshCcw className="h-3.5 w-3.5" />
                  Retry
                </button>
              </div>
            )}

            {/* Grid */}
            {showSkeleton ? (
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : data && data.items.length > 0 ? (
              <>
                <motion.div
                  key={apiQuery}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {data.items.map((product, index) => (
                    <ProductCard key={product.id} product={product} index={index} />
                  ))}
                </motion.div>

                <div className="mt-10">
                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onChange={(next) => {
                      buildQuery({ page: next > 1 ? String(next) : null }, false);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                  />
                </div>
              </>
            ) : !error ? (
              <EmptyState
                icon={SearchX}
                title="No assets match those filters"
                description="Try a broader search term, remove a filter or two, or let the AI Finder suggest something from the catalog."
                action={
                  <>
                    <button type="button" onClick={clearAll} className="btn-primary">
                      <RefreshCcw className="h-4 w-4" />
                      Reset filters
                    </button>
                    <button type="button" onClick={openAiFinder} className="btn-outline">
                      <Sparkles className="h-4 w-4" />
                      Ask AI Finder
                    </button>
                  </>
                }
              />
            ) : null}

            {/* Category quick links for SEO / empty states */}
            {!showSkeleton && !error && data && data.items.length === 0 && (categories?.length ?? 0) > 0 && (
              <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <Layers className="h-4 w-4 text-muted" />
                {(categories ?? []).slice(0, 6).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => buildQuery({ category: cat.name, search: null, fileType: null, minPrice: null, maxPrice: null, rating: null }, true)}
                    className="chip transition hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Mobile filter drawer */}
      <AnimatePresence>
        {filtersOpen && (
          <div className="fixed inset-0 z-[90] lg:hidden">
            <motion.div
              className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setFiltersOpen(false)}
            />
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-cream shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
            >
              <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
                <p className="flex items-center gap-2 font-display text-lg font-bold text-ink">
                  <SlidersHorizontal className="h-4 w-4 text-accent" />
                  Filters
                </p>
                <button
                  type="button"
                  onClick={() => setFiltersOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink transition hover:bg-ink hover:text-paper"
                  aria-label="Close filters"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto px-5 py-5">{filterPanel}</div>
              <div className="border-t border-ink/10 px-5 py-4">
                <button type="button" onClick={() => setFiltersOpen(false)} className="btn-primary w-full">
                  Show {formatNumber(total)} {total === 1 ? "asset" : "assets"}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Screen-reader friendly error fallback for non-Error throws */}
      {error && !data ? <span className="sr-only">{getErrorMessage(error)}</span> : null}

      <div className="container-x pb-10">
        <p className="text-center text-xs text-muted">
          Looking for something specific?{" "}
          <Link href="/contact" className="font-semibold text-ink underline decoration-accent underline-offset-4">
            Request an asset
          </Link>{" "}
          or{" "}
          <button type="button" onClick={openAiFinder} className="font-semibold text-ink underline decoration-accent underline-offset-4">
            ask the AI Finder
          </button>
          .
        </p>
      </div>
    </div>
  );
}
