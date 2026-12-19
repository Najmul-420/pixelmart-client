import { Suspense } from "react";
import type { Metadata } from "next";
import ExploreClient from "./ExploreClient";
import { ProductCardSkeleton } from "@/components/shared/ProductCard";

export const metadata: Metadata = {
  title: "Explore digital assets",
  description:
    "Search, filter and sort premium UI kits, icons, fonts, 3D, templates, code and audio assets from independent creators on PixelMart.",
};

function ExploreFallback() {
  return (
    <div className="bg-paper">
      <div className="border-b border-ink/10 bg-ink py-14">
        <div className="container-x space-y-4">
          <div className="skeleton h-3 w-36 bg-paper/10" />
          <div className="skeleton h-12 w-full max-w-lg bg-paper/10" />
          <div className="skeleton h-4 w-full max-w-md bg-paper/10" />
        </div>
      </div>
      <div className="container-x grid grid-cols-1 gap-5 py-10 sm:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense fallback={<ExploreFallback />}>
      <ExploreClient />
    </Suspense>
  );
}
