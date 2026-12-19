"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Download,
  Info,
  RefreshCw,
  ReceiptText,
  ShoppingBag,
} from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { DashError, FilterPills, SafeImage, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import { getErrorMessage } from "@/lib/axios";
import { downloadPurchasedAsset } from "@/lib/download";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { Order } from "@/lib/types";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/utils";

const FILTERS: Array<{ value: string; label: string }> = [
  { value: "all", label: "All orders" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export default function BuyerPurchasesPage() {
  const [filter, setFilter] = useState("all");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const { data, loading, error, reload } = useApiData<Order[]>(
    () => apiGet<Order[]>("/orders/my-orders", { paymentStatus: filter === "all" ? undefined : filter }),
    [filter]
  );

  const orders = useMemo(() => data ?? [], [data]);

  const counts = useMemo(() => {
    return {
      total: orders.length,
      paid: orders.filter((o) => o.paymentStatus === "paid").length,
      pending: orders.filter((o) => o.paymentStatus === "pending").length,
      other: orders.filter((o) => !["paid", "pending"].includes(o.paymentStatus)).length,
    };
  }, [orders]);

  const filterOptions: FilterOption[] = FILTERS.map((f) => ({
    value: f.value,
    label: f.label,
    count: filter === "all" ? orders.filter((o) => f.value === "all" || o.paymentStatus === f.value).length : undefined,
  }));

  const handleDownload = async (productId: string, productName: string) => {
    setDownloadingId(productId);
    try {
      await downloadPurchasedAsset(productId, productName);
      toast.success("Download started — check your downloads folder.");
    } catch (err) {
      toast.error(getErrorMessage(err, "Could not download this asset."));
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Summary strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-ink text-lime">
            <ReceiptText className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Orders in view</p>
            <p className="mt-0.5 font-display text-2xl font-extrabold leading-none text-ink">
              {loading ? "—" : formatNumber(counts.total)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-moss-soft text-moss">
            <Download className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Paid & downloadable</p>
            <p className="mt-0.5 font-display text-2xl font-extrabold leading-none text-ink">
              {loading ? "—" : formatNumber(counts.paid)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gold-soft text-[#8a6208]">
            <Info className="h-5 w-5" />
          </span>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Awaiting payment</p>
            <p className="mt-0.5 font-display text-2xl font-extrabold leading-none text-ink">
              {loading ? "—" : formatNumber(counts.pending)}
            </p>
          </div>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterPills options={filterOptions} value={filter} onChange={setFilter} ariaLabel="Filter orders by payment status" />
        <div className="flex items-center gap-2">
          <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm">
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link href="/explore" className="btn-primary btn-sm">
            Explore assets
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* Content */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex items-center justify-between">
                <div className="skeleton h-4 w-40" />
                <div className="skeleton h-6 w-24 rounded-full" />
              </div>
              <div className="skeleton mt-4 h-16 w-full" />
              <div className="skeleton mt-4 h-4 w-52" />
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={filter === "all" ? "No orders yet" : `No ${filter} orders`}
          description={
            filter === "all"
              ? "Your receipts will appear here the moment you check out. Every paid order unlocks instant downloads."
              : "Try a different status filter to see the rest of your order history."
          }
          action={
            filter === "all" ? (
              <Link href="/explore" className="btn-primary">
                Discover digital assets
              </Link>
            ) : (
              <button type="button" onClick={() => setFilter("all")} className="btn-outline">
                Show all orders
              </button>
            )
          }
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order, index) => {
            const paid = order.paymentStatus === "paid";
            return (
              <motion.article
                key={order.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-cream"
              >
                {/* Order header */}
                <header className="flex flex-wrap items-center justify-between gap-3 border-b border-ink/8 px-5 py-4 sm:px-6">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <p className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-ink">{order.orderNumber}</p>
                    <StatusBadge status={order.paymentStatus} />
                    <StatusBadge status={order.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
                    <span>{formatDateTime(order.createdAt)}</span>
                    <span className="font-display text-lg font-extrabold tracking-tight text-ink">
                      {formatCurrency(order.total)}
                    </span>
                  </div>
                </header>

                {/* Items */}
                <ul className="divide-y divide-ink/6">
                  {order.items.map((item) => {
                    const busy = downloadingId === item.productId;
                    return (
                      <li key={`${order.id}-${item.productId}`} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                        <SafeImage
                          src={item.thumbnail}
                          alt={item.name}
                          seed={item.productId}
                          wrapperClassName="h-[60px] w-24 rounded-xl border border-ink/10"
                        />
                        <div className="min-w-0 flex-1 basis-[200px]">
                          <Link
                            href={`/products/${item.productId}`}
                            className="block truncate text-[14.5px] font-bold text-ink transition hover:text-accent-dark"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                            {item.category} · {item.fileType} · by {item.sellerName}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            {formatCurrency(item.price)} × {item.quantity}
                          </p>
                        </div>
                        {paid ? (
                          <button
                            type="button"
                            onClick={() => void handleDownload(item.productId, item.name)}
                            disabled={busy}
                            className="btn-primary btn-sm shrink-0"
                          >
                            <Download className="h-3.5 w-3.5" />
                            {busy ? "Preparing…" : "Download"}
                          </button>
                        ) : (
                          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink/10 bg-ink/5 px-3 py-1.5 text-[11px] font-semibold text-muted">
                            <Download className="h-3.5 w-3.5" />
                            Unlocks after payment
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>

                {/* Totals footer */}
                <footer className="flex flex-col gap-3 border-t border-ink/8 bg-paper/50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                  <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs">
                    <div className="flex items-center gap-1.5">
                      <dt className="text-muted">Subtotal</dt>
                      <dd className="font-semibold text-ink">{formatCurrency(order.subtotal)}</dd>
                    </div>
                    {order.discount > 0 && (
                      <div className="flex items-center gap-1.5">
                        <dt className="text-muted">Discount{order.couponCode ? ` (${order.couponCode})` : ""}</dt>
                        <dd className="font-semibold text-moss">−{formatCurrency(order.discount)}</dd>
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <dt className="text-muted">Total</dt>
                      <dd className="font-bold text-ink">{formatCurrency(order.total)}</dd>
                    </div>
                    {order.transactionId && (
                      <div className="flex items-center gap-1.5">
                        <dt className="text-muted">Tx</dt>
                        <dd className="max-w-[180px] truncate font-mono text-[10.5px] text-muted" title={order.transactionId}>
                          {order.transactionId}
                        </dd>
                      </div>
                    )}
                  </dl>

                  {order.paymentStatus === "pending" && (
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted">
                        <Info className="h-3.5 w-3.5" />
                        Payment wasn&apos;t completed yet.
                      </span>
                      <Link href="/checkout" className="btn-accent btn-sm">
                        Complete payment
                      </Link>
                    </div>
                  )}
                  {(order.paymentStatus === "failed" || order.paymentStatus === "cancelled") && (
                    <Link href="/checkout" className="btn-outline btn-sm">
                      Try checkout again
                    </Link>
                  )}
                  {order.paymentStatus === "refunded" && (
                    <span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted">
                      <Info className="h-3.5 w-3.5" />
                      This order was refunded to your original payment method.
                    </span>
                  )}
                </footer>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
