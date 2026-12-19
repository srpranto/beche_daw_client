"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, CreditCard, Download, Loader2, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { api, friendlyError } from "@/lib/api";
import { API_URL } from "@/lib/constants";
import { getApiToken } from "@/lib/auth-client";
import { formatBDT, formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Order } from "@/types/api";

/** Minimal order shape rendered in list views (tables, mobile cards, snapshots). */
export type OrderRow = Pick<Order, "id" | "listingId" | "amount" | "status" | "paymentStatus" | "createdAt" | "listingSnapshot">;

export function OrderSnapshotCell({ order }: { order: OrderRow }) {
  return (
    <div className="flex items-center gap-3">
      {order.listingSnapshot.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={order.listingSnapshot.image} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="bg-surface size-11 shrink-0 rounded-lg" aria-hidden />
      )}
      <div className="min-w-0">
        {order.listingId ? (
          <Link href={`/listings/${order.listingId}`} className="hover:text-primary block max-w-48 truncate font-medium">
            {order.listingSnapshot.title}
          </Link>
        ) : (
          <p className="block max-w-48 truncate font-medium">{order.listingSnapshot.title}</p>
        )}
        <p className="text-muted-foreground text-xs">{formatDate(order.createdAt)}</p>
      </div>
    </div>
  );
}

export function OrdersTable({ orders, detailHref }: { orders: OrderRow[]; detailHref: (o: OrderRow) => string }) {
  return (
    <div className="bg-card overflow-hidden rounded-2xl shadow-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Item</TableHead>
            <TableHead>Order ID</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Action</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => (
            <TableRow key={order.id}>
              <TableCell>
                <OrderSnapshotCell order={order} />
              </TableCell>
              <TableCell className="font-mono text-xs">#{order.id.slice(-8)}</TableCell>
              <TableCell className="tnum font-semibold">{formatBDT(order.amount)}</TableCell>
              <TableCell>
                <StatusBadge status={order.paymentStatus} />
              </TableCell>
              <TableCell>
                <StatusBadge status={order.status} />
              </TableCell>
              <TableCell className="text-right">
                <Button asChild size="sm" variant="outline">
                  <Link href={detailHref(order)}>Details</Link>
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export function MobileOrderCards({ orders, detailHref }: { orders: OrderRow[]; detailHref: (o: OrderRow) => string }) {
  return (
    <div className="space-y-3 md:hidden">
      {orders.map((order) => (
        <Card key={order.id} className="py-0">
          <CardContent className="space-y-3 p-4">
            <OrderSnapshotCell order={order} />
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={order.paymentStatus} />
              <StatusBadge status={order.status} />
              <span className="ml-auto font-semibold">{formatBDT(order.amount)}</span>
            </div>
            <Button asChild variant="outline" className="w-full">
              <Link href={detailHref(order)}>View details</Link>
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

interface OrderActionsProps {
  order: Order;
  side: "buyer" | "seller";
  invalidateKeys: string[][];
}

export function OrderActions({ order, side, invalidateKeys }: OrderActionsProps) {
  const queryClient = useQueryClient();
  const [reviewOpen, setReviewOpen] = useState(false);
  const [refundOpen, setRefundOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [refundReason, setRefundReason] = useState("");

  function invalidate() {
    invalidateKeys.forEach((key) => void queryClient.invalidateQueries({ queryKey: key }));
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  }

  const cancel = useMutation({
    mutationFn: () => api.patch(`/orders/${order.id}/cancel`),
    onSuccess: () => {
      toast.success("Order cancelled");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const delivered = useMutation({
    mutationFn: () => api.patch(side === "seller" ? `/seller/sales/${order.id}/delivered` : `/orders/${order.id}/delivered`),
    onSuccess: () => {
      toast.success("Order marked as delivered");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const review = useMutation({
    mutationFn: () => api.post("/reviews", { orderId: order.id, rating, comment: comment.trim() }),
    onSuccess: () => {
      toast.success("Review submitted — thank you!");
      setReviewOpen(false);
      setComment("");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const refund = useMutation({
    mutationFn: () => api.post(`/orders/${order.id}/refund-request`, { reason: refundReason.trim() }),
    onSuccess: () => {
      toast.success("Refund requested. An admin will review it.");
      setRefundOpen(false);
      setRefundReason("");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const canCancel = side === "buyer" && order.status === "pending" && order.paymentStatus === "unpaid";
  const canRetry = order.status === "pending" && order.paymentStatus === "unpaid";
  const canDelivered = order.status === "shipped";
  const canReview = side === "buyer" && order.status === "delivered" && !order.hasReview;
  const canRefund = side === "buyer" && order.paymentStatus === "paid" && order.status !== "refunded" && !order.refundRequest;
  const canReceipt = order.paymentStatus === "paid";

  return (
    <div className="flex flex-wrap gap-2">
      {canCancel ? (
        <ConfirmDialog
          trigger={<Button variant="destructive" disabled={cancel.isPending}>{cancel.isPending ? <Loader2 className="size-4 animate-spin" /> : null} Cancel order</Button>}
          title="Cancel this order?"
          description="This pending, unpaid order will be cancelled. The listing stays available for other buyers."
          confirmLabel="Yes, cancel"
          destructive
          onConfirm={() => cancel.mutate()}
        />
      ) : null}

      {canRetry ? (
        <Button
          variant="cta"
          disabled={false}
          onClick={() => {
            // Retry = new checkout session for the same pending order.
            void (async () => {
              try {
                const result = await api.post<{ url: string }>("/payments/checkout-session", { orderId: order.id });
                window.location.assign(result.url);
              } catch (err) {
                toast.error(friendlyError(err));
              }
            })();
          }}
        >
          <CreditCard className="size-4" aria-hidden /> Retry payment
        </Button>
      ) : null}

      {canDelivered ? (
        <ConfirmDialog
          trigger={<Button disabled={delivered.isPending}>{delivered.isPending ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />} Mark as delivered</Button>}
          title="Confirm delivery?"
          description="Confirm that this order has been delivered. This unlocks the buyer's review."
          confirmLabel="Yes, delivered"
          onConfirm={() => delivered.mutate()}
        />
      ) : null}

      {canReview ? (
        <Button variant="outline" onClick={() => setReviewOpen(true)}>
          <Star className="fill-accent text-accent size-4" aria-hidden /> Leave a review
        </Button>
      ) : null}

      {canRefund ? (
        <Button variant="outline" onClick={() => setRefundOpen(true)}>
          Request refund
        </Button>
      ) : null}

      {order.refundRequest ? (
        <p className="text-muted-foreground w-full text-sm">Refund requested — pending admin review.</p>
      ) : null}

      {canReceipt ? (
        <Button
          variant="secondary"
          onClick={() => {
            void (async () => {
              try {
                const token = await getApiToken();
                const res = await fetch(`${API_URL}/api/orders/${order.id}/receipt`, {
                  headers: token ? { Authorization: `Bearer ${token}` } : {},
                });
                if (!res.ok) throw new Error("Download failed");
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `bechedaw-receipt-${order.id}.pdf`;
                document.body.appendChild(a);
                a.click();
                a.remove();
                // Defer revocation so the download has started.
                setTimeout(() => URL.revokeObjectURL(url), 1000);
              } catch {
                toast.error("Could not download the receipt.");
              }
            })();
          }}
        >
          <Download className="size-4" aria-hidden /> Download receipt
        </Button>
      ) : null}

      <Dialog open={reviewOpen} onOpenChange={setReviewOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Review this order</DialogTitle>
            <DialogDescription>Your review helps future buyers trust this seller. One review per delivered order.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3">
            <div>
              <Label>Rating</Label>
              <div className="mt-1.5 flex gap-1" role="radiogroup" aria-label="Star rating">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={rating === value}
                    aria-label={`${value} star${value > 1 ? "s" : ""}`}
                    onClick={() => setRating(value)}
                    className="flex size-11 items-center justify-center rounded-lg hover:bg-surface"
                  >
                    <Star className={cn("size-6", value <= rating ? "fill-accent text-accent" : "text-border")} aria-hidden />
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="review-comment">Comment</Label>
              <Textarea id="review-comment" value={comment} onChange={(e) => setComment(e.target.value)} rows={4} placeholder="How was the item and delivery?" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setReviewOpen(false)}>Cancel</Button>
            <Button disabled={review.isPending || !comment.trim()} onClick={() => review.mutate()}>
              {review.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Submit review
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={refundOpen} onOpenChange={setRefundOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Request a refund</DialogTitle>
            <DialogDescription>Tell an admin why. Refunds are processed via Stripe to your original payment method.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="refund-reason">Reason</Label>
            <Textarea id="refund-reason" value={refundReason} onChange={(e) => setRefundReason(e.target.value)} rows={4} placeholder="e.g. Item arrived damaged" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundOpen(false)}>Cancel</Button>
            <Button variant="destructive" disabled={refund.isPending || refundReason.trim().length < 3} onClick={() => refund.mutate()}>
              {refund.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Send request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export function OrderDetailCard({ order, side }: { order: Order; side: "buyer" | "seller" }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Order #{order.id.slice(-8)}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <OrderSnapshotCell order={order} />
        <dl className="grid grid-cols-2 gap-3 text-sm">
          <div className="bg-surface rounded-xl p-3">
            <dt className="text-muted-foreground text-xs">Amount</dt>
            <dd className="font-semibold">{formatBDT(order.amount)}</dd>
          </div>
          <div className="bg-surface rounded-xl p-3">
            <dt className="text-muted-foreground text-xs">Payment</dt>
            <dd><StatusBadge status={order.paymentStatus} /></dd>
          </div>
          <div className="bg-surface rounded-xl p-3">
            <dt className="text-muted-foreground text-xs">Order status</dt>
            <dd><StatusBadge status={order.status} /></dd>
          </div>
          <div className="bg-surface rounded-xl p-3">
            <dt className="text-muted-foreground text-xs">Placed</dt>
            <dd className="font-semibold">{formatDate(order.createdAt)}</dd>
          </div>
        </dl>
        <div className="text-sm">
          <p className="font-medium">Shipping address</p>
          <address className="text-muted-foreground mt-1 not-italic">
            {order.shippingAddress.fullName} · {order.shippingAddress.phone}
            <br />
            {order.shippingAddress.line1}, {order.shippingAddress.city} {order.shippingAddress.postalCode}
          </address>
        </div>
        <OrderActions order={order} side={side} invalidateKeys={[["order", order.id], ["orders-mine"], ["seller-sales"], ["analytics-user"], ["analytics-seller"], ["analytics-admin"]]} />
      </CardContent>
    </Card>
  );
}
