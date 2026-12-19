"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type StatTone = "ink" | "accent" | "moss" | "violet" | "gold" | "sky" | "rose";

const TONES: Record<StatTone, { icon: string; bar: string }> = {
  ink: { icon: "bg-ink text-lime", bar: "bg-ink" },
  accent: { icon: "bg-accent-soft text-accent-dark", bar: "bg-accent" },
  moss: { icon: "bg-moss-soft text-moss", bar: "bg-moss" },
  violet: { icon: "bg-violet-soft text-violet", bar: "bg-violet" },
  gold: { icon: "bg-gold-soft text-[#8a6208]", bar: "bg-gold" },
  sky: { icon: "bg-sky-soft text-sky", bar: "bg-sky" },
  rose: { icon: "bg-rose-soft text-[#a62642]", bar: "bg-rose" },
};

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  hint?: string;
  tone?: StatTone;
  index?: number;
  trend?: { label: string; positive?: boolean };
  className?: string;
}

/** Uniform KPI tile used across buyer, seller and admin dashboards. */
export default function StatCard({ label, value, icon: Icon, hint, tone = "ink", index = 0, trend, className }: StatCardProps) {
  const palette = TONES[tone];
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: Math.min(index, 8) * 0.045 }}
      whileHover={{ y: -3 }}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink/10 bg-cream p-5 transition-shadow hover:shadow-lift",
        className
      )}
    >
      <span className={cn("absolute inset-x-0 top-0 h-1 opacity-80", palette.bar)} aria-hidden="true" />
      <div className="flex items-start justify-between gap-3">
        <p className="font-mono text-[10.5px] uppercase leading-relaxed tracking-[0.18em] text-muted">{label}</p>
        <span className={cn("inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", palette.icon)}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      <p className="mt-3 font-display text-[1.9rem] font-extrabold leading-none tracking-tight text-ink">{value}</p>
      <div className="mt-auto pt-3">
        {trend ? (
          <span
            className={cn(
              "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold",
              trend.positive === false ? "bg-rose-soft text-[#a62642]" : "bg-moss-soft text-moss"
            )}
          >
            {trend.label}
          </span>
        ) : null}
        {hint && <p className={cn("text-[12px] leading-relaxed text-muted", trend && "mt-1.5")}>{hint}</p>}
      </div>
    </motion.div>
  );
}
