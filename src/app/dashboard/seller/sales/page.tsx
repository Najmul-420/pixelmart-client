"use client";

import Link from "next/link";
import {
  BadgePercent,
  ReceiptText,
  RefreshCw,
  Search,
  ShoppingBag,
  TrendingUp,
  Wallet,
  X,
} from "lucide-react";
import { useState } from "react";
import StatCard from "@/components/dashboard/StatCard";
import { CopyButton, DashError, Panel, SafeImage } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import { apiGetWithMeta } from "@/lib/http";
import { useApiData, useDebouncedValue } from "@/lib/hooks";
import type { SellerSaleRow, SellerSalesSummary } from "@/lib/types";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/utils";

export default function SellerSalesPage() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebouncedValue(search.trim(), 350);

  const { data, loading, error, reload } = useApiData<{ data: SellerSaleRow[]; meta: SellerSalesSummary }>(
    () =>
      apiGetWithMeta<SellerSaleRow[], SellerSalesSummary>("/orders/seller/sales", {
        search: debouncedSearch || undefined,
      }),
    [debouncedSearch]
  );

  const rows = data?.data ?? [];
  const summary: SellerSalesSummary = data?.meta ?? {
    gross: 0,
    fee: 0,
    net: 0,
    units: 0,
    orderCount: 0,
    commissionRate: 10,
  };
  const feePct = Math.round((summary.commissionRate || 0.1) <= 1 ? (summary.commissionRate || 0.1) * 100 : summary.commissionRate);

  return (
    <div className="space-y-5">
      {/* Summary tiles */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          index={0}
          label="Gross sales"
          value={loading && !data ? "—" : formatCurrency(summary.gross)}
          icon={TrendingUp}
          tone="accent"
          hint={debouncedSearch ? "Matching your search" : "Paid line items before fees"}
        />
        <StatCard
          index={1}
          label={`Platform fee (${feePct}%)`}
          value={loading && !data ? "—" : formatCurrency(summary.fee)}
          icon={BadgePercent}
          tone="rose"
          hint="PixelMart marketplace commission"
        />
        <StatCard
          index={2}
          label="Net earnings"
          value={loading && !data ? "—" : formatCurrency(summary.net)}
          icon={Wallet}
          tone="moss"
          hint={`${100 - feePct}% creator payout`}
        />
        <StatCard
          index={3}
          label="Units sold"
          value={loading && !data ? "—" : formatNumber(summary.units)}
          icon={ShoppingBag}
          tone="violet"
          hint={`Across ${formatNumber(summary.orderCount)} paid ${summary.orderCount === 1 ? "order" : "orders"}`}
        />
      </div>

      {/* Search + table */}
      <Panel
        title="Sales ledger"
        description="Every paid order line containing one of your products, newest first."
        padded={false}
        action={
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative w-full min-w-[190px] sm:w-64">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Order #, buyer email or product…"
                aria-label="Search sales"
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
            <button type="button" onClick={reload} disabled={loading} className="btn-outline btn-sm">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        }
      >
        {error ? (
          <div className="p-5 sm:p-6">
            <DashError message={error} onRetry={reload} />
          </div>
        ) : loading ? (
          <div className="space-y-3 p-5 sm:p-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="skeleton h-11 w-16 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-3.5 w-1/3" />
                  <div className="skeleton h-3 w-1/4" />
                </div>
                <div className="skeleton h-4 w-20" />
              </div>
            ))}
          </div>
        ) : rows.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              icon={ReceiptText}
              title={debouncedSearch ? "No sales match your search" : "No paid sales yet"}
              description={
                debouncedSearch
                  ? "Try a different order number, buyer email or product name, or clear the search to see every sale."
                  : "When a buyer completes checkout for one of your products, the sale will appear here with its fee breakdown and transaction ID."
              }
              action={
                debouncedSearch ? (
                  <button type="button" onClick={() => setSearch("")} className="btn-outline btn-sm">
                    Clear search
                  </button>
                ) : (
                  <Link href="/dashboard/seller/products" className="btn-primary btn-sm">
                    View my products
                  </Link>
                )
              }
              className="border-0 bg-transparent py-8"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-ink/8 bg-paper/50 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-5 py-3.5 font-medium sm:px-6">Order &amp; date</th>
                  <th className="px-3 py-3.5 font-medium">Buyer</th>
                  <th className="px-3 py-3.5 font-medium">Product</th>
                  <th className="px-3 py-3.5 text-right font-medium">Price</th>
                  <th className="px-3 py-3.5 text-right font-medium">Fee ({feePct}%)</th>
                  <th className="px-3 py-3.5 text-right font-medium">Your earning</th>
                  <th className="px-5 py-3.5 font-medium sm:px-6">Transaction</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {rows.map((row, index) => (
                  <tr key={`${row.orderId}-${row.productId}-${index}`} className="align-top transition hover:bg-ink/[0.025]">
                    <td className="px-5 py-3.5 sm:px-6">
                      <p className="font-mono text-[11.5px] font-semibold text-ink">{row.orderNumber}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted">{formatDateTime(row.paidAt ?? row.createdAt)}</p>
                    </td>
                    <td className="max-w-[170px] px-3 py-3.5">
                      <p className="truncate font-medium text-ink">{row.buyerName}</p>
                      <p className="mt-0.5 truncate text-[11.5px] text-muted">{row.buyerEmail}</p>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-2.5">
                        <SafeImage
                          src={row.thumbnail}
                          alt={row.productName}
                          seed={row.productId}
                          wrapperClassName="h-10 w-14 rounded-md border border-ink/10"
                        />
                        <div className="min-w-0">
                          <p className="max-w-[190px] truncate font-medium text-ink" title={row.productName}>
                            {row.productName}
                          </p>
                          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wide text-muted">
                            {row.category} · {row.fileType}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-right font-mono text-[12px] text-ink">{formatCurrency(row.price)}</td>
                    <td className="px-3 py-3.5 text-right font-mono text-[12px] text-[#a62642]">−{formatCurrency(row.platformFee)}</td>
                    <td className="px-3 py-3.5 text-right font-mono text-[12.5px] font-bold text-moss">+{formatCurrency(row.sellerEarning)}</td>
                    <td className="px-5 py-3.5 sm:px-6">
                      {row.transactionId ? (
                        <div className="flex max-w-[190px] items-center gap-1.5">
                          <span className="truncate font-mono text-[10.5px] text-muted" title={row.transactionId}>
                            {row.transactionId}
                          </span>
                          <CopyButton value={row.transactionId} label="" className="shrink-0 px-1.5" />
                        </div>
                      ) : (
                        <span className="font-mono text-[10.5px] text-muted">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <p className="text-center text-xs leading-relaxed text-muted">
        PixelMart keeps a flat {feePct}% platform fee on each sale; the remaining {100 - feePct}% is your creator payout.
        Figures above are computed live from paid orders{debouncedSearch ? " matching your search" : ""}.
      </p>
    </div>
  );
}
