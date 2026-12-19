import Link from "next/link";
import { cn } from "@/lib/utils";

interface LogoProps {
  tone?: "dark" | "light";
  compact?: boolean;
  href?: string | null;
  className?: string;
}

/** Bespoke PixelMart mark — a foundry tile with a pixel spark. */
export default function Logo({ tone = "dark", compact = false, href = "/", className }: LogoProps) {
  const light = tone === "light";
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] transition-transform duration-300 group-hover:-rotate-6",
          light ? "bg-cream" : "bg-ink"
        )}
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none">
          <rect x="3" y="3" width="9" height="9" rx="2.2" fill="#FF4D24" />
          <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" fill={light ? "var(--color-ink)" : "var(--color-paper)"} />
          <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" fill={light ? "var(--color-ink)" : "var(--color-paper)"} opacity="0.55" />
          <rect x="12" y="12" width="9" height="9" rx="2.2" fill="#C9F24C" />
        </svg>
      </span>
      {!compact && (
        <span
          className={cn(
            "font-display text-[22px] font-extrabold leading-none tracking-[-0.04em]",
            light ? "text-cream" : "text-ink"
          )}
        >
          Pixel<span className={light ? "text-accent" : "text-accent"}>Mart</span>
        </span>
      )}
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="group inline-flex items-center" aria-label="PixelMart home">
      {content}
    </Link>
  );
}
