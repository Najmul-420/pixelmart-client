"use client";

import Link from "next/link";
import {
  ArrowUpRight,
  Banknote,
  BadgePercent,
  CalendarClock,
  PieChart,
  ReceiptText,
  RefreshCw,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { ChartCard, ChartSkeleton, TrendChart } from "@/components/dashboard/charts";
import StatCard from "@/components/dashboard/StatCard";
import { DashError, Panel } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { SellerAnalytics } from "@/lib/types";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

export default function SellerEarningsPage() {
  const { data, loading, error, reload } = useApiData<SellerAnalytics>(
    () => apiGet<SellerAnalytics>("/analytics/seller"),
    []
  );

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-[132px] rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton mt-5 h-7 w-28" />
              <div className="skeleton mt-4 h-3 w-32" />
            </div>
          ))}
        </div>
        <ChartCard title="Revenue trend" description="Loading your earnings…">
          <ChartSkeleton height={280} />
        </ChartCard>
        <div className="skeleton h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (error || !data) {
    return <DashError message={error ?? "Earnings analytics are unavailable right now."} onRetry={reload} />;
  }

  const { stats, monthlySales, recentSales } = data;
  const feeShare = stats.grossRevenue > 0 ? Math.round((stats.platformFee / stats.grossRevenue) * 100) : 10;
  const netShare = 100 - feeShare;
  const avgPerUnit = stats.unitsSold > 0 ? stats.netEarnings / stats.unitsSold : 0;
  const avgOrderValue = stats.totalOrders > 0 ? stats.grossRevenue / stats.totalOrders : 0;

  return (
    <div className="space-y-5">
      {/* KPI tiles */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Gross revenue" value={formatCurrency(stats.grossRevenue)} icon={TrendingUp} tone="accent" hint="Total paid sales" />
        <StatCard index={1} label="Platform fee" value={formatCurrency(stats.platformFee)} icon={BadgePercent} tone="rose" hint={`${feeShare}% marketplace commission`} />
        <StatCard index={2} label="Net earnings" value={formatCurrency(stats.netEarnings)} icon={Wallet} tone="moss" hint={`${netShare}% creator payout`} />
        <StatCard index={3} label="Avg. per unit" value={formatCurrency(avgPerUnit)} icon={Banknote} tone="violet" hint={`${formatNumber(stats.unitsSold)} units · ${formatCurrency(avgOrderValue)} avg. order`} />
      </div>

      {/* Split visual + payout explanation */}
      <div className="grid gap-5 xl:grid-cols-[1.1fr_1fr]">
        <Panel title="How each sale splits" description="Transparent 90/10 revenue share on every paid order.">
          <div className="flex h-12 w-full overflow-hidden rounded-2xl border border-ink/10">
            <div
              className="flex items-center justify-center bg-moss px-3 font-mono text-[11px] font-semibold uppercase tracking-wide text-white"
              style={{ width: `${netShare}%` }}
            >
              You keep {netShare}%
            </div>
            <div
              className="flex items-center justify-center bg-ink px-2 font-mono text-[11px] font-semibold uppercase tracking-wide text-lime"
              style={{ width: `${feeShare}%` }}
            >
              {feeShare}% fee
            </div>
          </div>

          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper/60 px-4 py-3">
              <dt className="flex items-center gap-2.5 text-ink/75">
                <span className="h-2.5 w-2.5 rounded-full bg-accent" />
                Gross sales (what buyers paid)
              </dt>
              <dd className="font-mono text-[13px] font-bold text-ink">{formatCurrency(stats.grossRevenue)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 bg-paper/60 px-4 py-3">
              <dt className="flex items-center gap-2.5 text-ink/75">
                <span className="h-2.5 w-2.5 rounded-full bg-ink" />
                PixelMart platform fee ({feeShare}%)
              </dt>
              <dd className="font-mono text-[13px] font-bold text-[#a62642]">−{formatCurrency(stats.platformFee)}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 rounded-xl border border-moss/25 bg-moss-soft px-4 py-3.5">
              <dt className="flex items-center gap-2.5 font-bold text-moss">
                <span className="h-2.5 w-2.5 rounded-full bg-moss" />
                Your net earnings ({netShare}%)
              </dt>
              <dd className="font-display text-xl font-extrabold tracking-tight text-moss">{formatCurrency(stats.netEarnings)}</dd>
            </div>
          </dl>

          <p className="mt-4 text-xs leading-relaxed text-muted">
            Fees and earnings are recorded per line item at the moment a buyer&apos;s Stripe payment is verified, so this
            ledger always reconciles with the Sales page.
          </p>
        </Panel>

        <Panel title="Payout notes" description="What the numbers above mean for your studio.">
          <ul className="space-y-4">
            {[
              {
                icon: PieChart,
                title: "Flat 10% commission",
                text: "No listing fees, no monthly charges. PixelMart only earns when you make a paid sale — and the fee is deducted automatically in the order ledger.",
              },
              {
                icon: CalendarClock,
                title: "Recognised when payment clears",
                text: "Pending, failed, cancelled or refunded orders never count toward earnings. Only verified paid orders are included in these totals and charts.",
              },
              {
                icon: ReceiptText,
                title: "Auditable line by line",
                text: "Every row on the Sales page shows the price, platform fee, your earning and the Stripe transaction ID so you can reconcile payouts at any time.",
              },
            ].map((item) => (
              <li key={item.title} className="flex gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink text-lime">
                  <item.icon className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="text-sm font-bold text-ink">{item.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-muted">{item.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      {/* Revenue trend */}
      <ChartCard
        title="Revenue trend"
        description="Gross sales vs. net earnings by month."
        action={
          <button type="button" onClick={reload} className="btn-outline btn-sm">
            <RefreshCw className="h-3.5 w-3.5" />
            Refresh
          </button>
        }
      >
        {monthlySales.length > 0 ? (
          <>
            <TrendChart
              data={monthlySales as unknown as Array<Record<string, unknown>>}
              xKey="label"
              currency
              height={300}
              series={[
                { key: "gross", label: "Gross sales", color: "#ff4d24", type: "bar" },
                { key: "net", label: "Net earnings (90%)", color: "#0f6b57", type: "bar" },
              ]}
            />
            {/* Monthly breakdown table */}
            <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10">
              <table className="w-full min-w-[620px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-ink/8 bg-paper/60 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-4 py-3 font-medium">Month</th>
                    <th className="px-4 py-3 text-right font-medium">Orders</th>
                    <th className="px-4 py-3 text-right font-medium">Units</th>
                    <th className="px-4 py-3 text-right font-medium">Gross</th>
                    <th className="px-4 py-3 text-right font-medium">Platform fee</th>
                    <th className="px-4 py-3 text-right font-medium">Net earnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/6">
                  {monthlySales.map((month) => {
                    const fee = Number(month.gross) - Number(month.net);
                    return (
                      <tr key={month.month} className="transition hover:bg-ink/[0.025]">
                        <td className="px-4 py-3 font-medium text-ink">{month.label}</td>
                        <td className="px-4 py-3 text-right font-mono text-[12px] text-muted">{formatNumber(month.orders)}</td>
                        <td className="px-4 py-3 text-right font-mono text-[12px] text-muted">{formatNumber(month.units)}</td>
                        <td className="px-4 py-3 text-right font-mono text-[12px] text-ink">{formatCurrency(month.gross)}</td>
                        <td className="px-4 py-3 text-right font-mono text-[12px] text-[#a62642]">−{formatCurrency(fee)}</td>
                        <td className="px-4 py-3 text-right font-mono text-[12px] font-bold text-moss">{formatCurrency(month.net)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <EmptyState
            icon={TrendingUp}
            title="No earnings history yet"
            description="Your monthly revenue breakdown will appear here after your first paid sale."
            action={
              <Link href="/dashboard/seller/products/add" className="btn-primary btn-sm">
                Add a product
              </Link>
            }
            className="border-0 bg-transparent py-10"
          />
        )}
      </ChartCard>

      {/* Recent earnings */}
      <Panel
        title="Recent earnings"
        description="Latest paid sales credited to your account."
        padded={false}
        action={
          <Link href="/dashboard/seller/sales" className="btn-outline btn-sm">
            Full sales ledger
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        }
      >
        {recentSales.length === 0 ? (
          <div className="px-5 py-8 sm:px-6">
            <EmptyState
              icon={Wallet}
              title="No earnings recorded yet"
              description="Once a buyer pays for one of your products, your 90% share shows up here."
              className="border-0 bg-transparent py-6"
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[13px]">
              <thead>
                <tr className="border-b border-ink/8 bg-paper/50 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                  <th className="px-5 py-3 font-medium sm:px-6">Order</th>
                  <th className="px-3 py-3 font-medium">Buyer</th>
                  <th className="px-3 py-3 font-medium">Product</th>
                  <th className="px-3 py-3 text-right font-medium">Sale price</th>
                  <th className="px-5 py-3 text-right font-medium sm:px-6">Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/6">
                {recentSales.map((sale, index) => (
                  <tr key={`${sale.orderId}-${sale.productId}-${index}`} className="transition hover:bg-ink/[0.025]">
                    <td className="px-5 py-3 sm:px-6">
                      <p className="font-mono text-[11.5px] font-semibold text-ink">{sale.orderNumber}</p>
                      <p className="mt-0.5 text-[11.5px] text-muted">{formatDate(sale.paidAt)}</p>
                    </td>
                    <td className="max-w-[140px] truncate px-3 py-3 text-ink/80">{sale.buyerName}</td>
                    <td className="max-w-[220px] truncate px-3 py-3 font-medium text-ink">{sale.productName}</td>
                    <td className="px-3 py-3 text-right font-mono text-[12px] text-muted">{formatCurrency(sale.price)}</td>
                    <td className="px-5 py-3 text-right font-mono text-[12.5px] font-bold text-moss sm:px-6">
                      +{formatCurrency(sale.sellerEarning)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </div>
  );
}
