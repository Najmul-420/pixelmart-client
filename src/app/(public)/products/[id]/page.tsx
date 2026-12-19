import { Suspense } from "react";
import type { Metadata } from "next";
import ProductDetailClient from "./ProductDetailClient";

export const metadata: Metadata = {
  title: "Asset details",
  description:
    "Inspect previews, licensing details and verified buyer reviews before purchasing a premium digital asset on PixelMart.",
};

function ProductDetailFallback() {
  return (
    <div className="container-x py-10">
      <div className="skeleton mb-6 h-4 w-64" />
      <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <div className="skeleton aspect-[16/10] w-full rounded-3xl" />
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

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<ProductDetailFallback />}>
      <ProductDetailClient />
    </Suspense>
  );
}
