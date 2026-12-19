"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  BadgePercent,
  Compass,
  Download,
  Heart,
  Package,
  ReceiptText,
  ShoppingBag,
  Sparkles,
  Star,
  Wallet,
} from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { ChartCard, ChartSkeleton, DonutChart, TrendChart } from "@/components/dashboard/charts";
import StatCard from "@/components/dashboard/StatCard";
import { DashError, Panel, SafeImage } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import StatusBadge from "@/components/shared/StatusBadge";
import { useAuth } from "@/components/providers/AuthProvider";
import { getErrorMessage } from "@/lib/axios";
import { downloadPurchasedAsset } from "@/lib/download";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { BuyerAnalytics } from "@/lib/types";
import { formatCurrency, formatDate, formatNumber } from "@/lib/utils";

export default function BuyerOverviewPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useApiData<BuyerAnalytics>(
    () => apiGet<BuyerAnalytics>("/analytics/buyer"),
    []
  );
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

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
          <ChartCard title="Monthly spending" description="Loading your ledger…">
            <ChartSkeleton height={270} />
          </ChartCard>
          <ChartCard title="Where your budget goes" description="Loading categories…">
            <ChartSkeleton height={250} />
          </ChartCard>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <DashError message={error ?? "Buyer analytics are unavailable right now."} onRetry={reload} />;
  }

  const { stats, monthlySpending, categoryDistribution, recentOrders, recentDownloads } = data;
  const avgOrder = stats.paidOrders > 0 ? stats.totalSpent / stats.paidOrders : 0;
  const firstName = user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-6">
      {/* Welcome banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="relative overflow-hidden rounded-3xl border border-ink bg-ink px-6 py-7 text-paper shadow-lift sm:px-8"
      >
        <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-40" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-accent/35 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 right-40 h-48 w-48 rounded-full bg-lime/20 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <p className="eyebrow flex items-center gap-2 text-lime">
              <Sparkles className="h-3.5 w-3.5" />
              Buyer workspace
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-4xl">
              Welcome back, {firstName}.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-paper/65">
              You own <span className="font-semibold text-cream">{formatNumber(stats.totalItems)}</span> assets across{" "}
              <span className="font-semibold text-cream">{formatNumber(stats.paidOrders)}</span> paid orders — and you&apos;ve
              saved <span className="font-semibold text-lime">{formatCurrency(stats.totalSaved)}</span> with coupons.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/explore" className="btn-light btn-sm">
              <Compass className="h-3.5 w-3.5" />
              Explore assets
            </Link>
            <Link
              href="/dashboard/buyer/purchases"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/25 px-4 py-2 text-xs font-semibold text-paper transition hover:border-lime hover:bg-lime hover:text-ink"
            >
              <ReceiptText className="h-3.5 w-3.5" />
              View purchases
            </Link>
          </div>
        </div>
      </motion.section>

      {/* KPI tiles */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard index={0} label="Total spent" value={formatCurrency(stats.totalSpent)} icon={Wallet} tone="accent" hint="Across all paid orders" />
        <StatCard index={1} label="Paid orders" value={formatNumber(stats.paidOrders)} icon={ShoppingBag} tone="ink" hint={`${formatNumber(stats.totalOrders)} orders created in total`} />
        <StatCard index={2} label="Total saved" value={formatCurrency(stats.totalSaved)} icon={BadgePercent} tone="moss" hint="Coupon discounts applied" />
        <StatCard index={3} label="Assets owned" value={formatNumber(stats.totalItems)} icon={Package} tone="violet" hint="Lifetime downloads unlocked" />
        <StatCard index={4} label="Average order" value={formatCurrency(avgOrder)} icon={ReceiptText} tone="sky" hint="Per paid order" />
        <StatCard index={5} label="Reviews written" value={formatNumber(stats.reviewsWritten)} icon={Star} tone="gold" hint="Verified purchase feedback" />
        <StatCard index={6} label="Wishlist" value={formatNumber(stats.wishlistCount)} icon={Heart} tone="rose" hint="Assets saved for later" />
        <StatCard index={7} label="Total orders" value={formatNumber(stats.totalOrders)} icon={Compass} tone="ink" hint="Including pending & cancelled" />
      </div>

      {/* Charts */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <ChartCard
          title="Monthly spending"
          description="What you invested in creative assets, month by month."
          action={
            <Link href="/dashboard/buyer/purchases" className="btn-outline btn-sm">
              Purchases
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {monthlySpending.length > 0 ? (
            <TrendChart
              data={monthlySpending as unknown as Array<Record<string, unknown>>}
              xKey="label"
              currency
              height={280}
              series={[{ key: "spent", label: "Spent", color: "#ff4d24", type: "area" }]}
            />
          ) : (
            <EmptyState
              icon={Wallet}
              title="No spending history yet"
              description="Your monthly spend chart appears after your first paid order."
              action={
                <Link href="/explore" className="btn-primary btn-sm">
                  Browse the catalog
                </Link>
              }
              className="border-0 bg-transparent py-10"
            />
          )}
        </ChartCard>

        <ChartCard title="Category mix" description="Where your purchases concentrate.">
          <DonutChart
            data={categoryDistribution.map((c) => ({ name: c.category, value: c.value }))}
            currency
            height={230}
            centerLabel="Total spent"
            centerValue={formatCurrency(stats.totalSpent)}
            emptyLabel="Nothing purchased yet"
          />
        </ChartCard>
      </div>

      {/* Recent orders + downloads */}
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel
          title="Recent orders"
          description="Your latest receipts and their payment status."
          padded={false}
          action={
            <Link href="/dashboard/buyer/purchases" className="btn-outline btn-sm">
              All orders
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {recentOrders.length === 0 ? (
            <div className="px-5 py-8 sm:px-6">
              <EmptyState
                icon={ShoppingBag}
                title="No orders yet"
                description="When you buy an asset it will show up here with its receipt and instant download."
                action={
                  <Link href="/explore" className="btn-primary btn-sm">
                    Find your first asset
                  </Link>
                }
                className="border-0 bg-transparent py-6"
              />
            </div>
          ) : (
            <ul className="divide-y divide-ink/8">
              {recentOrders.slice(0, 6).map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5 transition hover:bg-ink/[0.025] sm:px-6">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-mono text-[11px] font-semibold uppercase tracking-wide text-ink">{order.orderNumber}</p>
                      <StatusBadge status={order.paymentStatus} />
                    </div>
                    <p className="mt-1 truncate text-[12.5px] text-muted">
                      {order.items.length === 1 ? order.items[0]?.name : `${order.items.length} items`} ·{" "}
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                  <span className="font-display text-base font-extrabold tracking-tight text-ink">
                    {formatCurrency(order.total)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel
          title="Ready to download"
          description="Paid assets you can grab again any time."
          padded={false}
        >
          {recentDownloads.length === 0 ? (
            <div className="px-5 py-8 sm:px-6">
              <EmptyState
                icon={Download}
                title="No downloads yet"
                description="Once an order is paid, every asset in it becomes available here instantly."
                className="border-0 bg-transparent py-6"
              />
            </div>
          ) : (
            <ul className="divide-y divide-ink/8">
              {recentDownloads.slice(0, 6).map((item) => {
                const busy = downloadingId === item.productId;
                return (
                  <li key={`${item.orderId}-${item.productId}`} className="flex items-center gap-3 px-5 py-3 sm:px-6">
                    <SafeImage
                      src={item.thumbnail}
                      alt={item.name}
                      seed={item.productId}
                      wrapperClassName="h-11 w-[70px] rounded-lg border border-ink/10"
                    />
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="block truncate text-[13.5px] font-semibold text-ink transition hover:text-accent-dark"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-0.5 truncate font-mono text-[10.5px] uppercase tracking-wide text-muted">
                        {item.fileType} · {item.orderNumber}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => void handleDownload(item.productId, item.name)}
                      disabled={busy}
                      className="btn-primary btn-sm shrink-0"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {busy ? "Preparing…" : "Download"}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      {/* Quick links */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { href: "/dashboard/buyer/wishlist", icon: Heart, title: "Wishlist", text: `${formatNumber(stats.wishlistCount)} saved assets waiting for you.`, tone: "bg-rose-soft text-[#a62642]" },
          { href: "/dashboard/buyer/reviews", icon: Star, title: "My reviews", text: `${formatNumber(stats.reviewsWritten)} verified reviews published.`, tone: "bg-gold-soft text-[#8a6208]" },
          { href: "/dashboard/buyer/profile", icon: Sparkles, title: "Profile", text: "Update your photo, phone and bio.", tone: "bg-violet-soft text-violet" },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="group flex items-center gap-4 rounded-2xl border border-ink/10 bg-cream p-4 transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift"
          >
            <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${link.tone}`}>
              <link.icon className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink">{link.title}</p>
              <p className="mt-0.5 truncate text-xs text-muted">{link.text}</p>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-ink" />
          </Link>
        ))}
      </div>
    </div>
  );
}
