"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface PaginationProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

function buildPages(page: number, totalPages: number): Array<number | "ellipsis-left" | "ellipsis-right"> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages: Array<number | "ellipsis-left" | "ellipsis-right"> = [1];
  if (page > 4) pages.push("ellipsis-left");
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (page < totalPages - 3) pages.push("ellipsis-right");
  pages.push(totalPages);
  return pages;
}

export default function Pagination({ page, totalPages, onChange, className }: PaginationProps) {
  if (totalPages <= 1) return null;
  const safePage = Math.min(Math.max(1, page), totalPages);

  return (
    <nav className={cn("flex flex-wrap items-center justify-center gap-1.5", className)} aria-label="Pagination">
      <button
        type="button"
        onClick={() => onChange(safePage - 1)}
        disabled={safePage <= 1}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-cream text-ink transition hover:border-ink hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-40"
        aria-label="Previous page"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      {buildPages(safePage, totalPages).map((item) =>
        typeof item === "number" ? (
          <button
            key={item}
            type="button"
            onClick={() => onChange(item)}
            aria-current={item === safePage ? "page" : undefined}
            className={cn(
              "inline-flex h-10 min-w-10 items-center justify-center rounded-full border px-3 font-mono text-xs font-semibold transition",
              item === safePage
                ? "border-ink bg-ink text-paper"
                : "border-ink/15 bg-cream text-ink hover:border-ink"
            )}
          >
            {item}
          </button>
        ) : (
          <span key={item} className="px-1 font-mono text-xs text-muted">
            …
          </span>
        )
      )}

      <button
        type="button"
        onClick={() => onChange(safePage + 1)}
        disabled={safePage >= totalPages}
        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-ink/15 bg-cream text-ink transition hover:border-ink hover:bg-ink hover:text-paper disabled:pointer-events-none disabled:opacity-40"
        aria-label="Next page"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </nav>
  );
}
