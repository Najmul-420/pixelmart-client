"use client";

import { motion } from "framer-motion";
import {
  CircleDollarSign,
  CreditCard,
  Percent,
  ReceiptText,
  RefreshCw,
  Search,
  ShieldCheck,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import StatCard from "@/components/dashboard/StatCard";
import { CopyButton, DashError, FilterPills, UserAvatar, type FilterOption } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import Pagination from "@/components/shared/Pagination";
import StatusBadge from "@/components/shared/StatusBadge";
import { apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { Order, TransactionsMeta } from "@/lib/types";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/utils";

const PAGE_SIZE = 12;

const PAYMENT_FILTERS: FilterOption[] = [
  { value: "paid", label: "Paid" },
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export default function AdminPaymentsPage() {
  const [paymentStatus, setPaymentStatus] = useState("paid");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search.trim(), 350);

  useEffect(() => {
    setPage(1);
  }, [paymentStatus, debouncedSearch]);

  const { data, loading, error, reload } = useApiData<{ data: Order[]; meta: TransactionsMeta }>(
    () =>
      apiGetWithMeta<Order[], TransactionsMeta>("/payments/transactions", {
        paymentStatus,
        q: debouncedSearch || undefined,
        page,
        limit: PAGE_SIZE,
      }),
    [paymentStatus, debouncedSearch, page]
  );

  const transactions = useMemo(() => data?.data ?? [], [data]);
  const meta = data?.meta;
  const summary = meta?.summary ?? { totalCollected: 0, totalFees: 0, totalSellerPayouts: 0, count: 0 };
  const filtersActive = paymentStatus !== "paid" || debouncedSearch !== "";

  const clearFilters = () => {
    setPaymentStatus("paid");
    setSearch("");
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="space-y-4 rounded-2xl border border-ink/10 bg-cream px-5 py-4 sm:px-6">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3.5">
            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-moss-soft text-moss">
              <CreditCard className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-ink">
                {loading ? "Loading transactions…" : `${formatNumber(meta?.total ?? transactions.length)} ${meta?.total === 1 ? "transaction" : "transactions"}`}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                Audit every Stripe transaction ID, platform fee and seller payout. Totals follow your filters.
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
                placeholder="TxID, order #, buyer name or email…"
                aria-label="Search transactions"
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
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm h-[42px]">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-ink/8 pt-3.5">
          <FilterPills options={PAYMENT_FILTERS} value={paymentStatus} onChange={setPaymentStatus} ariaLabel="Filter transactions by payment status" />
          {filtersActive && (
            <button type="button" onClick={clearFilters} className="btn-ghost btn-sm text-muted hover:text-ink">
              <X className="h-3.5 w-3.5" />
              Reset to paid
            </button>
          )}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total collected"
          value={loading ? "—" : formatCurrency(summary.totalCollected)}
          icon={CircleDollarSign}
          tone="moss"
          hint="Paid orders matching the current filters"
          index={0}
        />
        <StatCard
          label="Platform fees (10%)"
          value={loading ? "—" : formatCurrency(summary.totalFees)}
          icon={Percent}
          tone="accent"
          hint="PixelMart commission on those payments"
          index={1}
        />
        <StatCard
          label="Seller payouts (90%)"
          value={loading ? "—" : formatCurrency(summary.totalSellerPayouts)}
          icon={Wallet}
          tone="violet"
          hint="Net earnings owed to creators"
          index={2}
        />
        <StatCard
          label="Transactions in view"
          value={loading ? "—" : formatNumber(summary.count)}
          icon={ReceiptText}
          tone="ink"
          hint={meta ? `${formatNumber(meta.total)} on record across all pages` : "Matching the current filters"}
          index={3}
        />
      </div>

      {/* Table */}
      {error ? (
        <DashError message={error} onRetry={reload} />
      ) : loading ? (
        <div className="rounded-2xl border border-ink/10 bg-cream p-5">
          <div className="skeleton h-9 w-full rounded-lg" />
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="mt-3 flex items-center gap-4">
              <div className="skeleton h-4 w-28" />
              <div className="skeleton h-4 flex-1" />
              <div className="skeleton hidden h-4 w-24 sm:block" />
              <div className="skeleton h-4 w-16" />
            </div>
          ))}
        </div>
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title={filtersActive ? "No transactions match these filters" : "No paid transactions yet"}
          description={
            filtersActive
              ? "Try a different payment status or search term — transaction IDs, order numbers, buyer names and emails are all searchable."
              : "Once a buyer completes checkout, the paid order, Stripe transaction ID and 10/90 split will be recorded here."
          }
          action={
            filtersActive ? (
              <button type="button" onClick={clearFilters} className="btn-outline">
                Reset to paid transactions
              </button>
            ) : undefined
          }
        />
      ) : (
        <>
          <div className="overflow-hidden rounded-2xl border border-ink/10 bg-cream">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-ink/10 bg-paper/70">
                    {["Order", "Buyer", "Transaction ID", "Status", "Total", "Platform fee", "Seller payout", "Paid on"].map((heading, i) => (
                      <th
                        key={heading}
                        scope="col"
                        className={`whitespace-nowrap px-4 py-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted first:pl-5 last:pr-5 ${i >= 4 && i <= 6 ? "text-right" : ""}`}
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/8">
                  {transactions.map((order, index) => (
                    <motion.tr
                      key={order.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3, delay: Math.min(index, 8) * 0.025 }}
                      className="align-middle transition-colors hover:bg-paper/70"
                    >
                      <td className="whitespace-nowrap px-4 py-3.5 pl-5">
                        <p className="font-mono text-xs font-bold tracking-wide text-ink">{order.orderNumber}</p>
                        <p className="mt-1 font-mono text-[10px] uppercase tracking-wide text-muted">{formatDateTime(order.createdAt)}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <UserAvatar name={order.buyerName} size="xs" />
                          <div className="min-w-0">
                            <p className="max-w-[170px] truncate text-[13px] font-semibold text-ink">{order.buyerName}</p>
                            <p className="max-w-[170px] truncate text-[11.5px] text-muted">{order.buyerEmail}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        {order.transactionId ? (
                          <div className="flex items-center gap-2">
                            <span className="max-w-[150px] truncate font-mono text-[11.5px] text-ink/85" title={order.transactionId}>
                              {order.transactionId}
                            </span>
                            <CopyButton value={order.transactionId} label="Copy" />
                          </div>
                        ) : (
                          <span className="font-mono text-[11px] text-muted">—</span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={order.paymentStatus} />
                          {order.paymentStatus === "paid" && order.couponCode && (
                            <span className="font-mono text-[10px] uppercase tracking-wide text-muted">Coupon {order.couponCode}</span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-[13px] font-bold text-ink">
                        {formatCurrency(order.total)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-[13px] font-semibold text-accent-dark">
                        {formatCurrency(order.platformFee)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-right text-[13px] font-semibold text-moss">
                        {formatCurrency(order.sellerEarnings)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 pr-5 font-mono text-[11px] text-muted">
                        {order.paidAt ? formatDateTime(order.paidAt) : "—"}
                      </td>
                    </motion.tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {meta && meta.totalPages > 1 && (
            <div className="flex flex-col items-center gap-2 pt-1">
              <Pagination page={meta.page} totalPages={meta.totalPages} onChange={setPage} />
              <p className="font-mono text-[10.5px] uppercase tracking-wide text-muted">
                Page {meta.page} of {meta.totalPages} · {formatNumber(meta.total)} matching transactions
              </p>
            </div>
          )}
        </>
      )}

      <div className="flex items-start gap-2.5 rounded-2xl border border-ink/10 bg-cream px-4 py-3.5 text-xs leading-relaxed text-muted">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-moss" />
        <p>
          <span className="font-semibold text-ink">Audit notes:</span> every paid order is split 90% to the creator and 10% to
          PixelMart. The summary cards above are computed from the filtered set, so search by a transaction ID to reconcile a
          single payout. A pending order only becomes <span className="font-semibold text-ink">paid</span> after Stripe confirms
          the Checkout Session on the server.
        </p>
      </div>
    </div>
  );
}
