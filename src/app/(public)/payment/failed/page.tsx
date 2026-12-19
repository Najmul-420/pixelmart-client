"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CreditCard,
  HelpCircle,
  RefreshCcw,
  ReceiptText,
  ShieldAlert,
  ShoppingBag,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { api } from "@/lib/axios";
import type { Order } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

function FailedInner() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") ?? "";
  const { user, isPending } = useAuth();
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
          <div className="overflow-hidden rounded-[2rem] border border-rose/25 bg-cream">
            <div className="relative overflow-hidden bg-ink px-6 py-10 text-center text-paper sm:px-12">
              <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
              <div
                className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-rose/40 blur-3xl"
                aria-hidden="true"
              />
              <span className="relative mx-auto inline-flex h-20 w-20 items-center justify-center rounded-full bg-rose text-white shadow-[0_0_0_10px_rgba(214,58,90,0.18)]">
                <XCircle className="h-10 w-10" />
              </span>
              <p className="eyebrow relative mt-6 text-rose-soft">Payment failed</p>
              <h1 className="relative mt-2 text-balance font-display text-4xl font-extrabold leading-[1.03] text-cream sm:text-5xl">
                Your payment didn&apos;t go through.
              </h1>
              <p className="relative mx-auto mt-4 max-w-md text-[15px] leading-relaxed text-paper/70">
                No charge was completed for this attempt. This can happen if the card was declined, had insufficient
                funds or the checkout session expired.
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
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-rose-soft text-[#a62642]">
                          <ReceiptText className="h-5 w-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-ink">Order #{order.orderNumber}</p>
                          <p className="text-xs text-muted">
                            {order.items.length} {order.items.length === 1 ? "asset" : "assets"} · status{" "}
                            <span className="font-semibold capitalize text-ink/75">{order.paymentStatus}</span>
                          </p>
                        </div>
                      </div>
                      <p className="font-display text-2xl font-extrabold text-ink">{formatCurrency(order.total)}</p>
                    </div>
                  ) : null}
                </div>
              )}

              <div className="rounded-2xl border border-ink/10 bg-white p-5">
                <p className="flex items-center gap-2 text-sm font-bold text-ink">
                  <ShieldAlert className="h-4 w-4 text-accent" />
                  What you can do next
                </p>
                <ul className="mt-3 space-y-2.5 text-sm leading-relaxed text-muted">
                  <li className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>
                      <span className="font-medium text-ink">Try a different card or payment method</span> — your cart
                      items are still saved on this device while you&apos;re signed in.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>
                      <span className="font-medium text-ink">Check with your bank</span> — some banks block
                      international or online transactions until you approve them.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                    <span>
                      <span className="font-medium text-ink">Still stuck?</span> Contact support with your order number
                      and we&apos;ll help you sort it out.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link href="/checkout" className="btn-accent btn-lg">
                  <RefreshCcw className="h-4 w-4" />
                  Try payment again
                </Link>
                <Link href="/dashboard/buyer/purchases" className="btn-outline btn-lg">
                  <ShoppingBag className="h-4 w-4" />
                  View my orders
                </Link>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-ink/8 pt-5 text-xs text-muted">
                <Link href="/contact" className="inline-flex items-center gap-1.5 font-semibold text-ink transition hover:text-accent-dark">
                  <HelpCircle className="h-3.5 w-3.5" />
                  Contact support
                </Link>
                <Link href="/explore" className="inline-flex items-center gap-1.5 font-semibold text-ink transition hover:text-accent-dark">
                  <CreditCard className="h-3.5 w-3.5" />
                  Explore other assets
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

export default function PaymentFailedPage() {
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
      <FailedInner />
    </Suspense>
  );
}
