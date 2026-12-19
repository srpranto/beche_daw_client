"use client";

import Link from "next/link";
import { Heart, Package, Star, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SpendingBarChart } from "@/components/dashboard/charts";
import { StatCard } from "@/components/dashboard/stat-card";
import { OrdersTable, type OrderRow } from "@/components/dashboard/order-views";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ChartSkeleton, StatCardSkeleton, TableSkeleton } from "@/components/shared/skeletons";
import { useBuyerAnalytics } from "@/lib/queries";
import { formatBDT, formatDate } from "@/lib/format";
import { friendlyError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import type { OrderStatus, PaymentStatus } from "@/types/api";

const recentToOrder = (r: { id: string; title: string; image: string; amount: number; status: string; paymentStatus: string; createdAt: string }): OrderRow => ({
  id: r.id,
  listingId: "",
  amount: r.amount,
  status: r.status as OrderStatus,
  paymentStatus: r.paymentStatus as PaymentStatus,
  createdAt: r.createdAt,
  listingSnapshot: { title: r.title, image: r.image, price: r.amount, condition: "used" },
});

export default function UserOverviewPage() {
  const { data: analytics, isPending, isError, error, refetch } = useBuyerAnalytics();
  const { data: session } = useSession();
  const firstName = session?.user?.name?.split(" ")[0] ?? "there";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Hello, {firstName}</h1>
        <p className="text-muted-foreground mt-1">Your orders, spending and reviews at a glance.</p>
      </div>

      {isPending ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCardSkeleton /> <StatCardSkeleton /> <StatCardSkeleton />
          </div>
          <ChartSkeleton />
          <TableSkeleton rows={3} />
        </>
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : analytics ? (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard label="Total Orders" value={String(analytics.totalOrders)} icon={Package} hint="All statuses" />
            <StatCard label="Total Spent" value={formatBDT(analytics.totalSpent)} icon={Wallet} hint="Paid orders only" />
            <StatCard label="Wishlist Items" value={String(analytics.wishlistCount)} icon={Heart} hint="Saved for later" />
          </div>

          <SpendingBarChart data={analytics.monthlySpending} title="Monthly spending — last 6 months" />

          <section aria-labelledby="recent-orders-heading">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="recent-orders-heading" className="font-display text-xl font-semibold">Recent orders</h2>
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/user/orders">View all orders</Link>
              </Button>
            </div>
            {analytics.recentOrders.length === 0 ? (
              <EmptyState
                title="No orders yet"
                description="When you buy something, it will show up here with its delivery timeline."
                action={
                  <Button asChild>
                    <Link href="/listings">Browse listings</Link>
                  </Button>
                }
              />
            ) : (
              <div className="hidden md:block">
                <OrdersTable orders={analytics.recentOrders.map(recentToOrder)} detailHref={(o) => `/dashboard/user/orders/${o.id}`} />
              </div>
            )}
            {analytics.recentOrders.length > 0 ? (
              <div className="mt-4 space-y-2 md:hidden">
                {analytics.recentOrders.map((o) => (
                  <Link key={o.id} href={`/dashboard/user/orders/${o.id}`} className="bg-card flex items-center gap-3 rounded-2xl border border-border p-3 shadow-sm">
                    {o.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- small order thumbnail; uploaded URLs
                      <img src={o.image} alt="" className="size-11 rounded-lg object-cover" />
                    ) : (
                      <span className="bg-surface size-11 rounded-lg" aria-hidden />
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{o.title}</span>
                      <span className="text-muted-foreground text-xs">{formatDate(o.createdAt)}</span>
                    </span>
                    <span className="font-semibold">{formatBDT(o.amount)}</span>
                  </Link>
                ))}
              </div>
            ) : null}
          </section>

          <section aria-labelledby="recent-reviews-heading">
            <h2 id="recent-reviews-heading" className="font-display mb-4 text-xl font-semibold">Recent reviews</h2>
            {analytics.recentReviews.length === 0 ? (
              <EmptyState icon={Star} title="No reviews yet" description="After an order is delivered, you can review the seller here." />
            ) : (
              <ul className="space-y-3">
                {analytics.recentReviews.map((review) => (
                  <li key={review.id} className="bg-card rounded-2xl border border-border p-4 shadow-sm">
                    <p className="flex items-center gap-1" aria-label={`${review.rating} stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={i < review.rating ? "fill-accent text-accent size-4" : "text-border size-4"} aria-hidden />
                      ))}
                      <span className="text-muted-foreground ml-2 text-xs">{formatDate(review.createdAt)}</span>
                    </p>
                    <p className="mt-2 text-sm">{review.comment}</p>
                    <Link href={`/listings/${review.listingId}`} className="text-primary mt-2 inline-block text-sm font-medium hover:underline">
                      View listing
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
