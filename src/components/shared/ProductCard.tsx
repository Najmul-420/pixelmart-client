"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowLeftRight, ArrowUpRight, Check, Heart, ShoppingBag } from "lucide-react";
import { useState } from "react";
import StarRating from "./StarRating";
import { useCart } from "@/components/providers/CartProvider";
import { useCompare } from "@/components/providers/CompareProvider";
import { useWishlist } from "@/components/providers/WishlistProvider";
import type { Product } from "@/lib/types";
import { cn, formatCurrency, formatCompactNumber, imageFallback } from "@/lib/utils";

interface ProductCardProps {
  product: Product;
  className?: string;
  index?: number;
  hideCompare?: boolean;
}

/**
 * Uniform marketplace card: 16:10 thumbnail, fixed-height body, consistent actions.
 * Always stretches to the full height of its grid row (`h-full flex flex-col`).
 */
export default function ProductCard({ product, className, index = 0, hideCompare = false }: ProductCardProps) {
  const { addToCart, isInCart, openDrawer } = useCart();
  const { toggleWishlist, isWishlisted, pendingIds } = useWishlist();
  const { toggleCompare, isCompared } = useCompare();
  const [broken, setBroken] = useState(false);

  const saved = isWishlisted(product.id);
  const compared = isCompared(product.id);
  const inCart = isInCart(product.id);
  const wishPending = pendingIds.includes(product.id);
  const href = `/products/${product.id}`;

  const handleWishlist = async () => {
    await toggleWishlist(product.id, product.name);
  };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 6) * 0.05 }}
      whileHover={{ y: -5 }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-[0_1px_0_0_rgba(20,20,22,0.04)] transition-shadow duration-300 hover:border-ink/20 hover:shadow-lift",
        className
      )}
    >
      {/* 16:10 thumbnail */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-ink/8">
        <Link href={href} className="absolute inset-0 block" aria-label={`View ${product.name}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={broken ? imageFallback(product.id, product.name) : product.thumbnail}
            alt={product.name}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setBroken(true)}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
          <span className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-ink/0 to-ink/0 opacity-80" />
        </Link>

        {/* Category pill */}
        <span className="pointer-events-none absolute left-3 top-3 inline-flex max-w-[62%] items-center truncate rounded-full bg-cream/95 px-2.5 py-1 text-[10.5px] font-semibold text-ink shadow-sm backdrop-blur">
          {product.category}
        </span>

        {/* Quick actions */}
        <div className="absolute right-3 top-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={handleWishlist}
            disabled={wishPending}
            aria-label={saved ? "Remove from wishlist" : "Save to wishlist"}
            aria-pressed={saved}
            title={saved ? "Remove from wishlist" : "Save to wishlist"}
            className={cn(
              "inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur transition-all duration-200 disabled:opacity-60",
              saved
                ? "border-accent bg-accent text-white"
                : "border-ink/10 bg-cream/92 text-ink hover:border-ink hover:bg-cream"
            )}
          >
            <Heart className={cn("h-3.5 w-3.5", saved && "fill-current")} />
          </button>
          {!hideCompare && (
            <button
              type="button"
              onClick={() => toggleCompare(product.id)}
              aria-label={compared ? "Remove from compare" : "Add to compare"}
              aria-pressed={compared}
              title={compared ? "Remove from compare" : "Add to compare (up to 3)"}
              className={cn(
                "inline-flex h-8 w-8 items-center justify-center rounded-full border shadow-sm backdrop-blur transition-all duration-200",
                compared
                  ? "border-ink bg-ink text-lime"
                  : "border-ink/10 bg-cream/92 text-ink hover:border-ink hover:bg-cream"
              )}
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* File type pill */}
        <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-ink/85 px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-paper backdrop-blur">
          {product.fileType}
        </span>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-1 text-[15px] font-bold leading-snug text-ink">
            <Link href={href} className="transition-colors hover:text-accent-dark">
              {product.name}
            </Link>
          </h3>
        </div>

        <p className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-[13px] leading-5 text-muted">
          {product.shortDescription || product.description}
        </p>

        <div className="mt-3 flex items-center justify-between gap-2">
          <StarRating value={product.rating} showValue count={product.reviewCount} size={13} />
          <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-wide text-muted">
            {formatCompactNumber(product.totalSales)} sold
          </span>
        </div>

        <div className="mt-1.5 truncate text-[11.5px] text-muted">
          by <span className="font-medium text-ink/75">{product.sellerName}</span>
        </div>

        {/* Price + uniform actions */}
        <div className="mt-auto pt-4">
          <div className="mb-3 flex items-end justify-between gap-2">
            <span className="font-display text-[22px] font-extrabold leading-none tracking-tight text-ink">
              {formatCurrency(product.price)}
            </span>
            <span className="pb-0.5 font-mono text-[10px] uppercase tracking-wider text-muted">USD · instant</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                if (inCart) {
                  openDrawer();
                  return;
                }
                addToCart(product, { open: false });
              }}
              className={cn(
                "btn-sm h-9 flex-1 rounded-full",
                inCart
                  ? "inline-flex items-center justify-center gap-1.5 border border-moss/25 bg-moss-soft px-3 text-xs font-semibold text-moss transition hover:border-moss hover:bg-moss hover:text-white"
                  : "btn-primary"
              )}
            >
              {inCart ? <Check className="h-3.5 w-3.5" /> : <ShoppingBag className="h-3.5 w-3.5" />}
              {inCart ? "In cart" : "Add to cart"}
            </button>
            <Link
              href={href}
              className="btn-outline btn-sm h-9 px-3.5"
              aria-label={`View details for ${product.name}`}
            >
              View
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/** Skeleton placeholder matching ProductCard dimensions (prevents layout shift while loading). */
export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream">
      <div className="skeleton aspect-[16/10] w-full rounded-none" />
      <div className="flex flex-1 flex-col p-4">
        <div className="skeleton h-4 w-3/4" />
        <div className="skeleton mt-2.5 h-3 w-full" />
        <div className="skeleton mt-1.5 h-3 w-5/6" />
        <div className="skeleton mt-3 h-3 w-1/2" />
        <div className="skeleton mt-2 h-3 w-1/3" />
        <div className="mt-auto flex items-center justify-between pt-4">
          <div className="skeleton h-6 w-20" />
          <div className="skeleton h-3 w-16" />
        </div>
        <div className="mt-3 flex gap-2">
          <div className="skeleton h-9 flex-1 rounded-full" />
          <div className="skeleton h-9 w-[76px] rounded-full" />
        </div>
      </div>
    </div>
  );
}
