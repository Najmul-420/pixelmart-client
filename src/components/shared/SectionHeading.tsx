import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  action?: { label: string; href: string } | ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  className?: string;
}

export default function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  tone = "light",
  className,
}: SectionHeadingProps) {
  const actionLink: { label: string; href: string } | null =
    action && typeof action === "object" && "href" in action && "label" in action
      ? { label: String((action as { label: unknown }).label), href: String((action as { href: unknown }).href) }
      : null;

  return (
    <div
      className={cn(
        "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className={cn("eyebrow mb-3 flex items-center gap-2", tone === "dark" ? "text-lime" : "text-accent", align === "center" && "justify-center")}>
            <span className={cn("inline-block h-1.5 w-1.5 rounded-full", tone === "dark" ? "bg-lime" : "bg-accent")} />
            {eyebrow}
          </p>
        )}
        <h2
          className={cn(
            "text-balance text-3xl font-bold leading-[1.05] sm:text-4xl lg:text-[2.75rem]",
            tone === "dark" ? "text-cream" : "text-ink"
          )}
        >
          {title}
        </h2>
        {description && (
          <p className={cn("mt-4 text-[15px] leading-relaxed", tone === "dark" ? "text-paper/65" : "text-muted")}>
            {description}
          </p>
        )}
      </div>
      {action && (
        <div className="shrink-0">
          {actionLink ? (
            <Link
              href={actionLink.href}
              className={cn(
                "group inline-flex items-center gap-1.5 rounded-full border px-5 py-2.5 text-sm font-semibold transition-all",
                tone === "dark"
                  ? "border-paper/20 text-cream hover:border-lime hover:bg-lime hover:text-ink"
                  : "border-ink/15 text-ink hover:border-ink hover:bg-ink hover:text-paper"
              )}
            >
              {actionLink.label}
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ) : (
            (action as ReactNode)
          )}
        </div>
      )}
    </div>
  );
}
