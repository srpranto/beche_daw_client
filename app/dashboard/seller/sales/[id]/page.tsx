"use client";

import { use } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, Truck } from "lucide-react";
import { toast } from "sonner";
import { OrderDetailCard } from "@/components/dashboard/order-views";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { ErrorState } from "@/components/shared/error-state";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useOrder } from "@/lib/queries";
import { api, friendlyError } from "@/lib/api";
import { Skeleton } from "@/components/ui/skeleton";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";

export default function SellerSaleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const { data: order, isPending, isError, error, refetch } = useOrder(id);

  const ship = useMutation({
    mutationFn: () => api.patch(`/seller/sales/${id}/ship`),
    onSuccess: () => {
      toast.success("Order marked as shipped");
      void queryClient.invalidateQueries({ queryKey: ["order", id] });
      void queryClient.invalidateQueries({ queryKey: ["seller-sales"] });
      void queryClient.invalidateQueries({ queryKey: ["analytics-seller"] });
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" className="-ml-2">
        <Link href="/dashboard/seller/sales">
          <ArrowLeft className="size-4" aria-hidden /> Back to sales
        </Link>
      </Button>
      <h1 className="font-display text-3xl font-bold tracking-tight">Sale details</h1>

      {isPending ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-72 w-full" />
          <Skeleton className="h-72 w-full" />
        </div>
      ) : isError || !order ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {order.status === "confirmed" ? (
              <ConfirmDialog
                trigger={
                  <Button disabled={ship.isPending} className="w-full sm:w-auto">
                    {ship.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Truck className="size-4" aria-hidden />} Mark as shipped
                  </Button>
                }
                title="Mark this order shipped?"
                description="Confirm you have handed the item to the courier. The buyer will be notified."
                confirmLabel="Yes, shipped"
                onConfirm={() => ship.mutate()}
              />
            ) : null}
            <OrderDetailCard order={order} side="seller" />
          </div>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Timeline</CardTitle>
              </CardHeader>
              <CardContent>
                <OrderTimeline history={order.statusHistory} />
              </CardContent>
            </Card>
            {order.buyer && "name" in order.buyer ? (
              <Card>
                <CardHeader>
                  <CardTitle>Buyer</CardTitle>
                </CardHeader>
                <CardContent className="text-sm">
                  <p className="font-semibold">{order.buyer.name}</p>
                  <p className="text-muted-foreground">{order.buyer.email}</p>
                  <p className="text-muted-foreground mt-1">
                    Ship to: {order.shippingAddress.line1}, {order.shippingAddress.city} {order.shippingAddress.postalCode} · {order.shippingAddress.phone}
                  </p>
                </CardContent>
              </Card>
            ) : null}
            {order.refundRequest ? (
              <p className="rounded-2xl border border-accent/40 bg-accent/10 px-4 py-3 text-sm" role="status">
                Buyer requested a refund: {order.refundRequest.reason}
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
