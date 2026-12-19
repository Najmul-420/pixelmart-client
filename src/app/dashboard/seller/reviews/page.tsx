"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Eye, Filter, Lock, MessageSquareText, RefreshCw, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { DashError, FilterPills, Panel, SafeImage, UserAvatar, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StarRating from "@/components/shared/StarRating";
import { apiGet, apiGetWithMeta } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { Product, Review, SellerReviewsMeta } from "@/lib/types";
import { cn, formatDate, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 8;

export default function SellerReviewsPage() {
  const [rating, setRating] = useState("all");
  const [productId, setProductId] = useState("all");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [rating, productId]);

  const { data: products } = useApiData<Product[]>(
    () => apiGet<Product[]>("/products/seller/mine", { limit: 100 }),
    []
  );

  const { data, loading, error, reload } = useApiData<{ data: Review[]; meta: SellerReviewsMeta }>(
    () =>
      apiGetWithMeta<Review[], SellerReviewsMeta>("/reviews/seller-reviews", {
        rating: rating === "all" ? undefined : rating,
        productId: productId === "all" ? undefined : productId,
        page,
        limit: PAGE_SIZE,
      }),
    [rating, productId, page]
  );

  const reviews = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;

  const ratingOptions: FilterOption[] = [
    { value: "all", label: "All ratings" },
    { value: "5", label: "5 ★" },
    { value: "4", label: "4 ★" },
    { value: "3", label: "3 ★" },
    { value: "2", label: "2 ★" },
    { value: "1", label: "1 ★" },
  ];

  const distribution = meta?.distribution ?? {};
  const totalReviews = meta?.totalSellerReviews ?? 0;
  const average = meta?.averageRating ?? 0;
  const filtered = rating !== "all" || productId !== "all";

  const clearFilters = () => {
    setRating("all");
    setProductId("all");
  };

  return (
    <div className="space-y-5">
      {/* Rating summary */}
      <div className="grid gap-5 lg:grid-cols-[0.9fr_1.4fr]">
        <Panel title="Buyer rating" description="Average across every review on your products.">
          <div className="flex items-center gap-5">
            <div className="text-center">
              <p className="font-display text-5xl font-extrabold leading-none tracking-tight text-ink">
                {totalReviews > 0 ? average.toFixed(1) : "—"}
              </p>
              <div className="mt-2 flex justify-center">
                <StarRating value={average} size={16} />
              </div>
              <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                {formatNumber(totalReviews)} {totalReviews === 1 ? "review" : "reviews"}
              </p>
            </div>
            <div className="min-w-0 flex-1 space-y-2">
              {[5, 4, 3, 2, 1].map((star) => {
                const count = Number(distribution[String(star)] ?? 0);
                const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                return (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(rating === String(star) ? "all" : String(star))}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-lg px-1.5 py-0.5 text-left transition hover:bg-ink/5",
                      rating === String(star) && "bg-ink/5"
                    )}
                    aria-label={`Filter by ${star} star reviews`}
                  >
                    <span className="inline-flex w-7 shrink-0 items-center gap-0.5 font-mono text-[11px] font-semibold text-ink">
                      {star}
                      <Star className="h-3 w-3 fill-gold text-gold" />
                    </span>
                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-ink/8">
                      <span className="block h-full rounded-full bg-gold transition-all" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="w-7 shrink-0 text-right font-mono text-[10.5px] text-muted">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Panel>

        <Panel title="Filter reviews" description="Narrow feedback by rating or by a specific product.">
          <div className="space-y-4">
            <div>
              <label htmlFor="sr-product" className="label">
                Product
              </label>
              <select
                id="sr-product"
                value={productId}
                onChange={(e) => setProductId(e.target.value)}
                className="input sm:max-w-md"
              >
                <option value="all">All products</option>
                {(products ?? []).map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <span className="label">Rating</span>
              <FilterPills options={ratingOptions} value={rating} onChange={setRating} ariaLabel="Filter reviews by rating" />
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-ink/8 pt-4">
              <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm">
                <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                Refresh
              </button>
              {filtered && (
                <button type="button" onClick={clearFilters} className="btn-ghost btn-sm text-muted hover:text-ink">
                  <Filter className="h-3.5 w-3.5" />
                  Clear filters
                </button>
              )}
              <span className="ml-auto hidden items-center gap-1.5 font-mono text-[10px] uppercase tracking-wide text-muted sm:inline-flex">
                <Lock className="h-3 w-3" />
                Read-only view
              </span>
            </div>
          </div>
        </Panel>
      </div>

      {/* Reviews list */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex items-start gap-3.5">
                <div className="skeleton h-10 w-10 rounded-full" />
                <div className="flex-1 space-y-2.5">
                  <div className="skeleton h-3.5 w-40" />
                  <div className="skeleton h-3 w-28" />
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton h-3 w-3/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title={filtered ? "No reviews match these filters" : "No reviews yet"}
          description={
            filtered
              ? "Try a different rating or product, or clear the filters to see all the feedback you've received."
              : "When buyers purchase and review your products, their verified feedback will appear here. Great listings with clear previews tend to earn more reviews."
          }
          action={
            filtered ? (
              <button type="button" onClick={clearFilters} className="btn-outline">
                Clear filters
              </button>
            ) : (
              <Link href="/dashboard/seller/products" className="btn-primary">
                View my products
              </Link>
            )
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {reviews.map((review, index) => (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                className="rounded-2xl border border-ink/10 bg-cream p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex min-w-0 flex-1 items-start gap-3.5">
                    <UserAvatar name={review.buyerName} image={review.buyerAvatar} size="md" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <p className="text-sm font-bold text-ink">{review.buyerName}</p>
                        <span className="chip border-moss/25 bg-moss-soft text-moss">Verified buyer</span>
                      </div>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                        <StarRating value={review.rating} size={14} showValue />
                        <span className="font-mono text-[10.5px] uppercase tracking-wide text-muted">{formatDate(review.createdAt)}</span>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-ink/80">{review.comment}</p>
                    </div>
                  </div>

                  <Link
                    href={`/products/${review.productId}`}
                    className="group flex shrink-0 items-center gap-3 rounded-xl border border-ink/10 bg-paper/60 p-2.5 transition hover:border-ink/30 sm:w-60"
                  >
                    <SafeImage
                      src={review.productThumbnail}
                      alt={review.productName}
                      seed={review.productId}
                      wrapperClassName="h-12 w-[76px] rounded-lg border border-ink/10"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">Reviewed product</p>
                      <p className="mt-0.5 truncate text-[12.5px] font-semibold text-ink group-hover:text-accent-dark">
                        {review.productName}
                      </p>
                    </div>
                    <Eye className="h-4 w-4 shrink-0 text-muted transition group-hover:text-ink" />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-col items-center gap-2 pt-2">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
              <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                Page {meta.page} of {meta.totalPages} · showing {reviews.length} of {formatNumber(meta.total)} matching reviews
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
