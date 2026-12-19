"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
  /** `icon` is the compact navbar control; `menu` is a full-width mobile row. */
  variant?: "icon" | "menu";
}

/**
 * Sun / Moon switch. The icons are CSS-driven by the `.dark` class rather than
 * React state, so the correct icon paints immediately after hydration.
 */
export default function ThemeToggle({ className, variant = "icon" }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const nextLabel = theme === "dark" ? "Switch to light mode" : "Switch to dark mode";

  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={nextLabel}
        title={nextLabel}
        className={cn(
          "flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-left text-[15px] font-semibold text-ink transition hover:bg-ink/5",
          className
        )}
      >
        <span className="flex items-center gap-2">
          <Moon className="h-4 w-4 text-muted dark:hidden" />
          <Sun className="hidden h-4 w-4 text-muted dark:block" />
          Appearance
        </span>
        <span
          aria-hidden="true"
          className="relative inline-flex h-6 w-11 items-center rounded-full border border-ink/15 bg-ink/10 p-0.5"
        >
          <span className="inline-block h-5 w-5 rounded-full bg-ink shadow-sm transition-transform duration-300 dark:translate-x-5" />
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={nextLabel}
      title={nextLabel}
      className={cn(
        "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-ink/80 transition hover:bg-ink/6 hover:text-ink",
        className
      )}
    >
      <Moon className="h-[18px] w-[18px] transition-transform duration-300 dark:hidden" />
      <Sun className="hidden h-[18px] w-[18px] transition-transform duration-300 dark:block" />
    </button>
  );
}
