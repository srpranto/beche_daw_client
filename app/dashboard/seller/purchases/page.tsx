"use client";

import { useState } from "react";
import Link from "next/link";
import { Package } from "lucide-react";
import { MobileOrderCards, OrdersTable } from "@/components/dashboard/order-views";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { useMyOrders } from "@/lib/queries";
import { friendlyError } from "@/lib/api";

export default function SellerPurchasesPage() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch } = useMyOrders(page);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">My purchases</h1>
        <p className="text-muted-foreground mt-1">Items you bought from other sellers — same buyer tools as the user dashboard.</p>
      </div>

      {isPending ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState icon={Package} title="No purchases yet" description="When you buy from another seller, it shows up here." action={<Button asChild><Link href="/listings">Browse listings</Link></Button>} />
      ) : (
        <>
          <div className="hidden md:block">
            <OrdersTable orders={data.items} detailHref={(o) => `/dashboard/seller/purchases/${o.id}`} />
          </div>
          <MobileOrderCards orders={data.items} detailHref={(o) => `/dashboard/seller/purchases/${o.id}`} />
          <PaginationBar page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
