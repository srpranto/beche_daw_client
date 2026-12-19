"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { MobileOrderCards, OrdersTable } from "@/components/dashboard/order-views";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useMyOrders } from "@/lib/queries";
import { friendlyError } from "@/lib/api";

const STATUSES = ["all", "pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function MyOrdersPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const { data, isPending, isError, error, refetch } = useMyOrders(page, status === "all" ? undefined : status);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">My orders</h1>
          <p className="text-muted-foreground mt-1">Track payments, deliveries and receipts.</p>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="order-status-filter">Status</Label>
          <Select
            value={status}
            onValueChange={(v) => {
              setStatus(v);
              setPage(1);
            }}
          >
            <SelectTrigger id="order-status-filter" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUSES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s === "all" ? "All statuses" : s[0]!.toUpperCase() + s.slice(1)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isPending ? (
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description={status === "all" ? "You haven't placed any orders yet. Find something you love in the bazaar." : `No ${status} orders right now.`}
          action={
            <Button asChild>
              <Link href="/listings">Browse listings</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="hidden md:block">
            <OrdersTable orders={data.items} detailHref={(o) => `/dashboard/user/orders/${o.id}`} />
          </div>
          <MobileOrderCards orders={data.items} detailHref={(o) => `/dashboard/user/orders/${o.id}`} />
          <PaginationBar page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
