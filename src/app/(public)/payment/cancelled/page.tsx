"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Compass,
  HandCoins,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Undo2,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { api } from "@/lib/axios";
import type { Order } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

function CancelledInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") ?? "";
  const { user, isPending } = useAuth();
  const { count: cartCount } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [loadingOrder, setLoadingOrder] = useState(false);

  useEffect(() => {
    if (isPending || !user || !orderId) return;
    let alive = true;
    setLoadingOrder(true);
    api
      .get<{ data: Order }>(`/orders/${orderId}`)
      .then((response) => {
        if (alive) setOrder(response.data.data);
      })
      .catch(() => {
        if (alive) setOrder(null);
      })
      .finally(() => {
        if (alive) setLoadingOrder(false);
      });
    return () => {
      alive = false;
    };
  }, [isPending, user, orderId]);

  return (
    <div className="relative overflow-hidden bg-paper">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-35" aria-hidden="true" />
      <div className="container-x relative py-12 sm:py-16">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl"
        >
          <div className="overflow-hidden rounded-[2rem] border border-ink/10 bg-cream">
            <div className="relative overflow-hidden bg-ink px-6 py-10 text-center text-paper sm:px-12">
              <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
              <div
                className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-gold/35 blur-3xl"
                aria-hidden="true"
              />
              <motion.span
                initial={{ rotate: -12, scale: 0.6, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 240, damping: 16, delay: 0.08 }}
                className="relative mx-auto inline-flex h-20 w-20 items-center justify-center rounded-full bg-gold text-ink shadow-[0_0_0_10px_rgba(226,164,27,0.16)]"
              >
                <Undo2 className="h-10 w-10" />
              </motion.span>
              <p className="eyebrow relative mt-6 text-gold-soft">Checkout cancelled</p>
              <h1 className="relative mt-2 text-balance font-display text-4xl font-extrabold leading-[1.03] text-cream sm:text-5xl">
                No worries — you haven&apos;t been charged.
              </h1>
              <p className="relative mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-paper/70">
                You closed the Stripe checkout before completing payment. Your card was not charged and your assets are
                still waiting for you.
              </p>
            </div>

            <div className="px-6 py-8 sm:px-10">
              {(loadingOrder || order) && (
                <div className="mb-6 rounded-2xl border border-ink/10 bg-white p-4">
                  {loadingOrder ? (
                    <div className="space-y-2.5">
                      <div className="skeleton h-3.5 w-40" />
                      <div className="skeleton h-3 w-56" />
                    </div>
                  ) : order ? (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gold-soft text-[#8a6208]">
                          <ReceiptText className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-ink">Order #{order.orderNumber}</p>
                          <p className="text-xs text-muted">
                            {order.items.length} {order.items.length === 1 ? "asset" : "assets"} · saved as{" "}
                            <span className="font-semibold capitalize text-ink/75">{order.paymentStatus}</span>
                          </p>
                        </div>
                      </div>
                      <p className="font-display text-2xl font-extrabold text-ink">{formatCurrency(order.total)}</p>
                    </div>
                  ) : null}
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-ink/10 bg-white p-4">
                  <HandCoins className="h-5 w-5 text-moss" />
                  <p className="mt-2.5 text-sm font-bold text-ink">$0.00 charged</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">Nothing was billed for this checkout.</p>
                </div>
                <div className="rounded-2xl border border-ink/10 bg-white p-4">
                  <ShoppingBag className="h-5 w-5 text-accent" />
                  <p className="mt-2.5 text-sm font-bold text-ink">
                    {cartCount > 0 ? `${cartCount} ${cartCount === 1 ? "asset" : "assets"} in cart` : "Cart still saved"}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    {cartCount > 0
                      ? "Your cart is intact — pick up right where you left off."
                      : "Re-add anything you like and check out whenever you're ready."}
                  </p>
                </div>
                <div className="rounded-2xl border border-ink/10 bg-white p-4">
                  <ShieldCheck className="h-5 w-5 text-violet" />
                  <p className="mt-2.5 text-sm font-bold text-ink">Secure checkout</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted">Stripe handles every payment securely.</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/checkout" className="btn-accent btn-lg">
                  <ArrowLeft className="h-4 w-4" />
                  Return to checkout
                </Link>
                <Link href="/explore" className="btn-outline btn-lg">
                  <Compass className="h-4 w-4" />
                  Keep exploring
                </Link>
              </div>

              <div className="mt-6 border-t border-ink/8 pt-5 text-center">
                <Link
                  href="/dashboard/buyer/purchases"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink transition hover:text-accent-dark"
                >
                  View my orders &amp; pending checkouts
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

export default function PaymentCancelledPage() {
  return (
    <Suspense
      fallback={
        <div className="container-x py-16">
          <div className="mx-auto max-w-2xl rounded-[2rem] border border-ink/10 bg-cream px-6 py-16 text-center">
            <div className="skeleton mx-auto h-16 w-16 rounded-2xl" />
            <div className="skeleton mx-auto mt-6 h-8 w-64 max-w-full" />
          </div>
        </div>
      }
    >
      <CancelledInner />
    </Suspense>
  );
}
