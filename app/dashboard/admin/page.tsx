"use client";

import Link from "next/link";
import { Banknote, Clock, Package, Store, Tags, Users } from "lucide-react";
import { ApprovalTrendChart, PopularCategoriesChart, RevenueAreaChart, StatusDonut, TrendChart } from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/stat-card";
import { Button } from "@/components/ui/button";
import { ErrorState } from "@/components/shared/error-state";
import { ChartSkeleton, StatCardSkeleton } from "@/components/shared/skeletons";
import { useAdminAnalytics } from "@/lib/queries";
import { friendlyError } from "@/lib/api";
import { formatBDT } from "@/lib/format";

export default function AdminOverviewPage() {
  const { data, isPending, isError, error, refetch } = useAdminAnalytics();

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Platform overview</h1>
          <p className="text-muted-foreground mt-1">Users, listings, orders and revenue for the whole platform.</p>
        </div>
        {data && data.pendingSellers > 0 ? (
          <Button asChild variant="cta">
            <Link href="/dashboard/admin/sellers">
              <Clock className="size-4" aria-hidden /> Review {data.pendingSellers} pending application{data.pendingSellers === 1 ? "" : "s"}
            </Link>
          </Button>
        ) : null}
      </div>

      {isPending ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
            <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartSkeleton /> <ChartSkeleton />
          </div>
        </>
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
            <StatCard label="Total Users" value={String(data.totalUsers)} icon={Users} hint="All accounts" />
            <StatCard label="Total Sellers" value={String(data.totalSellers)} icon={Store} hint={`${data.pendingSellers} pending review`} />
            <StatCard label="Total Listings" value={String(data.totalListings)} icon={Tags} hint={`${data.listingsByStatus.approved ?? 0} live`} />
            <StatCard label="Total Orders" value={String(data.totalOrders)} icon={Package} hint="All statuses" />
            <StatCard label="Total Revenue" value={formatBDT(data.totalRevenue)} icon={Banknote} hint="Paid payments" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <TrendChart orders={data.monthlyOrders} listings={data.monthlyListings} />
            <RevenueAreaChart data={data.monthlyRevenue} title="Revenue per month" />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <StatusDonut data={data.listingsByStatus} title="Listings by status" />
            <PopularCategoriesChart data={data.popularCategories} />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section aria-labelledby="apps-heading" className="bg-card flex flex-col rounded-2xl p-5 shadow-card">
              <h2 id="apps-heading" className="font-display text-lg font-semibold">Seller applications</h2>
              <p className="text-muted-foreground mt-1 text-sm">
                Pending: <strong className="text-ink">{data.applicationsByStatus.pending ?? 0}</strong> · Approved:{" "}
                <strong className="text-ink">{data.applicationsByStatus.approved ?? 0}</strong> · Rejected:{" "}
                <strong className="text-ink">{data.applicationsByStatus.rejected ?? 0}</strong>
              </p>
              <Button asChild variant="outline" size="sm" className="mt-auto w-fit">
                <Link href="/dashboard/admin/sellers">Manage sellers & applications</Link>
              </Button>
            </section>
            <ApprovalTrendChart data={data.approvalTrend} />
          </div>
        </>
      ) : null}
    </div>
  );
}
