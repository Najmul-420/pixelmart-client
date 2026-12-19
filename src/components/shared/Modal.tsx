"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useLockBody } from "@/lib/hooks";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "max-w-md",
  md: "max-w-xl",
  lg: "max-w-3xl",
  xl: "max-w-5xl",
  full: "max-w-6xl",
} as const;

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: keyof typeof SIZES;
  className?: string;
  bodyClassName?: string;
  tone?: "light" | "dark";
}

export default function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = "md",
  className,
  bodyClassName,
  tone = "light",
}: ModalProps) {
  const [mounted, setMounted] = useState(false);
  useLockBody(open);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!mounted) return null;

  const dark = tone === "dark";

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
          <motion.div
            className="absolute inset-0 bg-ink/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            aria-hidden="true"
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            className={cn(
              "relative z-10 flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-3xl border shadow-2xl sm:rounded-3xl",
              dark ? "border-paper/15 bg-ink text-paper" : "border-ink/10 bg-cream text-ink",
              SIZES[size],
              className
            )}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            {(title || description) && (
              <div className={cn("flex items-start justify-between gap-4 border-b px-6 py-5", dark ? "border-paper/10" : "border-ink/10")}>
                <div className="min-w-0">
                  {title && <h3 className="text-xl font-bold leading-tight">{title}</h3>}
                  {description && (
                    <p className={cn("mt-1 text-sm leading-relaxed", dark ? "text-paper/65" : "text-muted")}>
                      {description}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className={cn(
                    "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition",
                    dark
                      ? "border-paper/15 text-paper/80 hover:border-paper/40 hover:bg-paper/10 hover:text-paper"
                      : "border-ink/10 text-ink/70 hover:border-ink/30 hover:bg-ink/5 hover:text-ink"
                  )}
                  aria-label="Close dialog"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}
            {!title && !description && (
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-cream/90 text-ink/70 backdrop-blur transition hover:bg-ink hover:text-paper"
                aria-label="Close dialog"
              >
                <X className="h-4 w-4" />
              </button>
            )}
            <div className={cn("min-h-0 flex-1 overflow-y-auto px-6 py-5", bodyClassName)}>{children}</div>
            {footer && (
              <div className={cn("flex flex-wrap items-center justify-end gap-3 border-t px-6 py-4", dark ? "border-paper/10" : "border-ink/10")}>
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
