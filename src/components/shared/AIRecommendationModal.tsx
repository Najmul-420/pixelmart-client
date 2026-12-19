"use client";

import Link from "next/link";
import { ArrowRight, Check, RefreshCw, ShoppingBag, Sparkles } from "lucide-react";
import { useEffect, useRef, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import Modal from "./Modal";
import StatusBadge from "./StatusBadge";
import { useCart } from "@/components/providers/CartProvider";
import { api, getErrorMessage } from "@/lib/axios";
import type { AiRecommendMeta, AiRecommendation } from "@/lib/types";
import { cn, formatCurrency, imageFallback } from "@/lib/utils";

interface AIRecommendationModalProps {
  open: boolean;
  onClose: () => void;
}

const EXAMPLES = [
  "Dark dashboard UI kit for a fintech SaaS",
  "Bold display font for a streetwear brand",
  "3D icons for a developer portfolio",
  "Pitch deck template for a seed round",
];

const CATEGORIES = [
  "UI Kits & Templates",
  "Icons & Graphics",
  "Fonts & Typography",
  "Illustrations & 3D",
  "Photos & Mockups",
  "Templates & Presentations",
  "Code & Plugins",
  "Audio & Video",
];

/** Mandatory AI Recommendation feature — talks to POST /api/ai/recommend (Gemini with graceful fallback). */
export default function AIRecommendationModal({ open, onClose }: AIRecommendationModalProps) {
  const { addToCart, isInCart } = useCart();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [items, setItems] = useState<AiRecommendation[] | null>(null);
  const [meta, setMeta] = useState<AiRecommendMeta | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => inputRef.current?.focus(), 240);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const runSearch = async (rawQuery: string) => {
    const q = rawQuery.trim();
    if (q.length < 2) {
      setError("Describe what you are looking for in at least 2 characters.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = { query: q, limit: 4 };
      if (category) payload.category = category;
      if (maxPrice && Number(maxPrice) > 0) payload.maxPrice = Number(maxPrice);
      const response = await api.post<{ data: AiRecommendation[]; meta: AiRecommendMeta }>("/ai/recommend", payload);
      setItems(response.data.data ?? []);
      setMeta(response.data.meta ?? null);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runSearch(query);
  };

  const reset = () => {
    setItems(null);
    setMeta(null);
    setError(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      tone="dark"
      title={
        <span className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-ink">
            <Sparkles className="h-4.5 w-4.5" />
          </span>
          AI Asset Finder
        </span>
      }
      description="Describe your project in plain language. Gemini curates the closest matches from the live PixelMart catalog."
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <textarea
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                void runSearch(query);
              }
            }}
            rows={3}
            maxLength={400}
            placeholder="e.g. I'm building a moody portfolio for a 3D studio and need dark UI components plus chunky display type…"
            className="w-full resize-none rounded-2xl border border-paper/15 bg-paper/8 px-4 py-3.5 text-sm leading-relaxed text-paper placeholder:text-paper/40 focus:border-lime/70 focus:outline-none focus:ring-2 focus:ring-lime/25"
          />
          <span className="pointer-events-none absolute bottom-3 right-3 font-mono text-[10px] text-paper/40">
            {query.length}/400
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_170px_auto]">
          <select
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            className="w-full rounded-full border border-paper/15 bg-ink px-4 py-2.5 text-sm text-paper focus:border-lime/70 focus:outline-none"
            aria-label="Preferred category"
          >
            <option value="">Any category</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={0}
            step="1"
            value={maxPrice}
            onChange={(event) => setMaxPrice(event.target.value)}
            placeholder="Max budget ($)"
            className="w-full rounded-full border border-paper/15 bg-paper/8 px-4 py-2.5 text-sm text-paper placeholder:text-paper/40 focus:border-lime/70 focus:outline-none"
            aria-label="Maximum budget in USD"
          />
          <button type="submit" disabled={loading} className="btn-light btn-sm h-[42px] justify-center px-5">
            {loading ? "Curating…" : "Find assets"}
            {!loading && <Sparkles className="h-3.5 w-3.5" />}
          </button>
        </div>

        {!items && !loading && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[10px] uppercase tracking-wider text-paper/45">Try</span>
            {EXAMPLES.map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => {
                  setQuery(example);
                  void runSearch(example);
                }}
                className="rounded-full border border-paper/15 px-3 py-1.5 text-[11.5px] text-paper/75 transition hover:border-lime hover:bg-lime hover:text-ink"
              >
                {example}
              </button>
            ))}
          </div>
        )}

        {error && (
          <p className="rounded-xl border border-accent/40 bg-accent/15 px-3.5 py-2.5 text-sm text-[#ffb9a8]">{error}</p>
        )}
      </form>

      {loading && (
        <div className="mt-6 space-y-3">
          <div className="flex items-center gap-2 text-sm text-lime">
            <Sparkles className="h-4 w-4 animate-pulse-soft" />
            Curating your shortlist from the catalog…
          </div>
          {[0, 1, 2].map((row) => (
            <div key={row} className="flex gap-4 rounded-2xl border border-paper/10 bg-paper/5 p-3">
              <div className="skeleton h-20 w-32 shrink-0 bg-paper/15" />
              <div className="flex-1 space-y-2 py-1">
                <div className="skeleton h-4 w-2/3 bg-paper/15" />
                <div className="skeleton h-3 w-full bg-paper/10" />
                <div className="skeleton h-3 w-1/2 bg-paper/10" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && items && meta && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-2.5 rounded-2xl border border-paper/10 bg-paper/5 px-4 py-3">
            <StatusBadge status={meta.source === "gemini" ? "gemini" : "fallback"} />
            <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-paper/80">{meta.summary}</p>
          </div>
          {meta.notice && <p className="mt-2 text-[11.5px] leading-relaxed text-paper/45">{meta.notice}</p>}

          {items.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-paper/20 px-5 py-8 text-center">
              <p className="text-sm text-paper/70">No assets matched that brief. Try widening your budget or category.</p>
              <button type="button" onClick={reset} className="btn-light btn-sm mt-4">
                Try another brief
              </button>
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {items.map((item) => {
                const inCart = isInCart(item.id);
                return (
                  <li
                    key={item.id}
                    className="group flex flex-col gap-4 rounded-2xl border border-paper/10 bg-paper/5 p-3 transition hover:border-lime/40 hover:bg-paper/8 sm:flex-row"
                  >
                    <Link
                      href={`/products/${item.id}`}
                      onClick={onClose}
                      className="relative block aspect-[16/10] w-full shrink-0 overflow-hidden rounded-xl bg-ink-soft sm:h-[92px] sm:w-[148px]"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.thumbnail}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        onError={(event) => {
                          event.currentTarget.src = imageFallback(item.id, item.name);
                        }}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-ink/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-lime">
                        {item.matchScore}% match
                      </span>
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.id}`}
                            onClick={onClose}
                            className="line-clamp-1 text-[15px] font-bold text-paper transition hover:text-lime"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-paper/45">
                            {item.category} · {item.fileType} · {item.sellerName}
                          </p>
                        </div>
                        <span className="shrink-0 font-display text-lg font-extrabold text-paper">
                          {formatCurrency(item.price)}
                        </span>
                      </div>
                      <p className="mt-2 flex items-start gap-1.5 text-[12.5px] leading-relaxed text-paper/70">
                        <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lime" />
                        {item.aiReason}
                      </p>
                      <div className="mt-auto flex items-center gap-2 pt-2.5">
                        <button
                          type="button"
                          onClick={() => addToCart(item)}
                          className={cn(
                            "btn-sm h-8 rounded-full px-3.5",
                            inCart
                              ? "inline-flex items-center gap-1.5 border border-lime/40 bg-lime/15 text-xs font-semibold text-lime"
                              : "btn-light"
                          )}
                        >
                          {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
                          {inCart ? "In cart" : "Add to cart"}
                        </button>
                        <Link
                          href={`/products/${item.id}`}
                          onClick={onClose}
                          className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-paper/75 transition hover:text-lime"
                        >
                          View details
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <div className="mt-4 flex justify-center">
            <button type="button" onClick={reset} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold text-paper/70 transition hover:text-lime">
              <RefreshCw className="h-3.5 w-3.5" />
              Search again
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
