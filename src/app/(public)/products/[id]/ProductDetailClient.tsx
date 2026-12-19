"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeftRight,
  ArrowRight,
  BadgeCheck,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileArchive,
  Heart,
  Layers,
  Loader2,
  MessageSquarePlus,
  Pencil,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import toast from "react-hot-toast";
import ProductCard, { ProductCardSkeleton } from "@/components/shared/ProductCard";
import StarRating from "@/components/shared/StarRating";
import StatusBadge from "@/components/shared/StatusBadge";
import EmptyState from "@/components/shared/EmptyState";
import Modal from "@/components/shared/Modal";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { useCompare } from "@/components/providers/CompareProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { api, getErrorMessage, getErrorStatus } from "@/lib/axios";
import { confirmAction } from "@/lib/confirm";
import { downloadPurchasedAsset } from "@/lib/download";
import type { Product, ProductDetail, Review, ReviewEligibility, ReviewMeta } from "@/lib/types";
import { cn, formatCompactNumber, formatCurrency, formatDate, imageFallback, initials, timeAgo } from "@/lib/utils";

/* ---------------------------------- Star picker ---------------------------------- */

function StarPicker({
  value,
  onChange,
  size = 28,
  disabled,
}: {
  value: number;
  onChange: (value: number) => void;
  size?: number;
  disabled?: boolean;
}) {
  const [hover, setHover] = useState(0);
  const active = hover || value;
  return (
    <div className="inline-flex items-center gap-1" role="radiogroup" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star > 1 ? "s" : ""}`}
          disabled={disabled}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
          className="rounded-md p-0.5 transition-transform hover:scale-110 disabled:opacity-60"
        >
          <Star
            style={{ width: size, height: size }}
            className={cn(
              "transition-colors",
              star <= active ? "fill-gold text-gold" : "fill-transparent text-ink/20"
            )}
            strokeWidth={1.6}
          />
        </button>
      ))}
    </div>
  );
}

/* ---------------------------------- Avatar ---------------------------------- */

function Avatar({ src, name, className }: { src?: string | null; name: string; className?: string }) {
  const [broken, setBroken] = useState(false);
  if (src && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={cn("h-10 w-10 shrink-0 rounded-full border border-ink/10 object-cover", className)}
      />
    );
  }
  return (
    <span
      className={cn(
        "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink font-display text-sm font-bold text-lime",
        className
      )}
    >
      {initials(name)}
    </span>
  );
}

/* ---------------------------------- Main component ---------------------------------- */

export default function ProductDetailClient() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();

  const { user, isPending } = useAuth();
  const { addToCart, isInCart, openDrawer } = useCart();
  const { toggleWishlist, isWishlisted, pendingIds } = useWishlist();
  const { toggleCompare, isCompared } = useCompare();

  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorStatus, setErrorStatus] = useState<number | undefined>(undefined);

  const [activeImage, setActiveImage] = useState(0);
  const [brokenImages, setBrokenImages] = useState<Record<number, boolean>>({});
  const [downloading, setDownloading] = useState(false);

  // Reviews
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewMeta, setReviewMeta] = useState<ReviewMeta | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [eligibility, setEligibility] = useState<ReviewEligibility | null>(null);
  const [eligibilityLoading, setEligibilityLoading] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

  // Create form
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edit modal
  const [editReview, setEditReview] = useState<Review | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editComment, setEditComment] = useState("");
  const [editSaving, setEditSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const redirectTo = `/login?redirect=${encodeURIComponent(`/products/${id}`)}`;

  /* ---------- Loaders ---------- */

  const loadProduct = useCallback(
    async (silent = false) => {
      if (!id) return;
      if (!silent) {
        setLoading(true);
        setError(null);
        setErrorStatus(undefined);
      }
      try {
        const response = await api.get<{ data: ProductDetail }>(`/products/${id}`);
        setProduct(response.data.data);
        setActiveImage(0);
        setBrokenImages({});
        setError(null);
      } catch (err) {
        if (!silent) {
          setProduct(null);
          setError(getErrorMessage(err, "We couldn't load this asset."));
          setErrorStatus(getErrorStatus(err));
        }
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [id]
  );

  const loadReviews = useCallback(async () => {
    if (!id) return;
    setReviewsLoading(true);
    try {
      const response = await api.get<{ data: Review[]; meta: ReviewMeta }>(`/reviews/product/${id}`);
      setReviews(response.data.data ?? []);
      setReviewMeta(response.data.meta ?? null);
    } catch {
      setReviews([]);
      setReviewMeta(null);
    } finally {
      setReviewsLoading(false);
    }
  }, [id]);

  const loadEligibility = useCallback(async () => {
    if (!id || !user) {
      setEligibility(null);
      return;
    }
    setEligibilityLoading(true);
    try {
      const response = await api.get<{ data: ReviewEligibility }>(`/reviews/can-review/${id}`);
      setEligibility(response.data.data);
    } catch {
      setEligibility(null);
    } finally {
      setEligibilityLoading(false);
    }
  }, [id, user]);

  useEffect(() => {
    void loadProduct();
    void loadReviews();
    setShowAllReviews(false);
    setRating(0);
    setComment("");
  }, [loadProduct, loadReviews]);

  useEffect(() => {
    if (isPending) return;
    void loadEligibility();
  }, [isPending, loadEligibility]);

  // Related products
  const relatedCategory = product?.category ?? "";
  const [related, setRelated] = useState<Product[]>([]);
  const [relatedLoading, setRelatedLoading] = useState(false);
  useEffect(() => {
    if (!relatedCategory || !product) {
      setRelated([]);
      return;
    }
    let alive = true;
    setRelatedLoading(true);
    api
      .get<{ data: Product[] }>("/products", { params: { category: relatedCategory, limit: 4, sort: "best_selling" } })
      .then((response) => {
        if (alive) setRelated((response.data.data ?? []).filter((item) => item.id !== product.id).slice(0, 3));
      })
      .catch(() => {
        if (alive) setRelated([]);
      })
      .finally(() => {
        if (alive) setRelatedLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [relatedCategory, product]);

  /* ---------- Derived ---------- */

  const images = useMemo(() => {
    if (!product) return [] as string[];
    return Array.from(new Set([product.thumbnail, ...(product.gallery ?? [])].filter(Boolean)));
  }, [product]);

  const isOwner = Boolean(user && product && user.id === product.sellerId);
  const saved = product ? isWishlisted(product.id) : false;
  const compared = product ? isCompared(product.id) : false;
  const inCart = product ? isInCart(product.id) : false;
  const purchased = Boolean(eligibility?.purchased);
  const existingReview = eligibility?.existingReview ?? null;
  const canReview = Boolean(user && user.role === "buyer" && eligibility?.canReview && !existingReview);
  const visibleReviews = showAllReviews ? reviews : reviews.slice(0, 5);

  /* ---------- Actions ---------- */

  const goLogin = () => {
    router.push(redirectTo);
  };

  const handleBuyNow = () => {
    if (!product) return;
    if (!user) {
      // Keep the selection in the local cart so the buyer lands straight on checkout after signing in.
      if (!inCart) addToCart(product, { silent: true });
      toast("Sign in to complete your purchase.", { icon: "🔐" });
      router.push(`/login?redirect=${encodeURIComponent("/checkout")}`);
      return;
    }
    if (isOwner) {
      toast.error("You can't purchase your own asset.");
      return;
    }
    if (!purchased) {
      if (!inCart) addToCart(product, { silent: true });
      router.push("/checkout");
    } else {
      router.push("/dashboard/buyer/purchases");
    }
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (!user) {
      toast("Sign in to start your collection.", { icon: "🔐" });
      goLogin();
      return;
    }
    if (isOwner) {
      toast.error("You can't add your own asset to the cart.");
      return;
    }
    if (inCart) {
      openDrawer();
      return;
    }
    addToCart(product, { open: true });
  };

  const handleWishlist = async () => {
    if (!product) return;
    const ok = await toggleWishlist(product.id, product.name);
    if (!ok && !user) {
      /* provider already explains the guest state */
    }
  };

  const handleDownload = async () => {
    if (!product || downloading) return;
    setDownloading(true);
    try {
      await downloadPurchasedAsset(product.id, product.name);
      toast.success("Your asset file is on its way.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Download failed. Please try again."));
    } finally {
      setDownloading(false);
    }
  };

  /* ---------- Review actions ---------- */

  const refreshAfterReviewChange = async () => {
    await Promise.all([loadReviews(), loadEligibility(), loadProduct(true)]);
  };

  const handleCreateReview = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (rating < 1 || rating > 5) {
      toast.error("Please pick a star rating first.");
      return;
    }
    if (comment.trim().length < 3) {
      toast.error("Please write at least a few words about the asset.");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/reviews", { productId: id, rating, comment: comment.trim() });
      toast.success("Thanks! Your verified review is now live.");
      setRating(0);
      setComment("");
      await refreshAfterReviewChange();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not submit your review."));
    } finally {
      setSubmitting(false);
    }
  };

  const openEdit = (review: Review) => {
    setEditReview(review);
    setEditRating(review.rating);
    setEditComment(review.comment);
  };

  const handleEditSave = async () => {
    if (!editReview || editSaving) return;
    if (editComment.trim().length < 3) {
      toast.error("Please write at least a few words about the asset.");
      return;
    }
    setEditSaving(true);
    try {
      await api.patch(`/reviews/${editReview.id}`, { rating: editRating, comment: editComment.trim() });
      toast.success("Your review has been updated.");
      setEditReview(null);
      await refreshAfterReviewChange();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not update your review."));
    } finally {
      setEditSaving(false);
    }
  };

  const handleDelete = async (review: Review) => {
    const confirmed = await confirmAction({
      title: "Delete this review?",
      text: "Your rating and comment will be removed from this asset. You can write a new review later since you own the asset.",
      confirmText: "Delete review",
      danger: true,
    });
    if (!confirmed) return;
    setDeletingId(review.id);
    try {
      await api.delete(`/reviews/${review.id}`);
      toast.success("Review deleted.");
      await refreshAfterReviewChange();
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not delete your review."));
    } finally {
      setDeletingId(null);
    }
  };

  /* ---------- Render: loading ---------- */

  if (loading) {
    return (
      <div className="container-x py-8 sm:py-12">
        <div className="skeleton mb-6 h-4 w-64" />
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="skeleton aspect-[16/10] w-full rounded-3xl" />
            <div className="mt-3 flex gap-2.5">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="skeleton h-16 w-24 rounded-xl" />
              ))}
            </div>
            <div className="skeleton mt-8 h-7 w-44" />
            <div className="skeleton mt-4 h-4 w-full" />
            <div className="skeleton mt-2 h-4 w-11/12" />
            <div className="skeleton mt-2 h-4 w-3/4" />
          </div>
          <div>
            <div className="skeleton h-6 w-28 rounded-full" />
            <div className="skeleton mt-4 h-10 w-full" />
            <div className="skeleton mt-3 h-4 w-2/3" />
            <div className="skeleton mt-6 h-14 w-40" />
            <div className="skeleton mt-6 h-12 w-full rounded-full" />
            <div className="skeleton mt-3 h-12 w-full rounded-full" />
            <div className="skeleton mt-6 h-28 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  /* ---------- Render: error / not found ---------- */

  if (error || !product) {
    const notFound = errorStatus === 404 || errorStatus === 400;
    return (
      <div className="container-x py-20">
        <EmptyState
          icon={notFound ? Layers : RefreshCcw}
          title={notFound ? "This asset isn't available" : "We couldn't load this asset"}
          description={
            notFound
              ? "It may have been archived by its creator, or the link is incorrect. Explore other fresh assets from the foundry instead."
              : error ?? "Something went wrong while loading the asset. Please try again."
          }
          action={
            <>
              {!notFound && (
                <button type="button" onClick={() => void loadProduct()} className="btn-primary">
                  <RefreshCcw className="h-4 w-4" />
                  Try again
                </button>
              )}
              <Link href="/explore" className="btn-outline">
                Explore assets
              </Link>
            </>
          }
        />
      </div>
    );
  }

  const distribution = reviewMeta?.distribution ?? {};
  const maxDist = Math.max(1, ...Object.values(distribution).map((n) => Number(n) || 0));
  const displayRating = reviewMeta?.averageRating ?? product.rating;
  const displayCount = reviewMeta?.total ?? product.reviewCount;

  /* ---------- Render: page ---------- */

  return (
    <div className="bg-paper">
      {/* Breadcrumb */}
      <div className="border-b border-ink/8 bg-cream/60">
        <div className="container-x flex flex-wrap items-center gap-2 py-3.5 text-xs text-muted">
          <Link href="/" className="transition hover:text-ink">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-ink/25" />
          <Link href="/explore" className="transition hover:text-ink">
            Explore
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-ink/25" />
          <Link
            href={`/explore?category=${encodeURIComponent(product.category)}`}
            className="transition hover:text-ink"
          >
            {product.category}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-ink/25" />
          <span className="max-w-[220px] truncate font-medium text-ink sm:max-w-none">{product.name}</span>
        </div>
      </div>

      <div className="container-x py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10">
          {/* ------------- Left: gallery + details ------------- */}
          <div className="min-w-0">
            <div className="relative overflow-hidden rounded-3xl border border-ink/10 bg-ink">
              <div className="relative aspect-[16/10] w-full">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={`${product.id}-${activeImage}`}
                    src={brokenImages[activeImage] ? imageFallback(product.id, product.name) : images[activeImage] || product.thumbnail}
                    alt={`${product.name} preview ${activeImage + 1}`}
                    referrerPolicy="no-referrer"
                    initial={{ opacity: 0, scale: 1.015 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    onError={() => setBrokenImages((prev) => ({ ...prev, [activeImage]: true }))}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                </AnimatePresence>

                {images.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setActiveImage((prev) => (prev - 1 + images.length) % images.length)}
                      className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-ink/55 text-paper backdrop-blur transition hover:bg-ink"
                      aria-label="Previous image"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveImage((prev) => (prev + 1) % images.length)}
                      className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-ink/55 text-paper backdrop-blur transition hover:bg-ink"
                      aria-label="Next image"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                    <span className="absolute bottom-3 right-3 rounded-full bg-ink/75 px-2.5 py-1 font-mono text-[10.5px] font-medium text-paper backdrop-blur">
                      {activeImage + 1} / {images.length}
                    </span>
                  </>
                )}

                <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-cream/95 px-3 py-1 text-[11px] font-semibold text-ink shadow-sm backdrop-blur">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  {product.category}
                </span>
              </div>
            </div>

            {images.length > 1 && (
              <div className="no-scrollbar mt-3 flex gap-2.5 overflow-x-auto pb-1">
                {images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`Show image ${index + 1}`}
                    aria-current={index === activeImage}
                    className={cn(
                      "relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-xl border-2 bg-ink transition sm:w-28",
                      index === activeImage
                        ? "border-ink ring-2 ring-accent/50 ring-offset-2 ring-offset-paper"
                        : "border-transparent opacity-70 hover:opacity-100"
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={brokenImages[index] ? imageFallback(`${product.id}-${index}`, product.name) : src}
                      alt=""
                      referrerPolicy="no-referrer"
                      onError={() => setBrokenImages((prev) => ({ ...prev, [index]: true }))}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Description */}
            <section className="mt-9">
              <h2 className="font-display text-2xl font-bold text-ink">About this asset</h2>
              <p className="mt-4 whitespace-pre-line text-[15px] leading-relaxed text-ink/80">{product.description}</p>
            </section>

            {/* What's included */}
            {(product.whatsIncluded?.length ?? 0) > 0 && (
              <section className="mt-9 rounded-3xl border border-ink/10 bg-cream p-6">
                <h2 className="flex items-center gap-2 font-display text-xl font-bold text-ink">
                  <FileArchive className="h-5 w-5 text-accent" />
                  What&apos;s included
                </h2>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                  {product.whatsIncluded.map((item, index) => (
                    <li key={`${item}-${index}`} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/80">
                      <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-moss-soft text-moss">
                        <Check className="h-3 w-3" strokeWidth={3} />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Specs */}
            <section className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "File type", value: product.fileType || "Digital" },
                { label: "File size", value: product.fileSize || "—" },
                { label: "Category", value: product.category },
                { label: "Last updated", value: formatDate(product.updatedAt) },
              ].map((spec) => (
                <div key={spec.label} className="rounded-2xl border border-ink/10 bg-cream px-4 py-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">{spec.label}</p>
                  <p className="mt-1.5 truncate text-sm font-semibold text-ink" title={spec.value}>
                    {spec.value}
                  </p>
                </div>
              ))}
            </section>

            {(product.tags?.length ?? 0) > 0 && (
              <div className="mt-6 flex flex-wrap items-center gap-2">
                <span className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">Tags</span>
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?search=${encodeURIComponent(tag)}`}
                    className="chip transition hover:border-ink hover:bg-ink hover:text-paper"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}

            {product.demoUrl && (
              <a
                href={product.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline mt-6"
              >
                <ExternalLink className="h-4 w-4" />
                View live demo
              </a>
            )}
          </div>

          {/* ------------- Right: purchase panel ------------- */}
          <aside className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <div className="flex flex-wrap items-center gap-2">
                <Link
                  href={`/explore?category=${encodeURIComponent(product.category)}`}
                  className="chip border-ink/15 bg-white transition hover:border-ink"
                >
                  {product.category}
                </Link>
                <span className="chip border-ink/15 bg-white font-mono uppercase">{product.fileType}</span>
                {product.totalSales >= 20 && <StatusBadge status="best-seller" label="Best seller" />}
                {isOwner && <StatusBadge status="verified" label="Your asset" />}
              </div>

              <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.06] tracking-tight text-ink sm:text-4xl">
                {product.name}
              </h1>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">
                {product.shortDescription || product.description}
              </p>

              <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2">
                <a href="#reviews" className="inline-flex items-center gap-2 transition hover:opacity-80">
                  <StarRating value={displayRating} showValue count={displayCount} size={16} />
                </a>
                <span className="inline-flex items-center gap-1.5 text-[13px] text-muted">
                  <Zap className="h-3.5 w-3.5 text-accent" />
                  {formatCompactNumber(product.totalSales)} downloads
                </span>
              </div>

              {/* Price + actions */}
              <div className="mt-6 rounded-3xl border border-ink/10 bg-cream p-5 shadow-[0_1px_0_0_rgba(20,20,22,0.04)] sm:p-6">
                <div className="flex items-end justify-between gap-3">
                  <div>
                    <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">One-time purchase</p>
                    <p className="mt-1 font-display text-[2.6rem] font-extrabold leading-none tracking-tight text-ink">
                      {formatCurrency(product.price)}
                      <span className="ml-1.5 align-middle font-sans text-xs font-semibold uppercase tracking-wide text-muted">
                        USD
                      </span>
                    </p>
                  </div>
                  <div className="mb-1 flex gap-1.5">
                    <button
                      type="button"
                      onClick={handleWishlist}
                      disabled={pendingIds.includes(product.id)}
                      aria-pressed={saved}
                      aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
                      title={saved ? "Remove from wishlist" : "Save to wishlist"}
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-full border transition disabled:opacity-60",
                        saved
                          ? "border-accent bg-accent text-white"
                          : "border-ink/15 bg-white text-ink hover:border-ink"
                      )}
                    >
                      <Heart className={cn("h-4 w-4", saved && "fill-current")} />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompare(product.id)}
                      aria-pressed={compared}
                      aria-label={compared ? "Remove from compare" : "Add to compare"}
                      title={compared ? "Remove from compare" : "Add to compare (up to 3)"}
                      className={cn(
                        "inline-flex h-10 w-10 items-center justify-center rounded-full border transition",
                        compared
                          ? "border-ink bg-ink text-lime"
                          : "border-ink/15 bg-white text-ink hover:border-ink"
                      )}
                    >
                      <ArrowLeftRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {purchased && !isOwner ? (
                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center gap-2 rounded-2xl border border-moss/25 bg-moss-soft px-4 py-3 text-sm font-medium text-moss">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      You own this asset — it&apos;s in your library.
                    </div>
                    <button type="button" onClick={handleDownload} disabled={downloading} className="btn-primary btn-lg w-full">
                      {downloading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                      {downloading ? "Preparing download…" : "Download asset"}
                    </button>
                    <Link href="/dashboard/buyer/purchases" className="btn-outline w-full">
                      Open my library
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : isOwner ? (
                  <div className="mt-5 space-y-2.5">
                    <div className="flex items-center gap-2 rounded-2xl border border-violet/25 bg-violet-soft px-4 py-3 text-sm font-medium text-violet">
                      <ShieldCheck className="h-4 w-4 shrink-0" />
                      This is your own asset. Manage it from your seller dashboard.
                    </div>
                    <Link href="/dashboard/seller/products" className="btn-primary btn-lg w-full">
                      Manage in dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                ) : (
                  <div className="mt-5 space-y-2.5">
                    <button type="button" onClick={handleBuyNow} className="btn-accent btn-lg w-full">
                      <Zap className="h-4 w-4" />
                      Buy now
                      <ArrowRight className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className={cn(
                        "w-full",
                        inCart
                          ? "inline-flex items-center justify-center gap-2 rounded-full border border-moss/25 bg-moss-soft px-5 py-3 text-sm font-semibold text-moss transition hover:border-moss hover:bg-moss hover:text-white"
                          : "btn-outline"
                      )}
                    >
                      {inCart ? <Check className="h-4 w-4" /> : <ShoppingBag className="h-4 w-4" />}
                      {inCart ? "In cart — open cart" : "Add to cart"}
                    </button>
                  </div>
                )}

                <ul className="mt-5 space-y-2 border-t border-ink/8 pt-4 text-[13px] text-muted">
                  <li className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 shrink-0 text-moss" />
                    Secure Stripe checkout — card details never touch our servers
                  </li>
                  <li className="flex items-center gap-2">
                    <Download className="h-4 w-4 shrink-0 text-moss" />
                    Instant download unlocked right after payment
                  </li>
                  <li className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-moss" />
                    Verified purchase required to leave a review
                  </li>
                </ul>
              </div>

              {/* Seller card */}
              <div className="mt-4 rounded-3xl border border-ink/10 bg-cream p-5">
                <p className="font-mono text-[10.5px] uppercase tracking-[0.2em] text-muted">Created by</p>
                <div className="mt-3 flex items-start gap-3.5">
                  <Avatar src={product.seller?.image ?? product.sellerAvatar} name={product.seller?.name ?? product.sellerName} className="h-12 w-12 text-base" />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-display text-lg font-bold text-ink">
                        {product.seller?.name ?? product.sellerName}
                      </p>
                      {(product.seller?.isVerifiedSeller ?? false) && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-moss/25 bg-moss-soft px-2 py-0.5 text-[10.5px] font-semibold text-moss">
                          <BadgeCheck className="h-3.5 w-3.5" />
                          Verified
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted">
                      {product.seller?.bio?.trim() || "Independent creator shipping premium digital assets on PixelMart."}
                    </p>
                    {product.seller?.memberSince && (
                      <p className="mt-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted">
                        Selling since {formatDate(product.seller.memberSince, { month: "short", year: "numeric" })}
                      </p>
                    )}
                  </div>
                </div>
                <Link
                  href={`/explore?search=${encodeURIComponent(product.seller?.name ?? product.sellerName)}`}
                  className="btn-outline btn-sm mt-4 w-full"
                >
                  More from this creator
                </Link>
              </div>
            </div>
          </aside>
        </div>

        {/* ------------- Reviews ------------- */}
        <section id="reviews" className="mt-16 scroll-mt-24 border-t border-ink/10 pt-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="eyebrow flex items-center gap-2 text-accent">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                Verified buyer reviews
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold text-ink">
                What buyers are saying
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
                Every review comes from a verified purchase. We never allow self-reviews or unverified feedback.
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-8 lg:grid-cols-[340px_1fr]">
            {/* Summary + form */}
            <div className="space-y-5">
              <div className="rounded-3xl border border-ink/10 bg-cream p-6">
                <div className="flex items-end gap-3">
                  <span className="font-display text-6xl font-extrabold leading-none tracking-tight text-ink">
                    {displayRating > 0 ? displayRating.toFixed(1) : "—"}
                  </span>
                  <div className="pb-1.5">
                    <StarRating value={displayRating} size={18} />
                    <p className="mt-1 text-xs text-muted">
                      Based on {displayCount} verified {displayCount === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-2">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = Number(distribution[String(star)] ?? 0);
                    const width = Math.round((count / maxDist) * 100);
                    return (
                      <div key={star} className="flex items-center gap-2.5 text-xs">
                        <span className="inline-flex w-8 items-center gap-1 font-mono text-[11px] text-muted">
                          {star}
                          <Star className="h-3 w-3 fill-gold text-gold" />
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-ink/8">
                          <motion.div
                            initial={{ width: 0 }}
                            whileInView={{ width: `${width}%` }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="h-full rounded-full bg-gold"
                          />
                        </div>
                        <span className="w-6 text-right font-mono text-[11px] text-muted">{count}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Review composer / eligibility states */}
              <div className="rounded-3xl border border-ink/10 bg-cream p-6">
                {isPending || (user && eligibilityLoading && !eligibility) ? (
                  <div className="space-y-3">
                    <div className="skeleton h-4 w-32" />
                    <div className="skeleton h-8 w-40" />
                    <div className="skeleton h-24 w-full" />
                  </div>
                ) : !user ? (
                  <div className="text-center sm:text-left">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-lime">
                      <MessageSquarePlus className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-ink">Bought this asset?</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      Sign in to leave a verified review and help other creators choose with confidence.
                    </p>
                    <button type="button" onClick={goLogin} className="btn-primary btn-sm mt-4 w-full">
                      Sign in to review
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : existingReview ? (
                  <div>
                    <div className="flex items-center gap-2 text-moss">
                      <CheckCircle2 className="h-5 w-5" />
                      <h3 className="font-display text-lg font-bold text-ink">Your review is live</h3>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      You reviewed this asset {timeAgo(existingReview.updatedAt)}. You can edit or delete your review
                      at any time.
                    </p>
                    <div className="mt-3 rounded-2xl border border-ink/10 bg-white p-3.5">
                      <StarRating value={existingReview.rating} size={14} showValue />
                      <p className="mt-1.5 line-clamp-3 text-[13px] leading-relaxed text-ink/75">{existingReview.comment}</p>
                    </div>
                    <div className="mt-3 flex gap-2">
                      <button type="button" onClick={() => openEdit(existingReview)} className="btn-outline btn-sm flex-1">
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(existingReview)}
                        disabled={deletingId === existingReview.id}
                        className="btn-danger btn-sm flex-1 justify-center"
                      >
                        {deletingId === existingReview.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                        Delete
                      </button>
                    </div>
                  </div>
                ) : canReview ? (
                  <form onSubmit={handleCreateReview}>
                    <h3 className="font-display text-lg font-bold text-ink">Write a verified review</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      You purchased this asset — share how it worked out for you.
                    </p>
                    <div className="mt-4">
                      <span className="label">Your rating</span>
                      <StarPicker value={rating} onChange={setRating} disabled={submitting} />
                      {rating > 0 && (
                        <span className="ml-2 align-middle text-xs font-medium text-muted">
                          {["", "Poor", "Fair", "Good", "Great", "Outstanding"][rating]}
                        </span>
                      )}
                    </div>
                    <div className="mt-4">
                      <label htmlFor="review-comment" className="label">
                        Your review
                      </label>
                      <textarea
                        id="review-comment"
                        value={comment}
                        onChange={(event) => setComment(event.target.value)}
                        maxLength={1500}
                        placeholder="What did you build with it? How was the quality and documentation?"
                        className="textarea min-h-[110px]"
                        disabled={submitting}
                      />
                      <div className="mt-1 flex justify-between text-[11px] text-muted">
                        <span>Minimum 3 characters</span>
                        <span className="font-mono">{comment.length}/1500</span>
                      </div>
                    </div>
                    <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full">
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Publishing…
                        </>
                      ) : (
                        <>
                          <MessageSquarePlus className="h-4 w-4" />
                          Publish review
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <div>
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-lime">
                      <ShieldCheck className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 font-display text-lg font-bold text-ink">
                      {eligibility?.isOwnProduct ? "This is your asset" : "Verified buyers only"}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {eligibility?.isOwnProduct
                        ? "Creators can't review their own products. Buyer feedback will appear here once your asset is purchased."
                        : user.role === "buyer"
                          ? "Only buyers with a paid order for this asset can leave a review. Once your payment is confirmed, the review form unlocks here."
                          : "Reviews can only be written from buyer accounts with a verified purchase."}
                    </p>
                    {eligibility?.isOwnProduct && (
                      <Link href="/dashboard/seller/reviews" className="btn-outline btn-sm mt-4 w-full">
                        View all seller reviews
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Review list */}
            <div className="min-w-0">
              {reviewsLoading ? (
                <div className="space-y-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
                      <div className="flex items-center gap-3">
                        <div className="skeleton h-10 w-10 rounded-full" />
                        <div className="flex-1 space-y-2">
                          <div className="skeleton h-3.5 w-36" />
                          <div className="skeleton h-3 w-24" />
                        </div>
                      </div>
                      <div className="skeleton mt-4 h-3 w-full" />
                      <div className="skeleton mt-2 h-3 w-4/5" />
                    </div>
                  ))}
                </div>
              ) : reviews.length === 0 ? (
                <EmptyState
                  icon={MessageSquarePlus}
                  title="No reviews yet"
                  description="Be the first verified buyer to share how this asset performed. Your feedback helps the whole creative community."
                />
              ) : (
                <>
                  <div className="space-y-4">
                    {visibleReviews.map((review, index) => {
                      const mine = Boolean(user && review.buyerId === user.id);
                      return (
                        <motion.article
                          key={review.id}
                          initial={{ opacity: 0, y: 14 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true, margin: "-40px" }}
                          transition={{ duration: 0.4, delay: Math.min(index, 5) * 0.04 }}
                          className={cn(
                            "rounded-2xl border p-5",
                            mine ? "border-accent/30 bg-accent-soft/40" : "border-ink/10 bg-cream"
                          )}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-center gap-3">
                              <Avatar src={review.buyerAvatar} name={review.buyerName} className="h-10 w-10 text-xs" />
                              <div className="min-w-0">
                                <p className="flex flex-wrap items-center gap-2 text-sm font-bold text-ink">
                                  <span className="truncate">{review.buyerName}</span>
                                  {mine && (
                                    <span className="rounded-full bg-accent px-2 py-0.5 text-[10px] font-semibold text-white">
                                      You
                                    </span>
                                  )}
                                </p>
                                <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11.5px] text-muted">
                                  <StarRating value={review.rating} size={12} />
                                  <span className="inline-flex items-center gap-1 text-moss">
                                    <BadgeCheck className="h-3.5 w-3.5" />
                                    Verified purchase
                                  </span>
                                  <span>· {timeAgo(review.createdAt)}</span>
                                </div>
                              </div>
                            </div>

                            {mine && (
                              <div className="flex shrink-0 gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEdit(review)}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-ink/12 bg-white text-ink transition hover:border-ink"
                                  aria-label="Edit your review"
                                  title="Edit review"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDelete(review)}
                                  disabled={deletingId === review.id}
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-rose/25 bg-rose-soft text-[#a62642] transition hover:border-[#a62642] disabled:opacity-60"
                                  aria-label="Delete your review"
                                  title="Delete review"
                                >
                                  {deletingId === review.id ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Trash2 className="h-3.5 w-3.5" />
                                  )}
                                </button>
                              </div>
                            )}
                          </div>
                          <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-ink/80">{review.comment}</p>
                          {review.updatedAt && review.updatedAt !== review.createdAt && (
                            <p className="mt-2.5 font-mono text-[10px] uppercase tracking-wide text-muted">
                              Edited {timeAgo(review.updatedAt)}
                            </p>
                          )}
                        </motion.article>
                      );
                    })}
                  </div>

                  {reviews.length > 5 && (
                    <div className="mt-5 text-center">
                      <button type="button" onClick={() => setShowAllReviews((prev) => !prev)} className="btn-outline btn-sm">
                        {showAllReviews ? "Show fewer reviews" : `Show all ${reviews.length} reviews`}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        {/* ------------- Related ------------- */}
        {(relatedLoading || related.length > 0) && (
          <section className="mt-16 border-t border-ink/10 pt-12">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow flex items-center gap-2 text-accent">
                  <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                  Keep exploring
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold text-ink">More in {product.category}</h2>
              </div>
              <Link href={`/explore?category=${encodeURIComponent(product.category)}`} className="btn-outline btn-sm">
                View all
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {relatedLoading && related.length === 0
                ? Array.from({ length: 3 }).map((_, i) => <ProductCardSkeleton key={i} />)
                : related.map((item, index) => <ProductCard key={item.id} product={item} index={index} />)}
            </div>
          </section>
        )}
      </div>

      {/* Edit review modal */}
      <Modal
        open={Boolean(editReview)}
        onClose={() => (editSaving ? undefined : setEditReview(null))}
        title="Edit your review"
        description="Update your rating or comment. Changes appear immediately."
        size="md"
        footer={
          <>
            <button type="button" onClick={() => setEditReview(null)} disabled={editSaving} className="btn-outline">
              Cancel
            </button>
            <button type="button" onClick={handleEditSave} disabled={editSaving} className="btn-primary">
              {editSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {editSaving ? "Saving…" : "Save changes"}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <span className="label">Rating</span>
            <StarPicker value={editRating} onChange={setEditRating} disabled={editSaving} />
          </div>
          <div>
            <label htmlFor="edit-review-comment" className="label">
              Review
            </label>
            <textarea
              id="edit-review-comment"
              value={editComment}
              onChange={(event) => setEditComment(event.target.value)}
              maxLength={1500}
              className="textarea min-h-[130px]"
              disabled={editSaving}
            />
            <div className="mt-1 flex justify-between text-[11px] text-muted">
              <span>Minimum 3 characters</span>
              <span className="font-mono">{editComment.length}/1500</span>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
}
