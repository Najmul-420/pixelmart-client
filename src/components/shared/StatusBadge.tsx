import { cn } from "@/lib/utils";

type Tone = "neutral" | "gold" | "moss" | "rose" | "violet" | "sky" | "accent" | "ink";

const TONE_CLASSES: Record<Tone, string> = {
  neutral: "border-ink/12 bg-ink/5 text-ink/75",
  gold: "border-gold/30 bg-gold-soft text-[#8a6208]",
  moss: "border-moss/25 bg-moss-soft text-moss",
  rose: "border-rose/25 bg-rose-soft text-[#a62642]",
  violet: "border-violet/25 bg-violet-soft text-violet",
  sky: "border-sky/25 bg-sky-soft text-sky",
  accent: "border-accent/30 bg-accent-soft text-accent-dark",
  ink: "border-ink bg-ink text-paper",
};

const DOT_CLASSES: Record<Tone, string> = {
  neutral: "bg-ink/45",
  gold: "bg-gold",
  moss: "bg-moss",
  rose: "bg-rose",
  violet: "bg-violet",
  sky: "bg-sky",
  accent: "bg-accent",
  ink: "bg-lime",
};

const STATUS_MAP: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "gold" },
  approved: { label: "Approved", tone: "moss" },
  rejected: { label: "Rejected", tone: "rose" },
  archived: { label: "Archived", tone: "neutral" },
  paid: { label: "Paid", tone: "moss" },
  failed: { label: "Failed", tone: "rose" },
  cancelled: { label: "Cancelled", tone: "neutral" },
  refunded: { label: "Refunded", tone: "violet" },
  completed: { label: "Completed", tone: "moss" },
  active: { label: "Active", tone: "moss" },
  inactive: { label: "Inactive", tone: "neutral" },
  expired: { label: "Expired", tone: "rose" },
  exhausted: { label: "Limit reached", tone: "gold" },
  blocked: { label: "Blocked", tone: "rose" },
  buyer: { label: "Buyer", tone: "sky" },
  seller: { label: "Seller", tone: "violet" },
  admin: { label: "Admin", tone: "ink" },
};

const CUSTOM: Record<string, { label: string; tone: Tone }> = {
  verified: { label: "Verified creator", tone: "moss" },
  "pending-review": { label: "In review", tone: "gold" },
  "best-seller": { label: "Best seller", tone: "accent" },
  new: { label: "New", tone: "sky" },
  featured: { label: "Featured", tone: "accent" },
  gemini: { label: "Gemini AI", tone: "violet" },
  fallback: { label: "Smart match", tone: "sky" },
  catalog: { label: "Catalog", tone: "neutral" },
};

interface StatusBadgeProps {
  status: string;
  label?: string;
  size?: "sm" | "md";
  dot?: boolean;
  className?: string;
}

export default function StatusBadge({ status, label, size = "sm", dot = true, className }: StatusBadgeProps) {
  const key = status.toLowerCase();
  const entry = CUSTOM[key] ?? STATUS_MAP[key] ?? { label: status.replace(/[-_]/g, " "), tone: "neutral" as Tone };
  const tone = entry.tone;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border font-semibold capitalize leading-none whitespace-nowrap",
        size === "sm" ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs",
        TONE_CLASSES[tone],
        className
      )}
    >
      {dot && <span className={cn("h-1.5 w-1.5 rounded-full", DOT_CLASSES[tone])} />}
      {label ?? entry.label}
    </span>
  );
}
