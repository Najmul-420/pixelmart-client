"use client";

import { motion } from "framer-motion";
import {
  CircleDollarSign,
  Clock3,
  ReceiptText,
  RefreshCw,
  Search,
  ShoppingBag,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import StatCard from "@/components/dashboard/StatCard";
import {
  CopyButton,
  DashError,
  FilterPills,
  SafeImage,
  UserAvatar,
  type FilterOption,
} from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { AdminOrdersMeta, Order } from "@/lib/types";
import { formatCurrency, formatDate, formatDateTime, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 12;

const PAYMENT_FILTERS: FilterOption[] = [
  { value: "all", label: "All payments" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

const ORDER_STATUS_OPTIONS = [
  { value: "all", label: "All order statuses" },
  { value: "pending", label: "Pending" },
  { value: "completed", label: "Completed" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
];

export default function AdminOrdersPage() {
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [orderStatus, setOrderStatus] = useState("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);

  useEffect(() => {
    setPage(1);
  }, [paymentStatus, orderStatus, debouncedSearch]);

  const { data, loading, error, reload } = useApiData<{ data: Order[]; meta: AdminOrdersMeta }>(
    () =>
      apiGetWithMeta<Order[], AdminOrdersMeta>("/orders/admin/all", {
        paymentStatus: paymentStatus === "all" ? undefined : paymentStatus,
        status: orderStatus === "all" ? undefined : orderStatus,
        search: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [paymentStatus, orderStatus, debouncedSearch, page]
  );

  const orders = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;
  const totals = meta?.totals ?? { orderValue: 0, paidValue: 0 };
  const uncollected = Math.max(0, totals.orderValue - totals.paidValue);
  const filtersActive = paymentStatus !== "all" || orderStatus !== "all" || debouncedSearch !== "";

  const clearFilters = () => {
    setPaymentStatus("all");
    setOrderStatus("all");
    setSearch("");
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="space-y-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
              <ReceiptText className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {loading ? "Loading orders…" : `${formatNumber(meta?.total ?? orders.length)} ${meta?.total === 1 ? "order" : "orders"}`}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Every order across PixelMart — filter by payment or fulfilment state, or search by order, buyer, TxID or product.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1 sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Order #, buyer, TxID or product…"
                aria-label="Search orders"
                className="input pl-10 pr-9"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-2.5 top-1/2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-muted transition hover:bg-ink/8 hover:text-ink"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <select
              value={orderStatus}
              onChange={(e) => setOrderStatus(e.target.value)}
              aria-label="Filter by order status"
              className="input h-[42px] w-[180px]"
            >
              {ORDER_STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm h-[42px]">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/8 pt-3.5">
          <FilterPills options={PAYMENT_FILTERS} value={paymentStatus} onChange={setPaymentStatus} ariaLabel="Filter orders by payment status" />
          {filtersActive && (
            <button type="button" onClick={clearFilters} className="btn-ghost btn-sm text-muted hover:text-ink">
              <X className="h-3.5 w-3.5" />
              Clear all filters
            </button>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Orders in view"
          value={loading ? "—" : formatNumber(meta?.total ?? 0)}
          icon={ReceiptText}
          tone="ink"
          hint={filtersActive ? "Matching your current filters" : "All orders on the platform"}
          index={0}
        />
        <StatCard
          label="Order value"
          value={loading ? "—" : formatCurrency(totals.orderValue)}
          icon={CircleDollarSign}
          tone="accent"
          hint="Combined total of every matching order"
          index={1}
        />
        <StatCard
          label="Collected (paid)"
          value={loading ? "—" : formatCurrency(totals.paidValue)}
          icon={Wallet}
          tone="moss"
          hint="Totals from orders marked paid"
          index={2}
        />
        <StatCard
          label="Uncollected value"
          value={loading ? "—" : formatCurrency(uncollected)}
          icon={Clock3}
          tone="gold"
          hint="Orders not paid yet (pending, failed or cancelled)"
          index={3}
        />
      </div>

      {/* List */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="flex items-center justify-between gap-4">
                <div className="skeleton h-5 w-40" />
                <div className="skeleton h-6 w-24 rounded-full" />
              </div>
              <div className="skeleton mt-4 h-3 w-56" />
              <div className="mt-4 space-y-3">
                <div className="skeleton h-14 w-full rounded-xl" />
                <div className="skeleton h-14 w-full rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title={filtersActive ? "No orders match these filters" : "No orders yet"}
          description={
            filtersActive
              ? "Try a different payment status, order status or search term — or clear the filters to see every order."
              : "As soon as buyers start checking out, their orders will appear here with full payment and payout details."
          }
          action={
            filtersActive ? (
              <button type="button" onClick={clearFilters} className="btn-outline">
                Clear all filters
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {orders.map((order, index) => (
              <motion.article
                key={order.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index, 6) * 0.04 }}
                className="overflow-hidden rounded-2xl border border-ink/10 bg-cream"
              >
                {/* Order header */}
                <div className="flex flex-col gap-3 border-b border-ink/8 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-bold tracking-wide text-ink">{order.orderNumber}</span>
                      <StatusBadge status={order.paymentStatus} />
                      <StatusBadge status={order.status} dot={false} />
                    </div>
                    <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                      Placed {formatDateTime(order.createdAt)}
                      {order.paidAt ? ` · Paid ${formatDateTime(order.paidAt)}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 lg:justify-end">
                    <div className="text-right">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted">Order total</p>
                      <p className="font-display text-2xl font-extrabold leading-tight tracking-tight text-ink">
                        {formatCurrency(order.total)}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 px-4 py-4 sm:px-5">
                  {/* Buyer */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <UserAvatar name={order.buyerName} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-ink">{order.buyerName}</p>
                        <p className="truncate text-xs text-muted">{order.buyerEmail}</p>
                      </div>
                    </div>
                    <span className="chip">
                      {order.items.length} {order.items.length === 1 ? "item" : "items"}
                    </span>
                  </div>

                  {/* Items */}
                  <ul className="divide-y divide-ink/8 overflow-hidden rounded-xl border border-ink/10 bg-paper/60">
                    {order.items.map((item, itemIndex) => (
                      <li key={`${item.productId}-${itemIndex}`} className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center">
                        <div className="flex min-w-0 flex-1 items-center gap-3">
                          <SafeImage
                            src={item.thumbnail}
                            alt={item.name}
                            seed={item.productId}
                            wrapperClassName="aspect-[16/10] w-20 rounded-lg border border-ink/10 sm:w-24"
                          />
                          <div className="min-w-0">
                            <p className="line-clamp-1 text-[13px] font-semibold text-ink">{item.name}</p>
                            <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-wide text-muted">
                              {item.category} · {item.fileType}
                            </p>
                            <p className="mt-1 truncate text-xs text-muted">
                              by <span className="font-medium text-ink/80">{item.sellerName}</span>
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center justify-between gap-4 pl-[92px] sm:flex-col sm:items-end sm:gap-0.5 sm:pl-0">
                          <p className="font-mono text-xs text-muted">
                            {item.quantity} × {formatCurrency(item.price)}
                          </p>
                          <p className="text-sm font-bold text-ink">{formatCurrency(item.price * item.quantity)}</p>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Money breakdown */}
                  <div className="grid gap-3 rounded-xl border border-ink/10 bg-paper/60 p-4 sm:grid-cols-2 lg:grid-cols-5">
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Subtotal</p>
                      <p className="mt-1 text-sm font-semibold text-ink">{formatCurrency(order.subtotal)}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Discount</p>
                      <p className="mt-1 text-sm font-semibold text-ink">
                        {order.discount > 0 ? `− ${formatCurrency(order.discount)}` : formatCurrency(0)}
                        {order.couponCode ? <span className="ml-1.5 font-mono text-[10.5px] text-muted">({order.couponCode})</span> : null}
                      </p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Platform fee (10%)</p>
                      <p className="mt-1 text-sm font-semibold text-accent-dark">{formatCurrency(order.platformFee)}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Seller earnings (90%)</p>
                      <p className="mt-1 text-sm font-semibold text-moss">{formatCurrency(order.sellerEarnings)}</p>
                    </div>
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">Total charged</p>
                      <p className="mt-1 text-sm font-bold text-ink">{formatCurrency(order.total)}</p>
                    </div>
                  </div>

                  {/* Transaction */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <ReceiptText className="h-3.5 w-3.5" />
                      {order.transactionId ? (
                        <>
                          TxID <span className="max-w-[200px] truncate font-mono text-[11px] text-ink/80" title={order.transactionId}>{order.transactionId}</span>
                          <CopyButton value={order.transactionId} label="Copy" />
                        </>
                      ) : (
                        "No transaction ID yet"
                      )}
                    </span>
                    <span className="font-mono text-[10.5px] uppercase tracking-wide">
                      {order.currency} · {formatDate(order.createdAt, { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
              <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                Page {meta.page} of {meta.totalPages} · {formatNumber(meta.total)} matching orders
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
