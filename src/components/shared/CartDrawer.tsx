"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, ShoppingBag, Trash2, X } from "lucide-react";
import { useEffect } from "react";
import { useCart } from "@/components/providers/CartProvider";
import { formatCurrency } from "@/lib/utils";

export default function CartDrawer() {
  const { items, count, subtotal, drawerOpen, closeDrawer, removeFromCart, ready } = useCart();

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen, closeDrawer]);

  useEffect(() => {
    if (!drawerOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  return (
    <AnimatePresence>
      {drawerOpen && (
        <div className="fixed inset-0 z-[95]">
          <motion.div
            className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeDrawer}
            aria-hidden="true"
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping cart"
            className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-cream shadow-2xl"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-ink/10 px-5 py-4">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-ink text-lime">
                  <ShoppingBag className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="text-lg font-bold leading-tight">Your cart</h2>
                  <p className="font-mono text-[10.5px] uppercase tracking-wider text-muted">
                    {count} {count === 1 ? "asset" : "assets"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 text-ink/70 transition hover:border-ink hover:bg-ink hover:text-paper"
                aria-label="Close cart"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
              {!ready ? (
                <div className="space-y-3">
                  <div className="skeleton h-20 w-full" />
                  <div className="skeleton h-20 w-full" />
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center py-10 text-center">
                  <span className="mb-4 inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-lime">
                    <ShoppingBag className="h-7 w-7" />
                  </span>
                  <h3 className="text-lg font-bold">Your cart is feeling light</h3>
                  <p className="mt-2 max-w-xs text-sm text-muted">
                    Add a few hand-picked assets from the foundry and they will wait for you right here.
                  </p>
                  <Link href="/explore" onClick={closeDrawer} className="btn-primary btn-sm mt-6">
                    Explore assets
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ) : (
                <ul className="space-y-3">
                  {items.map((item) => (
                    <motion.li
                      key={item.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 20 }}
                      className="flex gap-3 rounded-2xl border border-ink/10 bg-white p-3"
                    >
                      <Link
                        href={`/products/${item.id}`}
                        onClick={closeDrawer}
                        className="relative h-[60px] w-[96px] shrink-0 overflow-hidden rounded-lg bg-ink/8"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          href={`/products/${item.id}`}
                          onClick={closeDrawer}
                          className="line-clamp-1 text-sm font-bold hover:text-accent-dark"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 truncate text-[11.5px] text-muted">
                          {item.category} · {item.fileType}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="font-display text-base font-extrabold">{formatCurrency(item.price)}</span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold text-muted transition hover:bg-rose-soft hover:text-[#a62642]"
                            aria-label={`Remove ${item.name} from cart`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Remove
                          </button>
                        </div>
                      </div>
                    </motion.li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-ink/10 bg-cream px-5 py-5">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted">Subtotal</span>
                  <span className="font-display text-2xl font-extrabold">{formatCurrency(subtotal)}</span>
                </div>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                  Coupons and final totals are calculated securely at checkout. Digital delivery is instant after payment.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <Link href="/checkout" onClick={closeDrawer} className="btn-primary w-full">
                    Secure checkout
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <button type="button" onClick={closeDrawer} className="btn-ghost w-full text-sm">
                    Continue browsing
                  </button>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
