"use client";

import { Search, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  onSubmit?: (value: string) => void;
  placeholder?: string;
  size?: "sm" | "md" | "lg";
  className?: string;
  tone?: "light" | "dark";
  autoFocus?: boolean;
}

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder = "Search assets, categories or tags…",
  size = "md",
  className,
  tone = "light",
  autoFocus,
}: SearchBarProps) {
  const [focused, setFocused] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit?.(value.trim());
  };

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className={cn(
        "flex w-full items-center gap-2 rounded-full border transition-all",
        tone === "dark"
          ? "border-paper/15 bg-paper/10 text-paper focus-within:border-lime/70"
          : "border-ink/12 bg-white text-ink focus-within:border-ink focus-within:shadow-[0_0_0_3px_rgba(255,77,36,0.18)]",
        size === "sm" && "px-3 py-1.5",
        size === "md" && "px-4 py-2.5",
        size === "lg" && "px-5 py-3.5",
        focused && "ring-0",
        className
      )}
    >
      <Search
        className={cn(
          "shrink-0",
          size === "lg" ? "h-5 w-5" : "h-4 w-4",
          tone === "dark" ? "text-paper/60" : "text-muted"
        )}
      />
      <input
        type="search"
        value={value}
        autoFocus={autoFocus}
        onChange={(event) => onChange(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        placeholder={placeholder}
        aria-label="Search"
        className={cn(
          "min-w-0 flex-1 border-0 bg-transparent outline-none placeholder:text-muted/70 focus:outline-none focus:ring-0 [&::-webkit-search-cancel-button]:hidden",
          tone === "dark" ? "text-paper placeholder:text-paper/45" : "text-ink",
          size === "lg" ? "text-[15px]" : "text-sm"
        )}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className={cn(
            "inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition",
            tone === "dark" ? "text-paper/60 hover:bg-paper/15 hover:text-paper" : "text-muted hover:bg-ink/8 hover:text-ink"
          )}
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
      {onSubmit && (
        <button
          type="submit"
          className={cn(
            "shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition",
            tone === "dark" ? "bg-lime text-ink hover:bg-accent hover:text-white" : "bg-ink text-paper hover:bg-accent"
          )}
        >
          Search
        </button>
      )}
    </form>
  );
}
