"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Loader2, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { api, friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import type { Order } from "@/types/api";

export default function AdminOrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const queryClient = useQueryClient();
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const { data: order, isPending, isError, error, refetch } = useQuery({
    queryKey: ["admin-order-detail", id],
    queryFn: () => api.get<Order>(`/admin/orders/${id}`),
  });

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-order-detail", id] });
    void queryClient.invalidateQueries({ queryKey: ["analytics-admin"] });
  }

  const refund = useMutation({
    mutationFn: () => api.post(`/admin/orders/${id}/refund`),
    onSuccess: () => {
      toast.success("Refund processed via Stripe");
      setBusyAction(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(friendlyError(err));
      setBusyAction(null);
    },
  });

  const dismiss = useMutation({
    mutationFn: () => api.post(`/admin/orders/${id}/dismiss-refund`),
    onSuccess: () => {
      toast.success("Refund request dismissed");
      setBusyAction(null);
      invalidate();
    },
    onError: (err) => {
      toast.error(friendlyError(err));
      setBusyAction(null);
    },
  });

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" className="-ml-2">
        <Link href="/dashboard/admin/orders">
          <ArrowLeft className="size-4" aria-hidden /> Back to orders
        </Link>
      </Button>
      <h1 className="font-display text-3xl font-bold tracking-tight">Order #{id.slice(-8)}</h1>

      {isPending ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      ) : isError || !order ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Order record</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={order.paymentStatus} />
                <StatusBadge status={order.status} />
                <span className="font-display text-xl font-bold">{formatBDT(order.amount)}</span>
              </div>
              <dl className="grid grid-cols-2 gap-3">
                <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Item</dt><dd className="font-medium">{order.listingSnapshot.title}</dd></div>
                <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Placed</dt><dd className="font-medium">{formatDate(order.createdAt)}</dd></div>
                <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Buyer</dt><dd className="font-medium">{order.buyer && "name" in order.buyer ? `${order.buyer.name} (${order.buyer.email})` : "—"}</dd></div>
                <div className="bg-surface rounded-xl p-3"><dt className="text-muted-foreground text-xs">Seller</dt><dd className="font-medium">{order.seller && "name" in order.seller ? `${order.seller.name} (${order.seller.email})` : "—"}</dd></div>
              </dl>
              <address className="text-muted-foreground not-italic">
                Ship to: {order.shippingAddress.fullName}, {order.shippingAddress.line1}, {order.shippingAddress.city} {order.shippingAddress.postalCode} · {order.shippingAddress.phone}
              </address>
              {order.refundRequest ? (
                <p className="rounded-xl border border-accent/40 bg-accent/10 px-4 py-3" role="status">
                  Refund requested: {order.refundRequest.reason}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                {order.paymentStatus === "paid" ? (
                  <ConfirmDialog
                    trigger={
                      <Button variant="destructive" disabled={busyAction === "refund"}>
                        {busyAction === "refund" ? <Loader2 className="size-4 animate-spin" /> : <RotateCcw className="size-4" />} Process refund
                      </Button>
                    }
                    title="Refund this order?"
                    description="Stripe refunds the buyer, order/payment become refunded, and the listing is relisted."
                    confirmLabel="Process refund"
                    destructive
                    onConfirm={() => {
                      setBusyAction("refund");
                      refund.mutate();
                    }}
                  />
                ) : null}
                {order.refundRequest ? (
                  <Button
                    variant="secondary"
                    disabled={busyAction === "dismiss"}
                    onClick={() => {
                      setBusyAction("dismiss");
                      dismiss.mutate();
                    }}
                  >
                    {busyAction === "dismiss" ? <Loader2 className="size-4 animate-spin" /> : <XCircle className="size-4" />} Dismiss refund request
                  </Button>
                ) : null}
              </div>
            </CardContent>
          </Card>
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
