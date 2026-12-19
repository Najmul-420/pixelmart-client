"use client";

import { AlertTriangle, Check, Copy, Loader2, RefreshCw } from "lucide-react";
import { useState, type ReactNode } from "react";
import { cn, imageFallback, initials } from "@/lib/utils";

/* --------------------------------- Panel --------------------------------- */

interface PanelProps {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  padded?: boolean;
}

/** Framed content panel matching the ChartCard surface (moved here to avoid importing Recharts in light pages). */
export function Panel({ title, description, action, children, className, bodyClassName, padded = true }: PanelProps) {
  const hasHeader = Boolean(title || description || action);
  return (
    <section
      className={cn(
        "flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream shadow-[0_1px_0_0_rgba(20,20,22,0.03)]",
        className
      )}
    >
      {hasHeader && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-ink/8 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {title && <h3 className="text-base font-bold leading-tight text-ink sm:text-[17px]">{title}</h3>}
            {description && <p className="mt-1 text-xs leading-relaxed text-muted sm:text-[13px]">{description}</p>}
          </div>
          {action && <div className="flex shrink-0 flex-wrap items-center gap-2">{action}</div>}
        </header>
      )}
      <div className={cn("flex-1", padded && "px-5 py-4 sm:px-6 sm:py-5", bodyClassName)}>{children}</div>
    </section>
  );
}

/* -------------------------------- Loaders -------------------------------- */

/** Inline spinner with label for panel-level loading states. */
export function DashLoader({ label = "Loading…", className }: { label?: string; className?: string }) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-3 py-16 text-center", className)}>
      <Loader2 className="h-6 w-6 animate-spin text-accent" />
      <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">{label}</p>
    </div>
  );
}

/** Full-height loader used by the dashboard shell while auth is resolving. */
export function FullScreenLoader({ label = "Preparing your workspace…" }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper px-6 text-center">
      <span className="relative inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-lime">
        <Loader2 className="h-6 w-6 animate-spin" />
      </span>
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">{label}</p>
    </div>
  );
}

/** Skeleton grid for cards/lists while data loads. */
export function CardSkeletons({ count = 6, className }: { count?: number; className?: string }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2 xl:grid-cols-3", className)} aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
          <div className="skeleton h-4 w-2/3" />
          <div className="skeleton mt-3 h-3 w-full" />
          <div className="skeleton mt-2 h-3 w-4/5" />
          <div className="skeleton mt-5 h-9 w-28 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/* --------------------------------- Errors -------------------------------- */

interface DashErrorProps {
  message: string;
  onRetry?: () => void;
  title?: string;
  className?: string;
}

/** Inline error state with optional retry button. */
export function DashError({ message, onRetry, title = "We couldn't load this data", className }: DashErrorProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-start gap-3 rounded-2xl border border-rose/25 bg-rose-soft/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between",
        className
      )}
    >
      <div className="flex items-start gap-3">
        <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/70 text-[#a62642]">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <div>
          <p className="text-sm font-bold text-[#7c1d31]">{title}</p>
          <p className="mt-0.5 text-[13px] leading-relaxed text-[#8f2a3d]">{message}</p>
        </div>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline btn-sm shrink-0 bg-cream">
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
      )}
    </div>
  );
}

/* --------------------------------- Avatars -------------------------------- */

interface UserAvatarProps {
  name?: string | null;
  image?: string | null;
  size?: "xs" | "sm" | "md" | "lg";
  className?: string;
}

const AVATAR_SIZES: Record<NonNullable<UserAvatarProps["size"]>, string> = {
  xs: "h-7 w-7 text-[9px]",
  sm: "h-9 w-9 text-[10.5px]",
  md: "h-11 w-11 text-xs",
  lg: "h-16 w-16 text-base",
};

/** Round user avatar with graceful initials fallback when the image is missing or broken. */
export function UserAvatar({ name, image, size = "sm", className }: UserAvatarProps) {
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(image) && !broken;
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full border border-ink/10 bg-ink font-display font-bold text-lime",
        AVATAR_SIZES[size],
        className
      )}
      aria-hidden="true"
    >
      {showImage ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={image as string}
          alt=""
          referrerPolicy="no-referrer"
          onError={() => setBroken(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        initials(name)
      )}
    </span>
  );
}

/* -------------------------------- SafeImage ------------------------------- */

interface SafeImageProps {
  src?: string | null;
  alt: string;
  seed?: string;
  className?: string;
  wrapperClassName?: string;
}

/** Thumbnail with the shared PixelMart fallback when the remote image fails to load. */
export function SafeImage({ src, alt, seed, className, wrapperClassName }: SafeImageProps) {
  const [broken, setBroken] = useState(false);
  const resolved = !src || broken ? imageFallback(seed || alt, alt) : src;
  return (
    <span className={cn("relative block shrink-0 overflow-hidden bg-ink/8", wrapperClassName)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={resolved}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        onError={() => setBroken(true)}
        className={cn("h-full w-full object-cover", className)}
      />
    </span>
  );
}

/* ------------------------------- Copy button ------------------------------ */

/** Small monospace copy-to-clipboard chip used for transaction / session IDs. */
export function CopyButton({ value, label = "Copy", className }: { value: string; label?: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* clipboard unavailable — ignore */
    }
  };

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-ink/12 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-muted transition hover:border-ink hover:text-ink",
        className
      )}
      title={value}
    >
      {copied ? <Check className="h-3 w-3 text-moss" /> : <Copy className="h-3 w-3" />}
      {copied ? "Copied" : label}
    </button>
  );
}

/* ------------------------------ Filter pills ------------------------------ */

export interface FilterOption {
  value: string;
  label: string;
  count?: number;
}

interface FilterPillsProps {
  options: FilterOption[];
  value: string;
  onChange: (value: string) => void;
  className?: string;
  ariaLabel?: string;
}

/** Horizontal scrollable pill tabs used for status / rating filters. */
export function FilterPills({ options, value, onChange, className, ariaLabel = "Filter" }: FilterPillsProps) {
  return (
    <div className={cn("no-scrollbar flex items-center gap-2 overflow-x-auto pb-0.5", className)} role="tablist" aria-label={ariaLabel}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value || "all"}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition",
              active
                ? "border-ink bg-ink text-paper"
                : "border-ink/12 bg-cream text-ink/70 hover:border-ink/40 hover:text-ink"
            )}
          >
            {option.label}
            {typeof option.count === "number" && (
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none",
                  active ? "bg-lime text-ink" : "bg-ink/8 text-muted"
                )}
              >
                {option.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
