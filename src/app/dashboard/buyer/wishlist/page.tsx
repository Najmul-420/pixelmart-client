"use client";

import Link from "next/link";
import { Compass, Heart, RefreshCw } from "lucide-react";
import { useMemo } from "react";
import { DashError } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import ProductCard, { ProductCardSkeleton } from "@/components/shared/ProductCard";
import { useWishlist } from "@/components/providers/WishlistProvider";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { Product } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

export default function BuyerWishlistPage() {
  const { ids } = useWishlist();
  const { data, loading, error, reload } = useApiData<Product[]>(() => apiGet<Product[]>("/users/wishlist"), []);

  // Keep the grid in sync with the provider so un-hearting a card removes it immediately.
  const products = useMemo(() => (data ?? []).filter((p) => ids.includes(p.id)), [data, ids]);
  const totalValue = useMemo(() => products.reduce((sum, p) => sum + Number(p.price || 0), 0), [products]);

  // If the provider restored a wishlist id that isn't in the fetched snapshot yet (e.g. added in another tab), refetch.
  const missingFromSnapshot = !loading && !error && ids.some((id) => !(data ?? []).some((p) => p.id === id));

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-4">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-rose-soft text-[#a62642]">
            <Heart className="h-5 w-5" />
          </span>
          <div>
            <p className="text-sm font-bold text-ink">
              {loading ? "Loading your saved assets…" : `${products.length} saved ${products.length === 1 ? "asset" : "assets"}`}
            </p>
            <p className="mt-0.5 text-xs text-muted">
              {loading
                ? "Synced with your PixelMart account"
                : `Combined value ${formatCurrency(totalValue)} · priced in USD with instant delivery after purchase`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link href="/explore" className="btn-primary btn-sm">
            <Compass className="h-3.5 w-3.5" />
            Explore more
          </Link>
        </div>
      </div>

      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading || (missingFromSnapshot && products.length === 0) ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : products.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart on any asset in Explore to save it here. Wishlisted items sync to your account across every device."
          action={
            <Link href="/explore" className="btn-primary">
              <Compass className="h-4 w-4" />
              Browse the catalog
            </Link>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {products.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>
      )}
    </div>
  );
}
