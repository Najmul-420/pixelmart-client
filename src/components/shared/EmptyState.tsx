import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "@/lib/utils";

interface EmptyStateProps {
  icon?: LucideIcon;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
  tone?: "light" | "dark";
}

export default function EmptyState({ icon: Icon = Inbox, title, description, action, className, tone = "light" }: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-3xl border border-dashed px-6 py-14 text-center",
        tone === "dark" ? "border-paper/20 bg-paper/5" : "border-ink/15 bg-cream/70",
        className
      )}
    >
      <span
        className={cn(
          "mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl",
          tone === "dark" ? "bg-lime text-ink" : "bg-ink text-lime"
        )}
      >
        <Icon className="h-6 w-6" />
      </span>
      <h3 className={cn("text-lg font-bold", tone === "dark" ? "text-cream" : "text-ink")}>{title}</h3>
      {description && (
        <p className={cn("mt-2 max-w-md text-sm leading-relaxed", tone === "dark" ? "text-paper/65" : "text-muted")}>
          {description}
        </p>
      )}
      {action && <div className="mt-6 flex flex-wrap items-center justify-center gap-3">{action}</div>}
    </div>
  );
}
