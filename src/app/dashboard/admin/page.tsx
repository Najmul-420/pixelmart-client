"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  BadgePercent,
  BadgeCheck,
  CreditCard,
  Layers,
  Package,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import { ChartCard, ChartSkeleton, DonutChart, TrendChart } from "@/components/dashboard/charts";
import StatCard from "@/components/dashboard/StatCard";
import { DashError, Panel, UserAvatar } from "@/components/dashboard/ui";
import EmptyState from "@/components/shared/EmptyState";
import { apiGet } from "@/lib/http";
import { useApiData } from "@/lib/hooks";
import type { AdminAnalytics } from "@/lib/types";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function AdminOverviewPage() {
  const { data, loading, error, reload } = useApiData<AdminAnalytics>(
    () => apiGet<AdminAnalytics>("/analytics/admin"),
    []
  );

  if (loading) {
    return (
      <div className="space-y-5">
        <div className="skeleton h-36 w-full rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-[132px] rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton mt-5 h-7 w-24" />
              <div className="skeleton mt-4 h-3 w-28" />
            </div>
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-[132px] rounded-2xl border border-ink/10 bg-cream p-5">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton mt-5 h-7 w-24" />
              <div className="skeleton mt-4 h-3 w-28" />
            </div>
          ))}
        </div>
        <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
          <ChartCard title="Revenue & payouts" description="Loading platform ledger…">
            <ChartSkeleton height={300} />
          </ChartCard>
          <ChartCard title="Registrations" description="Loading signups…">
            <ChartSkeleton height={280} />
          </ChartCard>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return <DashError message={error ?? "Admin analytics are unavailable right now."} onRetry={reload} />;
  }

  const { stats, monthlyRevenue, monthlyRegistrations, categoryDistribution, topSellers } = data;
  const paidShare = stats.totalOrders > 0 ? Math.round((stats.paidOrders / stats.totalOrders) * 100) : 0;
  const feeShare = stats.grossRevenue > 0 ? Math.round((stats.platformFee / stats.grossRevenue) * 100) : 0;

  const quickActions = [
    {
      href: "/dashboard/admin/sellers",
      icon: Store,
      title: "Seller applications",
      text: stats.pendingApplications > 0 ? `${stats.pendingApplications} awaiting review` : "All caught up",
      badge: stats.pendingApplications > 0 ? stats.pendingApplications : null,
      tone: "bg-gold-soft text-[#8a6208]",
    },
    {
      href: "/dashboard/admin/products",
      icon: PackageCheck,
      title: "Product moderation",
      text: stats.pendingProducts > 0 ? `${stats.pendingProducts} listings pending` : "Queue is clear",
      badge: stats.pendingProducts > 0 ? stats.pendingProducts : null,
      tone: "bg-accent-soft text-accent-dark",
    },
    {
      href: "/dashboard/admin/orders",
      icon: ReceiptText,
      title: "Orders",
      text: `${formatNumber(stats.totalOrders)} orders · ${formatNumber(stats.paidOrders)} paid`,
      badge: null,
      tone: "bg-sky-soft text-sky",
    },
    {
      href: "/dashboard/admin/payments",
      icon: CreditCard,
      title: "Payments audit",
      text: `${formatCurrency(stats.platformFee)} platform fees retained`,
      badge: null,
      tone: "bg-moss-soft text-moss",
    },
    {
      href: "/dashboard/admin/users",
      icon: Users,
      title: "Users & roles",
      text: `${formatNumber(stats.activeUsers)} active · ${formatNumber(stats.blockedUsers)} blocked`,
      badge: null,
      tone: "bg-violet-soft text-violet",
    },
    {
      href: "/dashboard/admin/reviews",
      icon: Star,
      title: "Review moderation",
      text: `${formatNumber(stats.totalReviews)} reviews published`,
      badge: null,
      tone: "bg-rose-soft text-[#a62642]",
    },
    {
      href: "/dashboard/admin/coupons",
      icon: BadgePercent,
      title: "Coupons",
      text: `${formatNumber(stats.totalCoupons)} discount codes configured`,
      badge: null,
      tone: "bg-gold-soft text-[#8a6208]",
    },
    {
      href: "/dashboard/admin/categories",
      icon: Layers,
      title: "Categories",
      text: "Structure the marketplace catalog",
      badge: null,
      tone: "bg-ink text-lime",
    },
  ];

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
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-violet/40 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-24 right-48 h-48 w-48 rounded-full bg-accent/35 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow flex items-center gap-2 text-lime">
              <ShieldCheck className="h-3.5 w-3.5" />
              Admin control room
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold leading-[1.05] tracking-tight text-cream sm:text-4xl">
              PixelMart at a glance.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-paper/65">
              <span className="font-semibold text-cream">{formatCurrency(stats.grossRevenue)}</span> in paid volume across{" "}
              <span className="font-semibold text-cream">{formatNumber(stats.paidOrders)}</span> orders, with{" "}
              <span className="font-semibold text-lime">{formatCurrency(stats.platformFee)}</span> in platform fees (
              {feeShare}% of revenue) and {formatCurrency(stats.sellerPayouts)} owed to creators.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href="/dashboard/admin/products" className="btn-light btn-sm">
              <PackageCheck className="h-3.5 w-3.5" />
              Review products{stats.pendingProducts > 0 ? ` (${stats.pendingProducts})` : ""}
            </Link>
            <Link
              href="/dashboard/admin/sellers"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-paper/25 px-4 py-2 text-xs font-semibold text-paper transition hover:border-lime hover:bg-lime hover:text-ink"
            >
              <Store className="h-3.5 w-3.5" />
              Seller queue{stats.pendingApplications > 0 ? ` (${stats.pendingApplications})` : ""}
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Revenue & payouts */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Wallet className="h-4 w-4 text-accent-dark" />
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">Revenue &amp; payouts</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
          <StatCard index={0} label="Gross revenue" value={formatCurrency(stats.grossRevenue)} icon={TrendingUp} tone="accent" hint={`${formatNumber(stats.paidOrders)} paid orders · ${paidShare}% conversion`} />
          <StatCard index={1} label="Platform fees" value={formatCurrency(stats.platformFee)} icon={BadgePercent} tone="moss" hint={`${feeShare}% commission retained`} />
          <StatCard index={2} label="Seller payouts" value={formatCurrency(stats.sellerPayouts)} icon={Wallet} tone="violet" hint="90% creator share owed" />
          <StatCard index={3} label="Pre-discount subtotal" value={formatCurrency(stats.subtotalRevenue)} icon={ReceiptText} tone="sky" hint="Order value before coupons" />
          <StatCard index={4} label="Discounts given" value={formatCurrency(stats.totalDiscounts)} icon={BadgePercent} tone="gold" hint={`${formatNumber(stats.totalCoupons)} coupon codes exist`} />
          <StatCard index={5} label="Units sold" value={formatNumber(stats.unitsSold)} icon={ShoppingBag} tone="rose" hint="Digital licenses delivered" />
        </div>
      </div>

      {/* Platform health */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Activity className="h-4 w-4 text-accent-dark" />
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">Platform health</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard index={0} label="Total users" value={formatNumber(stats.totalUsers)} icon={Users} tone="ink" hint={`${formatNumber(stats.activeUsers)} active · ${formatNumber(stats.blockedUsers)} blocked`} />
          <StatCard index={1} label="Buyers" value={formatNumber(stats.buyers)} icon={UserCheck} tone="sky" hint="Customers who can purchase & review" />
          <StatCard index={2} label="Sellers" value={formatNumber(stats.sellers)} icon={Store} tone="violet" hint={`${formatNumber(stats.pendingApplications)} seller applications pending`} />
          <StatCard index={3} label="Admins" value={formatNumber(stats.admins)} icon={ShieldCheck} tone="ink" hint="Last active admin is protected" />
          <StatCard index={4} label="Approved products" value={formatNumber(stats.approvedProducts)} icon={Package} tone="moss" hint={`${formatNumber(stats.totalProducts)} total listings`} />
          <StatCard index={5} label="Pending moderation" value={formatNumber(stats.pendingProducts)} icon={PackageCheck} tone="gold" hint={`${formatNumber(stats.rejectedProducts)} rejected · ${formatNumber(stats.archivedProducts)} archived`} />
          <StatCard index={6} label="Paid orders" value={formatNumber(stats.paidOrders)} icon={ShoppingBag} tone="accent" hint={`${formatNumber(stats.totalOrders)} orders created in total`} />
          <StatCard index={7} label="Reviews" value={formatNumber(stats.totalReviews)} icon={Star} tone="rose" hint="Verified purchase feedback across catalog" />
        </div>
      </div>

      {/* Revenue chart + registrations */}
      <div className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
        <ChartCard
          title="Revenue & payouts"
          description="Gross paid revenue (line) split into creator payouts and platform fees (stacked bars)."
          action={
            <Link href="/dashboard/admin/payments" className="btn-outline btn-sm">
              Payments
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          }
        >
          {monthlyRevenue.length > 0 ? (
            <TrendChart
              data={monthlyRevenue as unknown as Array<Record<string, unknown>>}
              xKey="label"
              currency
              height={300}
              series={[
                { key: "payouts", label: "Seller payouts (90%)", color: "#5b4bff", type: "bar", stackId: "split" },
                { key: "fees", label: "Platform fees (10%)", color: "#0f6b57", type: "bar", stackId: "split" },
                { key: "revenue", label: "Gross revenue", color: "#ff4d24", type: "line" },
              ]}
            />
          ) : (
            <EmptyState
              icon={TrendingUp}
              title="No paid revenue yet"
              description="Once buyers complete checkout, gross revenue, fees and payouts will be charted here month by month."
              className="border-0 bg-transparent py-10"
            />
          )}
        </ChartCard>

        <ChartCard title="New registrations" description="Accounts created per month.">
          {monthlyRegistrations.length > 0 ? (
            <TrendChart
              data={monthlyRegistrations as unknown as Array<Record<string, unknown>>}
              xKey="label"
              height={280}
              series={[{ key: "users", label: "New users", color: "#2478f0", type: "area" }]}
            />
          ) : (
            <EmptyState
              icon={UserPlus}
              title="No signups yet"
              description="Registration trends appear as new buyers and sellers join."
              className="border-0 bg-transparent py-10"
            />
          )}
        </ChartCard>
      </div>

      {/* Category revenue + top sellers */}
      <div className="grid gap-5 xl:grid-cols-[1fr_1.5fr]">
        <ChartCard title="Revenue by category" description="Which catalog categories drive paid volume.">
          <DonutChart
            data={categoryDistribution.map((c) => ({ name: c.category, value: c.revenue }))}
            currency
            height={225}
            centerLabel="Paid revenue"
            centerValue={formatCurrency(stats.grossRevenue)}
            emptyLabel="No category sales yet"
          />
        </ChartCard>

        <Panel
          title="Top sellers"
          description="Creators ranked by paid revenue."
          padded={false}
          action={
            <Link href="/dashboard/admin/users" className="btn-outline btn-sm">
              All users
            </Link>
          }
        >
          {topSellers.length === 0 ? (
            <div className="px-5 py-8 sm:px-6">
              <EmptyState
                icon={Store}
                title="No seller revenue yet"
                description="Top performers will be ranked here as paid orders come in."
                className="border-0 bg-transparent py-6"
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-[13px]">
                <thead>
                  <tr className="border-b border-ink/8 bg-paper/50 font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
                    <th className="px-5 py-3 font-medium sm:px-6">#</th>
                    <th className="px-3 py-3 font-medium">Seller</th>
                    <th className="px-3 py-3 text-right font-medium">Units</th>
                    <th className="px-3 py-3 text-right font-medium">Revenue</th>
                    <th className="px-5 py-3 text-right font-medium sm:px-6">Net payout</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ink/6">
                  {topSellers.slice(0, 8).map((seller, index) => (
                    <tr key={seller.sellerId} className="transition hover:bg-ink/[0.025]">
                      <td className="px-5 py-3 font-mono text-[11px] font-bold text-muted sm:px-6">
                        {String(index + 1).padStart(2, "0")}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex items-center gap-3">
                          <UserAvatar name={seller.name} image={seller.image} size="sm" />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="max-w-[160px] truncate text-[13px] font-semibold text-ink">{seller.name}</p>
                              {seller.isVerifiedSeller && <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-moss" aria-label="Verified creator" />}
                            </div>
                            <p className="max-w-[190px] truncate text-[11.5px] text-muted">{seller.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-right font-mono text-[12px] text-muted">{formatNumber(seller.units)}</td>
                      <td className="px-3 py-3 text-right font-mono text-[12px] font-semibold text-ink">{formatCurrency(seller.revenue)}</td>
                      <td className="px-5 py-3 text-right font-mono text-[12px] font-bold text-moss sm:px-6">{formatCurrency(seller.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
      </div>

      {/* Quick actions */}
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-accent-dark" />
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">Management shortcuts</h3>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {quickActions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group relative flex h-full items-start gap-3.5 rounded-2xl border border-ink/10 bg-cream p-4 transition hover:-translate-y-0.5 hover:border-ink/25 hover:shadow-lift"
            >
              <span className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${action.tone}`}>
                <action.icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-ink">{action.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-muted">{action.text}</p>
              </div>
              {action.badge ? (
                <span className="inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-full bg-accent px-1.5 font-mono text-[10.5px] font-bold text-white">
                  {action.badge}
                </span>
              ) : (
                <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:text-ink" />
              )}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
