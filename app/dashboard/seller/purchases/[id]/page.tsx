"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { OrderDetailCard } from "@/components/dashboard/order-views";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useOrder } from "@/lib/queries";
import { friendlyError } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";

export default function SellerPurchaseDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: order, isPending, isError, error, refetch } = useOrder(id);

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" className="-ml-2">
        <Link href="/dashboard/seller/purchases">
          <ArrowLeft className="size-4" aria-hidden /> Back to purchases
        </Link>
      </Button>
      <h1 className="font-display text-3xl font-bold tracking-tight">Purchase details</h1>

      {isPending ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : isError || !order ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <OrderDetailCard order={order} side="buyer" />
          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <OrderTimeline history={order.statusHistory} />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
