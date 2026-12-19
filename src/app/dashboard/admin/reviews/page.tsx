"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgeCheck,
  MessageSquareWarning,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { DashError, FilterPills, SafeImage, UserAvatar, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StarRating from "@/components/shared/StarRating";
import { api, getErrorMessage } from "@/lib/axios";
import { promptText } from "@/lib/confirm";
import { apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { PaginationMeta, Review } from "@/lib/types";
import { formatDateTime, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 10;

const RATING_FILTERS: FilterOption[] = [
  { value: "all", label: "All ratings" },
  { value: "5", label: "5 ★" },
  { value: "4", label: "4 ★" },
  { value: "3", label: "3 ★" },
  { value: "2", label: "2 ★" },
  { value: "1", label: "1 ★" },
];

export default function AdminReviewsPage() {
  const [rating, setRating] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [busyId, setBusyId] = useState<string | null>(null);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);

  useEffect(() => {
    setPage(1);
  }, [rating, debouncedSearch]);

  const { data, loading, error, reload } = useApiData<{ data: Review[]; meta: PaginationMeta }>(
    () =>
      apiGetWithMeta<Review[], PaginationMeta>("/reviews/admin/all", {
        rating: rating === "all" ? undefined : rating,
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [rating, debouncedSearch, page]
  );

  const reviews = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;
  const filtersActive = rating !== "all" || debouncedSearch !== "";

  const clearFilters = () => {
    setRating("all");
    setSearch("");
  };

  const handleDelete = async (review: Review) => {
    const reason = await promptText({
      title: "Remove this review?",
      text: `This permanently deletes ${review.buyerName}'s ${review.rating}-star review of “${review.productName}” and recalculates the product rating. The buyer is not shown this note automatically — keep it for the moderation audit trail.`,
      inputLabel: "Moderation reason (required)",
      placeholder: "e.g. Spam / promotional content, or abusive language unrelated to the product.",
      confirmText: "Delete review",
      minLength: 3,
      danger: true,
    });
    if (reason === null) return;

    setBusyId(review.id);
    try {
      await api.delete(`/reviews/${review.id}`, { data: { moderationReason: reason } });
      toast.success("Review removed and product rating recalculated.");
      const isLastOnPage = reviews.length === 1 && page > 1;
      if (isLastOnPage) setPage((p) => Math.max(1, p - 1));
      else reload();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete this review."));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="space-y-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-[#8a6208]">
              <MessageSquareWarning className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {loading ? "Loading reviews…" : `${formatNumber(meta?.total ?? reviews.length)} ${meta?.total === 1 ? "review" : "reviews"}`}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Moderate verified buyer feedback across every product. Removing a review always requires a written reason.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buyer, product or review text…"
                aria-label="Search reviews"
                className="input pl-10 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-ink/8 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm h-[42px]">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/8 pt-3.5">
          <FilterPills options={RATING_FILTERS} value={rating} onChange={setRating} ariaLabel="Filter reviews by star rating" />
          {filtersActive && (
            <button type="button" onClick={clearFilters} className="btn-ghost btn-sm text-muted hover:text-ink">
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          )}
        </div>
      </div>

      {/* List */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex items-center gap-3">
                <div className="skeleton h-9 w-9 rounded-full" />
                <div className="flex-1 space-y-1.5">
                  <div className="skeleton h-3.5 w-40" />
                  <div className="skeleton h-3 w-56" />
                </div>
                <div className="skeleton hidden h-16 w-28 rounded-lg sm:block" />
              </div>
              <div className="skeleton mt-4 h-3 w-full" />
              <div className="skeleton mt-2 h-3 w-4/5" />
              <div className="skeleton mt-4 h-8 w-28 rounded-full" />
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={filtersActive ? Search : Star}
          title={filtersActive ? "No reviews match these filters" : "No reviews have been written yet"}
          description={
            filtersActive
              ? "Try another star rating or search term — you can search by buyer name, buyer email, product name or review text."
              : "Only verified buyers can review the products they purchased, so every review that arrives here is tied to a real paid order."
          }
          action={
            filtersActive ? (
              <button type="button" onClick={clearFilters} className="btn-outline">
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {reviews.map((review, index) => {
              const busy = busyId === review.id;
              const edited = review.updatedAt && new Date(review.updatedAt).getTime() - new Date(review.createdAt).getTime() > 60_000;
              return (
                <motion.article
                  key={review.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                  className="rounded-2xl border border-ink/10 bg-cream p-4 sm:p-5"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    {/* Reviewer + review */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start gap-3">
                        <UserAvatar name={review.buyerName} image={review.buyerAvatar} size="sm" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="text-[13.5px] font-bold text-ink">{review.buyerName}</p>
                            {review.orderId && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-moss/25 bg-moss-soft px-2 py-0.5 text-[10.5px] font-semibold text-moss">
                                <BadgeCheck className="h-3 w-3" />
                                Verified purchase
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-muted">{review.buyerEmail}</p>
                          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                            <StarRating value={review.rating} size={15} showValue />
                            <span className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                              {formatDateTime(review.createdAt)}
                              {edited ? " · edited by buyer" : ""}
                            </span>
                          </div>
                        </div>
                      </div>

                      <blockquote className="mt-3.5 rounded-xl border border-ink/8 bg-paper/60 px-4 py-3.5 text-[13.5px] leading-relaxed text-ink/85">
                        {review.comment}
                      </blockquote>
                    </div>

                    {/* Product */}
                    <div className="flex shrink-0 items-center gap-3 rounded-xl border border-ink/10 bg-paper/60 p-3 lg:w-72 lg:flex-col lg:items-stretch">
                      <SafeImage
                        src={review.productThumbnail}
                        alt={review.productName}
                        seed={review.productId}
                        wrapperClassName="aspect-[16/10] w-24 rounded-lg border border-ink/10 lg:w-full"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Reviewed product</p>
                        <p className="mt-1 line-clamp-2 text-[13px] font-semibold leading-snug text-ink">{review.productName}</p>
                        <Link
                          href={`/products/${review.productId}`}
                          className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-accent-dark hover:underline"
                        >
                          View product page
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* Moderation actions */}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-ink/8 pt-4">
                    <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                      Rating {review.rating}/5 · Review ID {review.id.slice(-6)}
                    </p>
                    <button
                      type="button"
                      onClick={() => void handleDelete(review)}
                      disabled={busy}
                      className="btn-ghost btn-sm text-[#a62642] hover:bg-rose-soft"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {busy ? "Removing…" : "Remove review"}
                    </button>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
              <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                Page {meta.page} of {meta.totalPages} · {formatNumber(meta.total)} matching reviews
              </p>
            </div>
          )}
        </>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-xs leading-relaxed text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
        <p>
          <span className="font-semibold text-ink">Moderation policy:</span> reviews can only be written by buyers with a paid
          order for the product, and never for their own listings. When you remove a review, the product&apos;s average rating
          and review count are recalculated automatically.
        </p>
      </div>
    </div>
  );
}
