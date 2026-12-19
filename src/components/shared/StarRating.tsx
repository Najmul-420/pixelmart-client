import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface StarRatingProps {
  value: number;
  size?: number;
  showValue?: boolean;
  count?: number;
  className?: string;
  tone?: "light" | "dark";
}

export default function StarRating({ value, size = 14, showValue = false, count, className, tone = "dark" }: StarRatingProps) {
  const safe = Math.max(0, Math.min(5, Number(value) || 0));
  const percent = (safe / 5) * 100;

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)} aria-label={`Rated ${safe.toFixed(1)} out of 5`}>
      <span className="relative inline-flex" style={{ lineHeight: 0 }}>
        <span className="inline-flex gap-0.5">
          {[0, 1, 2, 3, 4].map((i) => (
            <Star
              key={i}
              style={{ width: size, height: size }}
              className={tone === "light" ? "text-paper/25" : "text-ink/15"}
              strokeWidth={1.5}
            />
          ))}
        </span>
        <span className="absolute inset-0 inline-flex gap-0.5 overflow-hidden" style={{ width: `${percent}%` }}>
          {[0, 1, 2, 3, 4].map((i) => (
            <Star
              key={i}
              style={{ width: size, height: size }}
              className="shrink-0 fill-gold text-gold"
              strokeWidth={1.5}
            />
          ))}
        </span>
      </span>
      {showValue && (
        <span
          className={cn(
            "font-mono text-[11px] font-medium",
            tone === "light" ? "text-paper/80" : "text-ink/75"
          )}
        >
          {safe > 0 ? safe.toFixed(1) : "New"}
          {typeof count === "number" && count > 0 ? ` (${count})` : ""}
        </span>
      )}
    </span>
  );
}
