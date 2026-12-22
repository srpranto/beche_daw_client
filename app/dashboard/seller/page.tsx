"use client";

import Link from "next/link";
import { Banknote, Package, Tags, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevenueAreaChart, StatusDonut } from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/stat-card";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ChartSkeleton, StatCardSkeleton, TableSkeleton } from "@/components/shared/skeletons";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { useSellerAnalytics } from "@/lib/queries";
import { friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useSession } from "@/lib/auth-client";

export default function SellerOverviewPage() {
  const { data, isPending, isError, error, refetch } = useSellerAnalytics();
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">Hello, {firstName}</h1>
          <p className="text-muted-foreground mt-1">Your shop performance at a glance.</p>
        </div>
        <Button asChild variant="cta">
          <Link href="/dashboard/seller/listings/create">Create listing</Link>
        </Button>
      </div>

      {isPending ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton />
          </div>
          <div className="grid gap-6 lg:grid-cols-2">
            <ChartSkeleton /> <ChartSkeleton />
          </div>
          <TableSkeleton rows={3} />
        </>
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : data ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
            <StatCard label="Total Listings" value={String(data.totalListings)} icon={Tags} hint={`${data.listingsByStatus.approved ?? 0} live · ${data.listingsByStatus.pending ?? 0} pending · ${data.listingsByStatus.sold ?? 0} sold`} />
            <StatCard label="Orders Received" value={String(data.ordersReceived)} icon={Package} hint="All time" />
            <StatCard label="Sales Revenue" value={formatBDT(data.salesRevenue)} icon={Banknote} hint="Paid orders" />
            <StatCard label="Pending Shipments" value={String(data.pendingShipments)} icon={Truck} hint="Confirmed, awaiting shipment" />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <RevenueAreaChart data={data.monthlyRevenue} title="Monthly revenue — last 6 months" />
            <StatusDonut data={data.listingsByStatus} title="Listings by status" />
          </div>

          <section aria-labelledby="recent-sales-heading">
            <h2 id="recent-sales-heading" className="font-display mb-4 text-xl font-semibold">Recent orders</h2>
            {data.recentOrders.length === 0 ? (
              <EmptyState title="No orders yet" description="Share your listings and orders will appear here." action={<Button asChild><Link href="/dashboard/seller/listings/create">Create your first listing</Link></Button>} />
            ) : (
              <div className="bg-card overflow-hidden rounded-2xl shadow-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Buyer</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.recentOrders.map((o) => (
                      <TableRow key={o.id}>
                        <TableCell className="font-medium">{o.title}</TableCell>
                        <TableCell>{o.buyer?.name ?? "—"}</TableCell>
                        <TableCell className="font-semibold">{formatBDT(o.amount)}</TableCell>
                        <TableCell><StatusBadge status={o.status} /></TableCell>
                        <TableCell>{formatDate(o.createdAt)}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
