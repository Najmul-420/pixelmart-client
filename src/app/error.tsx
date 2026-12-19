"use client";

import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function ErrorBoundary({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  void error;

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-paper px-6 py-20 text-center">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-50" aria-hidden="true" />
      <div className="relative w-full max-w-xl">
        <span className="mx-auto mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-ink bg-ink text-lime shadow-brutal">
          <AlertTriangle className="h-7 w-7" />
        </span>
        <p className="eyebrow text-accent">Something cracked</p>
        <h1 className="mt-3 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl">
          The foundry hit an unexpected snag.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-muted">
          An unexpected error interrupted this page. Your cart, wishlist and session are safe — try again, or head back
          to the marketplace.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={() => retry()} className="btn-primary btn-lg">
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
          <Link href="/" className="btn-outline btn-lg">
            <Home className="h-4 w-4" />
            Back to home
          </Link>
        </div>
        <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
          Error 500 · PixelMart Studio
        </p>
      </div>
    </div>
  );
}
