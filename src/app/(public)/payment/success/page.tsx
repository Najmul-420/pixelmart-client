"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Download,
  Loader2,
  LogIn,
  RefreshCcw,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { api, getErrorMessage, getErrorStatus } from "@/lib/axios";
import { downloadPurchasedAsset } from "@/lib/download";
import type { Order } from "@/lib/types";
import { formatCurrency, formatDateTime, imageFallback } from "@/lib/utils";

type Stage = "verifying" | "paid" | "pending" | "auth" | "error" | "missing";

interface VerifyResult {
  paid: boolean;
  alreadyPaid: boolean;
  order: Order;
}

function SuccessInner() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id") ?? "";
  const orderIdParam = searchParams.get("order_id") ?? "";

  const { user, isPending, refresh } = useAuth();
  const { clearCart } = useCart();

  const [stage, setStage] = useState<Stage>("verifying");
  const [order, setOrder] = useState<Order | null>(null);
  const [message, setMessage] = useState("");
  const [tick, setTick] = useState(0);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  useEffect(() => {
    if (isPending) return;
    if (!sessionId) {
      setStage("missing");
      setMessage("This page needs the Stripe session reference that Stripe adds when you return from checkout.");
      return;
    }
    if (!user) {
      setStage("auth");
      return;
    }

    let alive = true;
    setStage("verifying");
    setMessage("");
    api
      .get<{ data: VerifyResult }>("/payments/verify-session", { params: { session_id: sessionId } })
      .then((response) => {
        if (!alive) return;
        const result = response.data.data;
        setOrder(result.order);
        if (result.paid) {
          setStage("paid");
          clearCart({ silent: true });
          void refresh();
        } else {
          setStage("pending");
          setMessage("Your payment hasn't been confirmed yet. If you completed checkout, refresh in a moment.");
        }
      })
      .catch((err) => {
        if (!alive) return;
        const status = getErrorStatus(err);
        const errMessage = getErrorMessage(err, "We couldn't verify your payment.");
        if (status === 401) {
          setStage("auth");
          return;
        }
        if (status === 503) {
          // Stripe isn't configured on this deployment — the order is still safely recorded.
          setStage("pending");
          setMessage(errMessage);
          return;
        }
        if (status === 400 && /not been completed|expired/i.test(errMessage)) {
          setStage("pending");
          setMessage(errMessage);
          return;
        }
        if (status === 403) {
          setStage("error");
          setMessage("This checkout session belongs to a different PixelMart account. Sign in with the account you used at checkout.");
          return;
        }
        setStage("error");
        setMessage(errMessage);
      });

    return () => {
      alive = false;
    };
  }, [isPending, user, sessionId, tick, clearCart, refresh]);

  const handleDownload = useCallback(async (productId: string, name: string) => {
    setDownloadingId(productId);
    try {
      await downloadPurchasedAsset(productId, name);
      toast.success("Download started.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Download failed. You can retry from your library."));
    } finally {
      setDownloadingId(null);
    }
  }, []);

  const loginHref = `/login?redirect=${encodeURIComponent(
    `/payment/success?session_id=${encodeURIComponent(sessionId)}${orderIdParam ? `&order_id=${encodeURIComponent(orderIdParam)}` : ""}`
  )}`;

  return (
    <div className="relative overflow-hidden bg-paper">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-35" aria-hidden="true" />
      <div className="container-x relative py-12 sm:py-16">
        <div className="mx-auto max-w-3xl">
          <AnimatePresence mode="wait">
            {/* Verifying */}
            {(stage === "verifying" || isPending) && (
              <motion.div
                key="verifying"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-[2rem] border border-ink/10 bg-cream px-6 py-16 text-center sm:px-12"
              >
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-lime">
                  <Loader2 className="h-7 w-7 animate-spin" />
                </div>
                <h1 className="mt-6 font-display text-3xl font-bold text-ink">Confirming your payment…</h1>
                <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                  We&apos;re checking the payment status directly with Stripe and unlocking your assets. This usually
                  takes just a second.
                </p>
                <div className="mx-auto mt-8 max-w-sm space-y-2.5">
                  <div className="skeleton h-3 w-full" />
                  <div className="skeleton mx-auto h-3 w-2/3" />
                </div>
              </motion.div>
            )}

            {/* Paid */}
            {stage === "paid" && order && !isPending && (
              <motion.div
                key="paid"
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                {/* Hero card */}
                <div className="relative overflow-hidden rounded-[2rem] bg-ink px-6 py-10 text-center text-paper sm:px-12 sm:py-12">
                  <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
                  <div
                    className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-lime/25 blur-3xl"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-accent/30 blur-3xl"
                    aria-hidden="true"
                  />
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 260, damping: 16, delay: 0.1 }}
                    className="relative mx-auto inline-flex h-20 w-20 items-center justify-center rounded-full bg-lime text-ink shadow-[0_0_0_10px_rgba(201,242,76,0.15)]"
                  >
                    <CheckCircle2 className="h-10 w-10" />
                  </motion.span>
                  <p className="eyebrow relative mt-6 text-lime">Payment confirmed</p>
                  <h1 className="relative mt-2 text-balance font-display text-4xl font-extrabold leading-[1.03] text-cream sm:text-5xl">
                    Your assets are unlocked!
                  </h1>
                  <p className="relative mx-auto mt-4 max-w-lg text-[15px] leading-relaxed text-paper/70">
                    Thank you for supporting independent creators. Order{" "}
                    <span className="font-mono font-semibold text-lime">#{order.orderNumber}</span> is paid and every
                    file is ready in your library.
                  </p>
                  <div className="relative mt-7 flex flex-wrap items-center justify-center gap-3">
                    <Link href="/dashboard/buyer/purchases" className="btn-accent btn-lg">
                      <ReceiptText className="h-4 w-4" />
                      Open my library
                    </Link>
                    <Link href="/explore" className="btn-light btn-lg">
                      Keep exploring
                    </Link>
                  </div>
                </div>

                {/* Receipt */}
                <div className="mt-6 overflow-hidden rounded-[2rem] border border-ink/10 bg-cream">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/10 px-5 py-4 sm:px-7">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Receipt</p>
                      <p className="mt-1 font-display text-lg font-bold text-ink">Order #{order.orderNumber}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted">Paid on</p>
                      <p className="mt-1 text-sm font-semibold text-ink">{formatDateTime(order.paidAt ?? order.updatedAt)}</p>
                    </div>
                  </div>

                  <ul className="divide-y divide-ink/8 px-5 sm:px-7">
                    {order.items.map((item) => (
                      <li key={item.productId} className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 flex-1 items-center gap-4">
                          <div className="relative aspect-[16/10] w-24 shrink-0 overflow-hidden rounded-xl bg-ink">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={item.thumbnail || imageFallback(item.productId, item.name)}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              onError={(event) => {
                                event.currentTarget.src = imageFallback(item.productId, item.name);
                              }}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <Link
                              href={`/products/${item.productId}`}
                              className="line-clamp-1 text-[15px] font-bold text-ink transition hover:text-accent-dark"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-1 text-xs text-muted">
                              {item.category} · <span className="font-mono uppercase">{item.fileType}</span> · by {item.sellerName}
                            </p>
                            <p className="mt-1 text-sm font-semibold text-ink">{formatCurrency(item.price)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => void handleDownload(item.productId, item.name)}
                          disabled={downloadingId === item.productId}
                          className="btn-primary btn-sm w-full sm:w-auto"
                        >
                          {downloadingId === item.productId ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Download className="h-3.5 w-3.5" />
                          )}
                          {downloadingId === item.productId ? "Preparing…" : "Download"}
                        </button>
                      </li>
                    ))}
                  </ul>

                  <dl className="space-y-2 border-t border-ink/10 bg-white/60 px-5 py-5 text-sm sm:px-7">
                    <div className="flex justify-between">
                      <dt className="text-muted">Subtotal</dt>
                      <dd className="font-medium text-ink">{formatCurrency(order.subtotal)}</dd>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex justify-between">
                        <dt className="text-muted">
                          Discount {order.couponCode ? <span className="font-mono text-[11px] text-moss">({order.couponCode})</span> : null}
                        </dt>
                        <dd className="font-medium text-moss">− {formatCurrency(order.discount)}</dd>
                      </div>
                    )}
                    <div className="flex justify-between border-t border-ink/10 pt-2.5">
                      <dt className="font-display text-base font-bold text-ink">Total paid</dt>
                      <dd className="font-display text-xl font-extrabold text-ink">{formatCurrency(order.total)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-center text-xs text-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-moss" />
                    Secured by Stripe
                  </span>
                  {order.transactionId && (
                    <span className="font-mono text-[10.5px] uppercase tracking-wide">Tx · {order.transactionId}</span>
                  )}
                  <Link href="/dashboard/buyer/reviews" className="font-semibold text-ink underline decoration-accent underline-offset-4">
                    Leave a verified review
                  </Link>
                </div>
              </motion.div>
            )}

            {/* Pending / processing */}
            {stage === "pending" && (
              <motion.div
                key="pending"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-[2rem] border border-gold/30 bg-cream px-6 py-12 text-center sm:px-12"
              >
                <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gold-soft text-[#8a6208]">
                  <Clock className="h-7 w-7" />
                </span>
                <p className="eyebrow mt-5 text-[#8a6208]">Payment not confirmed yet</p>
                <h1 className="mt-2 font-display text-3xl font-bold text-ink">We&apos;re still waiting on confirmation</h1>
                <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
                  {message ||
                    "Stripe hasn't confirmed this payment yet. If money left your account, it may take a moment to settle — refresh the status below."}
                </p>
                {order && (
                  <p className="mt-3 font-mono text-xs text-ink/70">
                    Order #{order.orderNumber} · {formatCurrency(order.total)} · status {order.paymentStatus}
                  </p>
                )}
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  <button type="button" onClick={() => setTick((t) => t + 1)} className="btn-primary">
                    <RefreshCcw className="h-4 w-4" />
                    Refresh payment status
                  </button>
                  <Link href="/dashboard/buyer/purchases" className="btn-outline">
                    View my orders
                  </Link>
                </div>
                <p className="mt-5 text-xs text-muted">
                  If you cancelled or the payment failed,{" "}
                  <Link href="/explore" className="font-semibold text-ink underline decoration-accent underline-offset-2">
                    return to the marketplace
                  </Link>{" "}
                  or contact support from the{" "}
                  <Link href="/contact" className="font-semibold text-ink underline decoration-accent underline-offset-2">
                    contact page
                  </Link>
                  .
                </p>
              </motion.div>
            )}

            {/* Sign-in required */}
            {stage === "auth" && !isPending && (
              <motion.div
                key="auth"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-[2rem] border border-ink/10 bg-cream px-6 py-14 text-center sm:px-12"
              >
                <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-ink text-lime">
                  <LogIn className="h-7 w-7" />
                </span>
                <h1 className="mt-5 font-display text-3xl font-bold text-ink">Sign in to confirm your payment</h1>
                <p className="mx-auto mt-3 max-w-md text-[15px] leading-relaxed text-muted">
                  We verify every payment against your PixelMart account before unlocking downloads. Sign in with the
                  account you used at checkout and we&apos;ll bring you straight back here.
                </p>
                <Link href={loginHref} className="btn-primary btn-lg mt-7">
                  <LogIn className="h-4 w-4" />
                  Sign in to continue
                </Link>
              </motion.div>
            )}

            {/* Missing session or error */}
            {(stage === "missing" || stage === "error") && !isPending && (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="rounded-[2rem] border border-rose/25 bg-cream px-6 py-14 text-center sm:px-12"
              >
                <span className="mx-auto inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-soft text-[#a62642]">
                  <AlertCircle className="h-7 w-7" />
                </span>
                <p className="eyebrow mt-5 text-[#a62642]">
                  {stage === "missing" ? "Missing session reference" : "Verification problem"}
                </p>
                <h1 className="mt-2 font-display text-3xl font-bold text-ink">
                  {stage === "missing" ? "We can't verify this payment from this link" : "We couldn't verify your payment"}
                </h1>
                <p className="mx-auto mt-3 max-w-lg text-[15px] leading-relaxed text-muted">
                  {message}
                </p>
                <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-muted">
                  Don&apos;t worry — if you were charged, your paid order will appear in your library. You can also
                  reach us through the contact page with your receipt.
                </p>
                <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                  {stage === "missing" && orderIdParam && user && (
                    <button type="button" onClick={() => setTick((t) => t + 1)} className="btn-primary" disabled={!sessionId}>
                      <RefreshCcw className="h-4 w-4" />
                      Try again
                    </button>
                  )}
                  {stage === "error" && sessionId && (
                    <button type="button" onClick={() => setTick((t) => t + 1)} className="btn-primary">
                      <RefreshCcw className="h-4 w-4" />
                      Try again
                    </button>
                  )}
                  <Link href="/dashboard/buyer/purchases" className="btn-outline">
                    <ShoppingBag className="h-4 w-4" />
                    View my orders
                  </Link>
                  <Link href="/contact" className="btn-outline">
                    Contact support
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function SuccessFallback() {
  return (
    <div className="container-x py-16">
      <div className="mx-auto max-w-3xl rounded-[2rem] border border-ink/10 bg-cream px-6 py-16 text-center">
        <div className="mx-auto h-16 w-16 animate-pulse rounded-2xl bg-ink/10" />
        <div className="skeleton mx-auto mt-6 h-8 w-64 max-w-full" />
        <div className="skeleton mx-auto mt-4 h-4 w-80 max-w-full" />
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<SuccessFallback />}>
      <SuccessInner />
    </Suspense>
  );
}
