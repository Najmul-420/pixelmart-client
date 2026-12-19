"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BadgePercent,
  Check,
  CreditCard,
  Download,
  Loader2,
  Lock,
  LogIn,
  RefreshCcw,
  ShieldCheck,
  ShoppingBag,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import toast from "react-hot-toast";
import EmptyState from "@/components/shared/EmptyState";
import { useAuth } from "@/components/providers/AuthProvider";
import { useCart } from "@/components/providers/CartProvider";
import { api, getErrorMessage, getErrorStatus } from "@/lib/axios";
import type { CouponValidation, Order } from "@/lib/types";
import { cn, formatCurrency, imageFallback } from "@/lib/utils";

interface CheckoutSessionResult {
  sessionId: string;
  url: string;
  order: Order;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isPending } = useAuth();
  const { items, ready, subtotal, removeFromCart, clearCart } = useCart();

  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<CouponValidation | null>(null);
  const [appliedSubtotal, setAppliedSubtotal] = useState<number | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState<string | null>(null);

  const [placing, setPlacing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [pendingOrder, setPendingOrder] = useState<Order | null>(null);

  const itemsKey = useMemo(() => items.map((item) => item.id).join(","), [items]);

  // Guests are redirected to sign in and brought straight back to checkout.
  useEffect(() => {
    if (isPending || user) return;
    router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
  }, [isPending, user, router]);

  // A different cart needs a fresh order.
  useEffect(() => {
    setPendingOrder(null);
    setPaymentError(null);
  }, [itemsKey]);

  // If the cart contents change after a coupon was applied, the old validation is stale.
  useEffect(() => {
    if (coupon && appliedSubtotal !== null && appliedSubtotal !== subtotal) {
      setCoupon(null);
      setAppliedSubtotal(null);
      setCouponError("Your cart changed, so the coupon was removed. Apply it again to refresh the discount.");
    }
  }, [subtotal, coupon, appliedSubtotal]);

  const discount = coupon?.discount ?? 0;
  const total = Math.max(0, Math.round((subtotal - discount) * 100) / 100);
  const buyer = Boolean(user && user.role === "buyer");

  const handleApplyCoupon = async (event: FormEvent) => {
    event.preventDefault();
    if (couponLoading) return;
    const code = couponInput.trim().toUpperCase();
    if (!code) {
      setCouponError("Enter a coupon code first.");
      return;
    }
    setCouponLoading(true);
    setCouponError(null);
    try {
      const response = await api.post<{ data: CouponValidation }>("/coupons/validate", { code, subtotal });
      const validation = response.data.data;
      setCoupon(validation);
      setAppliedSubtotal(subtotal);
      setCouponInput(validation.code);
      toast.success(`Coupon ${validation.code} applied — you saved ${formatCurrency(validation.discount)}!`);
    } catch (err) {
      setCoupon(null);
      setAppliedSubtotal(null);
      setCouponError(getErrorMessage(err, "That coupon code isn't valid."));
    } finally {
      setCouponLoading(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setAppliedSubtotal(null);
    setCouponError(null);
    setCouponInput("");
  };

  const handleCheckout = useCallback(async () => {
    if (placing || !buyer || items.length === 0) return;
    setPlacing(true);
    setPaymentError(null);

    let order = pendingOrder;
    try {
      // Step 1 — create (or reuse) the pending order on the server.
      if (!order) {
        try {
          const orderResponse = await api.post<{ data: Order }>("/orders", { items: items.map((item) => item.id) });
          order = orderResponse.data.data;
          setPendingOrder(order);
        } catch (orderError) {
          setPaymentError(getErrorMessage(orderError, "We couldn't create your order. Please review your cart and try again."));
          return;
        }
      }

      // Step 2 — ask the backend to open a Stripe Checkout Session for that order.
      try {
        const sessionResponse = await api.post<{ data: CheckoutSessionResult }>("/payments/create-checkout-session", {
          orderId: order.id,
          couponCode: coupon?.code,
        });
        const session = sessionResponse.data.data;
        if (!session?.url) {
          setPaymentError("Stripe did not return a checkout link. Please try again.");
          return;
        }
        // Leave the local cart intact while Stripe is open — it's cleared on the success page
        // once payment is confirmed, so cancelling and returning keeps the items at hand.
        window.location.assign(session.url);
      } catch (sessionError) {
        const status = getErrorStatus(sessionError);
        const message = getErrorMessage(sessionError, "The payment gateway is unavailable right now. Please try again shortly.");
        setPaymentError(message);
        if (status === 400 && coupon) {
          // e.g. coupon expired or usage limit reached between validation and checkout.
          setCoupon(null);
          setAppliedSubtotal(null);
          setCouponInput("");
          toast.error("Your coupon could not be applied to this order. It has been removed — please try again.");
        }
      }
    } finally {
      setPlacing(false);
    }
  }, [placing, buyer, items, pendingOrder, coupon]);

  /* ------------------------- Loading / access states ------------------------- */

  if (isPending || !ready) {
    return (
      <div className="container-x py-12">
        <div className="skeleton h-9 w-56" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton h-28 w-full rounded-2xl" />
            ))}
          </div>
          <div className="skeleton h-80 w-full rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container-x py-20">
        <EmptyState
          icon={LogIn}
          title="Sign in to check out"
          description="Your cart is saved on this device. Sign in (or create a free buyer account) and we'll bring you right back here to finish your order."
          action={
            <>
              <Link href="/login?redirect=%2Fcheckout" className="btn-primary">
                <LogIn className="h-4 w-4" />
                Sign in to continue
              </Link>
              <Link href="/register?redirect=%2Fcheckout" className="btn-outline">
                Create buyer account
              </Link>
            </>
          }
        />
      </div>
    );
  }

  if (!buyer) {
    return (
      <div className="container-x py-20">
        <EmptyState
          icon={ShieldCheck}
          title="Checkout is for buyer accounts"
          description={`You're signed in as a ${user.role}. Orders can only be placed from a buyer account — seller and admin accounts manage the marketplace instead.`}
          action={
            <>
              <Link href={`/dashboard/${user.role}`} className="btn-primary">
                Go to my dashboard
              </Link>
              <Link href="/explore" className="btn-outline">
                Keep browsing
              </Link>
            </>
          }
        />
      </div>
    );
  }

  /* ------------------------------ Empty cart ------------------------------ */

  if (items.length === 0) {
    return (
      <div className="container-x py-16 sm:py-20">
        {pendingOrder && paymentError ? (
          <div className="mx-auto max-w-xl rounded-3xl border border-ink/10 bg-cream p-8 text-center">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gold-soft text-[#8a6208]">
              <CreditCard className="h-6 w-6" />
            </span>
            <h1 className="mt-4 font-display text-2xl font-bold text-ink">Your order is waiting for payment</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Order <span className="font-mono font-semibold text-ink">#{pendingOrder.orderNumber}</span> was created for{" "}
              {formatCurrency(pendingOrder.total)} but payment couldn&apos;t be started. You can view it in your purchases
              or continue browsing.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/buyer/purchases" className="btn-primary">
                View my orders
              </Link>
              <Link href="/explore" className="btn-outline">
                Explore assets
              </Link>
            </div>
          </div>
        ) : (
          <EmptyState
            icon={ShoppingBag}
            title="Your cart is empty"
            description="Add a few premium assets to your cart and they'll show up here, ready for a secure one-time checkout."
            action={
              <Link href="/explore" className="btn-primary">
                Explore the catalog
                <ArrowRight className="h-4 w-4" />
              </Link>
            }
          />
        )}
      </div>
    );
  }

  /* -------------------------------- Checkout -------------------------------- */

  return (
    <div className="bg-paper">
      <div className="border-b border-ink/8 bg-cream/60">
        <div className="container-x flex flex-wrap items-center justify-between gap-3 py-4">
          <Link href="/explore" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-ink">
            <ArrowLeft className="h-4 w-4" />
            Continue shopping
          </Link>
          <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-muted">
            <span className="inline-flex items-center gap-1.5 text-ink">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-ink text-[10px] text-lime">1</span>
              Cart
            </span>
            <span className="h-px w-6 bg-ink/15" />
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-ink/20 text-[10px]">2</span>
              Secure payment
            </span>
            <span className="h-px w-6 bg-ink/15" />
            <span className="inline-flex items-center gap-1.5">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-full border border-ink/20 text-[10px]">3</span>
              Download
            </span>
          </div>
        </div>
      </div>

      <div className="container-x py-8 sm:py-12">
        <div className="max-w-2xl">
          <p className="eyebrow flex items-center gap-2 text-accent">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" />
            Checkout
          </p>
          <h1 className="mt-3 font-display text-4xl font-extrabold leading-[1.03] tracking-tight text-ink sm:text-5xl">
            Almost yours.
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Review your assets, apply a coupon and pay securely with Stripe. Files unlock for download the moment your
            payment is confirmed.
          </p>
        </div>

        <div className="mt-9 grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
          {/* Items */}
          <div className="min-w-0">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-ink">
                Your cart <span className="font-sans text-sm font-medium text-muted">({items.length} {items.length === 1 ? "asset" : "assets"})</span>
              </h2>
              <button
                type="button"
                onClick={() => {
                  clearCart();
                  setPendingOrder(null);
                  removeCoupon();
                }}
                disabled={placing}
                className="text-xs font-semibold text-muted underline decoration-ink/20 underline-offset-4 transition hover:text-accent-dark disabled:opacity-50"
              >
                Clear cart
              </button>
            </div>

            <ul className="mt-4 space-y-3.5">
              {items.map((item) => (
                <motion.li
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="flex gap-4 rounded-2xl border border-ink/10 bg-cream p-3.5 sm:p-4"
                >
                  <Link
                    href={`/products/${item.id}`}
                    className="relative aspect-[16/10] w-28 shrink-0 overflow-hidden rounded-xl bg-ink sm:w-36"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.thumbnail || imageFallback(item.id, item.name)}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      onError={(event) => {
                        event.currentTarget.src = imageFallback(item.id, item.name);
                      }}
                      className="h-full w-full object-cover"
                    />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link
                          href={`/products/${item.id}`}
                          className="line-clamp-1 text-[15px] font-bold text-ink transition hover:text-accent-dark"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted">
                          <span className="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-ink/70">
                            {item.fileType || "Digital"}
                          </span>
                          <span>{item.category}</span>
                        </p>
                        {item.sellerName && (
                          <p className="mt-1.5 text-xs text-muted">
                            by <span className="font-medium text-ink/75">{item.sellerName}</span>
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        disabled={placing}
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-ink/10 text-muted transition hover:border-rose/40 hover:bg-rose-soft hover:text-[#a62642] disabled:opacity-50"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="mt-auto flex items-end justify-between pt-3">
                      <span className="inline-flex items-center gap-1 rounded-full bg-moss-soft px-2.5 py-1 text-[11px] font-semibold text-moss">
                        <Download className="h-3 w-3" />
                        Instant download
                      </span>
                      <span className="font-display text-xl font-extrabold tracking-tight text-ink">
                        {formatCurrency(item.price)}
                      </span>
                    </div>
                  </div>
                </motion.li>
              ))}
            </ul>

            <div className="mt-6 flex items-start gap-3 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-[13px] leading-relaxed text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
              <p>
                Every purchase includes a perpetual commercial license for your own projects. Digital assets are
                delivered instantly and are non-returnable — see our{" "}
                <Link href="/terms#refunds" className="font-medium text-ink underline decoration-accent underline-offset-2">
                  refund policy
                </Link>
                .
              </p>
            </div>
          </div>

          {/* Summary */}
          <aside className="min-w-0">
            <div className="lg:sticky lg:top-24">
              <div className="rounded-3xl border border-ink/10 bg-cream p-5 shadow-[0_1px_0_0_rgba(20,20,22,0.04)] sm:p-6">
                <h2 className="font-display text-xl font-bold text-ink">Order summary</h2>

                {/* Coupon */}
                {coupon ? (
                  <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-moss/25 bg-moss-soft px-3.5 py-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-moss text-white">
                        <Check className="h-4 w-4" />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate font-mono text-sm font-bold tracking-wide text-moss">{coupon.code}</p>
                        <p className="truncate text-[11.5px] text-moss/80">
                          {coupon.description || "Coupon applied"}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removeCoupon}
                      disabled={placing}
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-moss transition hover:bg-moss hover:text-white disabled:opacity-50"
                      aria-label="Remove coupon"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="mt-4">
                    <label htmlFor="coupon-code" className="label flex items-center gap-1.5">
                      <Tag className="h-3.5 w-3.5 text-accent" />
                      Coupon code
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="coupon-code"
                        type="text"
                        value={couponInput}
                        onChange={(event) => {
                          setCouponInput(event.target.value.toUpperCase());
                          setCouponError(null);
                        }}
                        placeholder="e.g. WELCOME10"
                        className="input min-w-0 flex-1 font-mono uppercase tracking-wide"
                        disabled={couponLoading || placing}
                        autoComplete="off"
                      />
                      <button type="submit" disabled={couponLoading || placing} className="btn-primary shrink-0 px-4">
                        {couponLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Apply"}
                      </button>
                    </div>
                    {couponError && (
                      <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-rose" role="alert">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                        {couponError}
                      </p>
                    )}
                    <p className="mt-2 flex flex-wrap gap-1.5 text-[11px] text-muted">
                      Try
                      {["WELCOME10", "CREATOR20", "LAUNCH5"].map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setCouponInput(code);
                            setCouponError(null);
                          }}
                          className="rounded-full border border-ink/10 bg-white px-2 py-0.5 font-mono text-[10px] font-semibold text-ink/75 transition hover:border-ink hover:text-ink"
                        >
                          {code}
                        </button>
                      ))}
                    </p>
                  </form>
                )}

                {/* Totals */}
                <dl className="mt-5 space-y-2.5 border-t border-ink/8 pt-4 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Subtotal</dt>
                    <dd className="font-semibold text-ink">{formatCurrency(subtotal)}</dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="flex items-center gap-1.5 text-muted">
                      <BadgePercent className="h-3.5 w-3.5 text-accent" />
                      Coupon discount
                    </dt>
                    <dd className={cn("font-semibold", discount > 0 ? "text-moss" : "text-muted")}>
                      {discount > 0 ? `− ${formatCurrency(discount)}` : "$0.00"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between">
                    <dt className="text-muted">Estimated tax</dt>
                    <dd className="text-muted">Included</dd>
                  </div>
                  <div className="flex items-end justify-between border-t border-ink/10 pt-3.5">
                    <dt>
                      <span className="block font-display text-base font-bold text-ink">Total due</span>
                      <span className="text-[11px] text-muted">One-time payment · USD</span>
                    </dt>
                    <dd className="font-display text-3xl font-extrabold tracking-tight text-ink">{formatCurrency(total)}</dd>
                  </div>
                </dl>

                {/* Payment error state */}
                <AnimatePresence>
                  {paymentError && (
                    <motion.div
                      initial={{ opacity: 0, y: -6, height: 0 }}
                      animate={{ opacity: 1, y: 0, height: "auto" }}
                      exit={{ opacity: 0, y: -6, height: 0 }}
                      className="mt-4 overflow-hidden"
                      role="alert"
                    >
                      <div className="rounded-2xl border border-gold/35 bg-gold-soft px-4 py-3.5 text-[13px] leading-relaxed text-[#6f4e05]">
                        <p className="flex items-start gap-2 font-semibold">
                          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                          Payment couldn&apos;t be started
                        </p>
                        <p className="mt-1.5">{paymentError}</p>
                        {pendingOrder && (
                          <p className="mt-2 text-[12px] text-[#6f4e05]/85">
                            Your order <span className="font-mono font-semibold">#{pendingOrder.orderNumber}</span> was saved as{" "}
                            <span className="font-semibold">pending</span> for {formatCurrency(pendingOrder.total)}. Use
                            &ldquo;Retry payment&rdquo; once the gateway is ready — you won&apos;t be charged twice.
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => void handleCheckout()}
                  disabled={placing}
                  className="btn-accent btn-lg mt-5 w-full"
                >
                  {placing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      {pendingOrder ? "Opening secure checkout…" : "Creating your order…"}
                    </>
                  ) : (
                    <>
                      <Lock className="h-4 w-4" />
                      {pendingOrder ? "Retry payment" : "Proceed to secure payment"}
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>

                {pendingOrder && !placing && (
                  <button
                    type="button"
                    onClick={() => {
                      setPendingOrder(null);
                      setPaymentError(null);
                    }}
                    className="btn-ghost mt-2 w-full justify-center text-xs text-muted"
                  >
                    <RefreshCcw className="h-3.5 w-3.5" />
                    Start over with a new order
                  </button>
                )}

                <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11.5px] text-muted">
                  <Lock className="h-3.5 w-3.5" />
                  You&apos;ll be redirected to Stripe&apos;s encrypted checkout page
                </p>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-ink text-lime">
                  <CreditCard className="h-4 w-4" />
                </span>
                <p className="text-[12.5px] leading-relaxed text-muted">
                  <span className="font-semibold text-ink">10% platform fee, 90% to creators.</span> Every purchase
                  directly supports the independent maker behind the asset.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
