"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Pencil, RefreshCw, Star, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { DashError, SafeImage } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Modal from "@/components/shared/Modal";
import StarRating from "@/components/shared/StarRating";
import { api, getErrorMessage } from "@/lib/axios";
import { confirmAction } from "@/lib/confirm";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { Review } from "@/lib/types";
import { cn, formatDate, formatDateTime } from "@/lib/utils";

function StarPicker({ value, onChange, size = 26 }: { value: number; onChange: (value: number) => void; size?: number }) {
  return (
    <div className="inline-flex items-center gap-1.5" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          onClick={() => onChange(star)}
          className="rounded-lg p-0.5 transition hover:scale-110"
        >
          <Star
            style={{ width: size, height: size }}
            className={cn("transition-colors", star <= value ? "fill-gold text-gold" : "fill-transparent text-ink/20")}
            strokeWidth={1.6}
          />
        </button>
      ))}
    </div>
  );
}

export default function BuyerReviewsPage() {
  const { data, loading, error, reload, setData } = useApiData<Review[]>(() => apiGet<Review[]>("/reviews/my-reviews"), []);
  const reviews = useMemo(() => data ?? [], [data]);

  const [editing, setEditing] = useState<Review | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const average = reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  const openEdit = (review: Review) => {
    setEditing(review);
    setRating(review.rating);
    setComment(review.comment);
  };

  const closeEdit = () => {
    if (saving) return;
    setEditing(null);
  };

  const handleSave = async () => {
    if (!editing) return;
    const trimmed = comment.trim();
    if (trimmed.length < 3) {
      toast.error("Please write at least 3 characters.");
      return;
    }
    if (trimmed.length > 1500) {
      toast.error("Reviews can be at most 1500 characters.");
      return;
    }
    setSaving(true);
    try {
      const res = await api.patch<{ data: Review }>(`/reviews/${editing.id}`, { rating, comment: trimmed });
      const updated = res.data.data;
      setData((prev) => (prev ?? []).map((r) => (r.id === editing.id ? { ...r, ...updated } : r)));
      toast.success("Review updated.");
      setEditing(null);
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update your review."));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (review: Review) => {
    const ok = await confirmAction({
      title: "Delete this review?",
      text: `Your ${review.rating}-star review for “${review.productName}” will be permanently removed.`,
      confirmText: "Delete review",
      danger: true,
    });
    if (!ok) return;
    setDeletingId(review.id);
    try {
      await api.delete(`/reviews/${review.id}`);
      setData((prev) => (prev ?? []).filter((r) => r.id !== review.id));
      toast.success("Review deleted.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete your review."));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary strip */}
      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gold-soft text-[#8a6208]">
            <Star className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">
              {loading ? "Loading your reviews…" : `${reviews.length} verified ${reviews.length === 1 ? "review" : "reviews"}`}
            </p>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted">
              {reviews.length > 0 ? (
                <>
                  <StarRating value={average} size={13} showValue />
                  <span>· average rating you&apos;ve given</span>
                </>
              ) : (
                <span>Reviews can be written on any asset you&apos;ve purchased.</span>
              )}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link href="/dashboard/buyer/purchases" className="btn-primary btn-sm">
            My purchases
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex gap-4">
                <div className="skeleton h-[64px] w-24 rounded-xl" />
                <div className="flex-1">
                  <div className="skeleton h-4 w-1/2" />
                  <div className="skeleton mt-2 h-3 w-28" />
                  <div className="skeleton mt-3 h-3 w-full" />
                  <div className="skeleton mt-1.5 h-3 w-4/5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <EmptyState
          icon={Star}
          title="You haven't written any reviews yet"
          description="Share how an asset worked out for your project. Only verified buyers can review, and your feedback helps other creators choose with confidence."
          action={
            <Link href="/dashboard/buyer/purchases" className="btn-primary">
              View my purchases
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          {reviews.map((review, index) => {
            const busy = deletingId === review.id;
            const edited = review.updatedAt && review.updatedAt !== review.createdAt;
            return (
              <motion.article
                key={review.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                className="rounded-2xl border border-ink/10 bg-cream p-5 sm:p-6"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                  <Link href={`/products/${review.productId}`} className="group block shrink-0">
                    <SafeImage
                      src={review.productThumbnail}
                      alt={review.productName}
                      seed={review.productId}
                      wrapperClassName="aspect-[16/10] w-full rounded-xl border border-ink/10 sm:h-[64px] sm:w-24"
                      className="transition-transform duration-500 group-hover:scale-105"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${review.productId}`}
                          className="block truncate text-[15px] font-bold text-ink transition hover:text-accent-dark"
                        >
                          {review.productName}
                        </Link>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2.5">
                          <StarRating value={review.rating} size={14} showValue />
                          <span className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                            {formatDate(review.createdAt)}
                            {edited ? " · edited" : ""}
                          </span>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(review)}
                          disabled={busy}
                          className="btn-outline btn-sm"
                          aria-label={`Edit review for ${review.productName}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(review)}
                          disabled={busy}
                          className="btn-danger"
                          aria-label={`Delete review for ${review.productName}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {busy ? "Deleting…" : "Delete"}
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 whitespace-pre-line text-[14px] leading-relaxed text-ink/80">{review.comment}</p>
                    <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                      Verified purchase{review.orderId ? ` · Order ${review.orderId.slice(-6).toUpperCase()}` : ""}
                    </p>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}

      {/* Edit modal */}
      <Modal
        open={Boolean(editing)}
        onClose={closeEdit}
        title="Edit your review"
        description={editing ? `Update your feedback for “${editing.productName}”.` : undefined}
        footer={
          <>
            <button type="button" onClick={closeEdit} disabled={saving} className="btn-outline btn-sm">
              Cancel
            </button>
            <button type="button" onClick={() => void handleSave()} disabled={saving} className="btn-primary btn-sm">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </>
        }
      >
        <div className="space-y-5">
          <div>
            <span className="label">Rating</span>
            <StarPicker value={rating} onChange={setRating} />
          </div>
          <div>
            <label htmlFor="edit-review-comment" className="label">
              Your review
            </label>
            <textarea
              id="edit-review-comment"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              rows={6}
              maxLength={1500}
              className="textarea"
              placeholder="What did you like? How did you use it?"
            />
            <p className="mt-1.5 text-right font-mono text-[10.5px] text-muted">{comment.length}/1500</p>
          </div>
          {editing && (
            <p className="rounded-xl border border-ink/10 bg-paper px-3.5 py-2.5 text-xs text-muted">
              Originally published {formatDateTime(editing.createdAt)}
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
