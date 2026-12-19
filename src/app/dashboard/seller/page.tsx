"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUpRight,
  BadgePercent,
  Clock3,
  Layers,
  Package,
  PlusCircle,
  ReceiptText,
  ShoppingBag,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { ChartCard, ChartSkeleton, DonutChart, TrendChart } from "@/components/dashboard/charts";
import StatCard from "@/components/dashboard/StatCard";
import { DashError, Panel, SafeImage } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import { useAuth } from "@/components/providers/AuthProvider";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { SellerAnalytics } from "@/lib/types";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

export default function SellerOverviewPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApiData<SellerAnalytics>(
    () => apiGet<SellerAnalytics>("/analytics/seller"),
    []
  );

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-36 w-full rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-[132px] rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton mt-5 h-7 w-28" />
              <div className="skeleton mt-4 h-3 w-32" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
          <ChartCard title="Monthly sales" description="Crunching your numbers…">
            <ChartSkeleton height={280} />
          </ChartCard>
          <ChartCard title="Listing health" description="Loading statuses…">
            <ChartSkeleton height={240} />
          </ChartCard>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <DashError message={error ?? "Seller analytics are unavailable right now."} onRetry={reload} />;
  }

  const { stats, productStatus, monthlySales, bestSelling, recentSales } = data;
  const feeRate = stats.grossRevenue > 0 ? Math.round((stats.platformFee / stats.grossRevenue) * 100) : 10;
  const firstName = user?.name?.split(" ")[0] ?? "creator";
  const statusData = [
    { name: "Approved", value: productStatus.approved },
    { name: "Pending review", value: productStatus.pending },
    { name: "Rejected", value: productStatus.rejected },
    { name: "Archived", value: productStatus.archived },
  ];
  const statusColors = ["#0f6b57", "#e2a41b", "#d63a5a", "#8a8175"];

  return (
    <div className="space-y-6">
      {/* Hero strip */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-ink bg-ink px-6 py-7 text-paper shadow-lift sm:px-8"
      >
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-lime/25 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 right-44 h-48 w-48 rounded-full bg-accent/35 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow flex items-center gap-2 text-lime">
              <Layers className="h-3.5 w-3.5" />
              Creator studio
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-4xl">
              Your storefront, {firstName}.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-paper/65">
              <span className="font-semibold text-cream">{formatNumber(stats.unitsSold)}</span> units sold across{" "}
              <span className="font-semibold text-cream">{formatNumber(stats.totalOrders)}</span> orders. You keep{" "}
              <span className="font-semibold text-lime">90%</span> of every sale —{" "}
              <span className="font-semibold text-cream">{formatCurrency(stats.netEarnings)}</span> net earnings so far.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/dashboard/seller/products/add" className="btn-light btn-sm">
              <PlusCircle className="h-3.5 w-3.5" />
              Add a product
            </Link>
            <Link
              href="/dashboard/seller/sales"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/25 px-4 py-2 text-xs font-semibold text-paper transition hover:border-lime hover:bg-lime hover:text-ink"
            >
              <ReceiptText className="h-3.5 w-3.5" />
              View sales
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Status callouts */}
      {(stats.pendingProducts > 0 || stats.rejectedProducts > 0) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {stats.pendingProducts > 0 && (
            <Link
              href="/dashboard/seller/products"
              className="flex items-center gap-3 rounded-2xl border border-gold/30 bg-gold-soft px-4 py-3.5 transition hover:border-gold"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gold text-ink">
                <Clock3 className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold text-[#5c4206]">
                  {stats.pendingProducts} {stats.pendingProducts === 1 ? "product is" : "products are"} awaiting admin review
                </p>
                <p className="mt-0.5 text-xs text-[#8a6208]">Listings go live as soon as they&apos;re approved.</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8a6208]" />
            </Link>
          )}
          {stats.rejectedProducts > 0 && (
            <Link
              href="/dashboard/seller/products"
              className="flex items-center gap-3 rounded-2xl border border-rose/30 bg-rose-soft px-4 py-3.5 transition hover:border-rose"
            >
              <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose text-white">
                <AlertTriangle className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-bold text-[#7c1d31]">
                  {stats.rejectedProducts} {stats.rejectedProducts === 1 ? "product needs" : "products need"} changes
                </p>
                <p className="mt-0.5 text-xs text-[#a62642]">Read the reviewer notes and re-submit to get them live.</p>
              </div>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#a62642]" />
            </Link>
          )}
        </div>
      )}

      {/* KPI tiles */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Gross revenue" value={formatCurrency(stats.grossRevenue)} icon={TrendingUp} tone="accent" hint="Total paid sales before fees" />
        <StatCard index={1} label="Net earnings" value={formatCurrency(stats.netEarnings)} icon={Wallet} tone="moss" hint="Your 90% creator payout" />
        <StatCard index={2} label="Platform fee" value={formatCurrency(stats.platformFee)} icon={BadgePercent} tone="rose" hint={`${feeRate}% marketplace commission`} />
        <StatCard index={3} label="Units sold" value={formatNumber(stats.unitsSold)} icon={ShoppingBag} tone="violet" hint="Licenses delivered to buyers" />
        <StatCard index={4} label="Approved listings" value={formatNumber(stats.approvedProducts)} icon={Package} tone="ink" hint={`${stats.pendingProducts} pending · ${stats.archivedProducts} archived`} />
        <StatCard index={5} label="Paid orders" value={formatNumber(stats.totalOrders)} icon={ReceiptText} tone="sky" hint="Orders containing your products" />
        <StatCard index={6} label="Average rating" value={stats.avgRating > 0 ? stats.avgRating.toFixed(1) : "New"} icon={Star} tone="gold" hint={stats.totalReviews > 0 ? `From ${stats.totalReviews} verified reviews` : "No reviews yet"} />
        <StatCard index={7} label="Total listings" value={formatNumber(stats.totalProducts)} icon={Layers} tone="ink" hint="Every product in your studio" />
      </div>

      {/* Charts */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <ChartCard
          title="Monthly sales"
          description="Gross sales vs. your 90% net earnings per month."
          action={
            <Link href="/dashboard/seller/earnings" className="btn-outline btn-sm">
              Earnings
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {monthlySales.length > 0 ? (
            <TrendChart
              data={monthlySales as unknown as Array<Record<string, unknown>>}
              xKey="label"
              currency
              height={270}
              series={[
                { key: "gross", label: "Gross sales", color: "#ff4d24", type: "bar" },
                { key: "net", label: "Net earnings (90%)", color: "#0f6b57", type: "bar" },
              ]}
            />
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No sales yet"
              description="Once a buyer purchases one of your approved products, monthly sales will be charted here."
              action={
                <Link href="/dashboard/seller/products/add" className="btn-primary btn-sm">
                  Publish your first product
                </Link>
              }
              className="border-0 bg-transparent py-10"
            />
          )}
        </ChartCard>

        <ChartCard title="Listing health" description="Where every product currently stands.">
          <DonutChart
            data={statusData}
            colors={statusColors}
            height={215}
            centerLabel="Total listings"
            centerValue={formatNumber(productStatus.total)}
            emptyLabel="No products yet"
          />
          <div className="mt-4 grid grid-cols-2 gap-2 border-t border-ink/8 pt-4 text-xs">
            <Link href="/dashboard/seller/products" className="rounded-xl border border-ink/10 bg-paper/60 px-3 py-2.5 transition hover:border-ink">
              <span className="block font-mono text-[10px] uppercase tracking-wide text-muted">Live</span>
              <span className="mt-0.5 block text-sm font-bold text-ink">{formatNumber(productStatus.approved)} approved</span>
            </Link>
            <Link href="/dashboard/seller/reviews" className="rounded-xl border border-ink/10 bg-paper/60 px-3 py-2.5 transition hover:border-ink">
              <span className="block font-mono text-[10px] uppercase tracking-wide text-muted">Feedback</span>
              <span className="mt-0.5 block text-sm font-bold text-ink">{formatNumber(stats.totalReviews)} reviews</span>
            </Link>
          </div>
        </ChartCard>
      </div>

      {/* Best selling + recent sales */}
      <div className="grid gap-5 xl:grid-cols-[1fr_1.25fr]">
        <Panel
          title="Best-selling products"
          description="Your top listings ranked by units sold."
          padded={false}
          action={
            <Link href="/dashboard/seller/products" className="btn-outline btn-sm">
              All products
            </Link>
          }
        >
          {bestSelling.length === 0 ? (
            <div className="px-5 py-8 sm:px-6">
              <EmptyState
                icon={Package}
                title="No sales data yet"
                description="Your best sellers will be ranked here as orders come in."
                className="border-0 bg-transparent py-6"
              />
            </div>
          ) : (
            <ul className="divide-y divide-ink/8">
              {bestSelling.map((item, index) => (
                <li key={item.id} className="flex items-center gap-3 px-5 py-3.5 sm:px-6">
                  <span className="w-5 shrink-0 font-mono text-[11px] font-bold text-muted">{String(index + 1).padStart(2, "0")}</span>
                  <SafeImage
                    src={item.thumbnail}
                    alt={item.name}
                    seed={item.id}
                    wrapperClassName="h-11 w-[70px] rounded-lg border border-ink/10"
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.id}`}
                      className="block truncate text-[13.5px] font-semibold text-ink transition hover:text-accent-dark"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 truncate font-mono text-[10.5px] uppercase tracking-wide text-muted">
                      {item.category} · {formatNumber(item.units)} sold
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-display text-sm font-extrabold text-ink">{formatCurrency(item.gross)}</p>
                    <p className="font-mono text-[10px] text-moss">net {formatCurrency(item.net)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Recent sales"
          description="Latest paid orders that include your work."
          padded={false}
          action={
            <Link href="/dashboard/seller/sales" className="btn-outline btn-sm">
              Sales ledger
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {recentSales.length === 0 ? (
            <div className="px-5 py-8 sm:px-6">
              <EmptyState
                icon={ReceiptText}
                title="No sales recorded yet"
                description="When a buyer completes checkout for one of your products, the sale appears here within seconds."
                action={
                  <Link href="/explore" className="btn-outline btn-sm">
                    See what&apos;s live
                  </Link>
                }
                className="border-0 bg-transparent py-6"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-ink/8 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-5 py-3 font-medium sm:px-6">Order</th>
                    <th className="px-3 py-3 font-medium">Buyer</th>
                    <th className="px-3 py-3 font-medium">Product</th>
                    <th className="px-3 py-3 text-right font-medium">Price</th>
                    <th className="px-5 py-3 text-right font-medium sm:px-6">Your share</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/6">
                  {recentSales.slice(0, 8).map((sale, index) => (
                    <tr key={`${sale.orderId}-${sale.productId}-${index}`} className="transition hover:bg-ink/[0.025]">
                      <td className="px-5 py-3 sm:px-6">
                        <p className="font-mono text-[11px] font-semibold text-ink">{sale.orderNumber}</p>
                        <p className="mt-0.5 text-[11px] text-muted">{formatDate(sale.paidAt)}</p>
                      </td>
                      <td className="max-w-[120px] truncate px-3 py-3 text-ink/80">{sale.buyerName}</td>
                      <td className="max-w-[170px] truncate px-3 py-3 font-medium text-ink">{sale.productName}</td>
                      <td className="px-3 py-3 text-right font-mono text-[12px] text-muted">{formatCurrency(sale.price)}</td>
                      <td className="px-5 py-3 text-right font-mono text-[12px] font-bold text-moss sm:px-6">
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
    </div>
  );
}
