"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye, Loader2, RotateCcw, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { OrderTimeline } from "@/components/dashboard/order-timeline";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { api, friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useAdminOrders } from "@/lib/queries";
import type { Order } from "@/types/api";

function AdminOrdersContent() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [status, setStatus] = useState("all");
  const [paymentStatus, setPaymentStatus] = useState("all");
  const [refundOnly, setRefundOnly] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isPending, isError, error, refetch } = useAdminOrders(page, {
    q: q || undefined,
    status: status === "all" ? undefined : status,
    paymentStatus: paymentStatus === "all" ? undefined : paymentStatus,
    from: fromDate || undefined,
    to: toDate || undefined,
    refundRequested: refundOnly,
  });

  const detail = useQuery({
    queryKey: ["admin-order-detail", selectedId],
    queryFn: () => api.get<Order>(`/admin/orders/${selectedId}`),
    enabled: Boolean(selectedId),
  });

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
    void queryClient.invalidateQueries({ queryKey: ["analytics-admin"] });
    void queryClient.invalidateQueries({ queryKey: ["admin-order-detail"] });
  }

  const refund = useMutation({
    mutationFn: (id: string) => api.post(`/admin/orders/${id}/refund`),
    onSuccess: () => {
      toast.success("Refund processed via Stripe");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const dismiss = useMutation({
    mutationFn: (id: string) => api.post(`/admin/orders/${id}/dismiss-refund`),
    onSuccess: () => {
      toast.success("Refund request dismissed");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const busy = refund.isPending || dismiss.isPending;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Orders</h1>
        <p className="text-muted-foreground mt-1">Search by order ID or user. Process refunds (Stripe) and review refund requests.</p>
        {refundOnly ? (
          <Button variant="ghost" size="sm" className="mt-2 px-0" onClick={() => setRefundOnly(false)}>
            Showing refund requests only — clear filter
          </Button>
        ) : (
          <Button variant="outline" size="sm" className="mt-2" onClick={() => { setRefundOnly(true); setPage(1); }}>
            Show refund requests
          </Button>
        )}
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5 sm:max-w-xs">
          <Label htmlFor="admin-orders-search">Search order ID / user</Label>
          <div className="relative">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input id="admin-orders-search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Order ID or email…" className="pl-9" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-orders-status">Status</Label>
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger id="admin-orders-status" className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"].map((s) => (
                <SelectItem key={s} value={s}>{s[0]!.toUpperCase() + s.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-orders-payment">Payment</Label>
          <Select value={paymentStatus} onValueChange={(v) => { setPaymentStatus(v); setPage(1); }}>
            <SelectTrigger id="admin-orders-payment" className="w-40"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              {["unpaid", "paid", "failed", "refunded"].map((s) => (
                <SelectItem key={s} value={s}>{s[0]!.toUpperCase() + s.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-orders-from">From</Label>
          <Input id="admin-orders-from" type="date" className="w-40" value={fromDate} onChange={(e) => { setFromDate(e.target.value); setPage(1); }} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-orders-to">To</Label>
          <Input id="admin-orders-to" type="date" className="w-40" value={toDate} onChange={(e) => { setToDate(e.target.value); setPage(1); }} />
        </div>
      </div>

      {isPending ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No orders found" description="Adjust your filters, or orders will appear here as buyers purchase." />
      ) : (
        <>
          <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order</TableHead>
                  <TableHead>Buyer → Seller</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Payment</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell>
                      <button type="button" className="hover:text-primary text-left font-mono text-xs font-medium" onClick={() => setSelectedId(order.id)}>
                        #{order.id.slice(-8)}
                      </button>
                      <p className="text-muted-foreground max-w-56 truncate text-xs">{order.listingSnapshot.title} · {formatDate(order.createdAt)}</p>
                      {order.refundRequest ? <Badge variant="amber" className="mt-1">Refund requested</Badge> : null}
                    </TableCell>
                    <TableCell>
                      <p className="max-w-36 truncate text-sm">{order.buyer && "name" in order.buyer ? order.buyer.name : "—"}</p>
                      <p className="text-muted-foreground max-w-36 truncate text-xs">→ {order.seller && "name" in order.seller ? order.seller.name : "—"}</p>
                    </TableCell>
                    <TableCell className="tnum font-semibold">{formatBDT(order.amount)}</TableCell>
                    <TableCell><StatusBadge status={order.paymentStatus} /></TableCell>
                    <TableCell><StatusBadge status={order.status} /></TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button size="sm" variant="outline" onClick={() => setSelectedId(order.id)}>
                          <Eye className="size-3.5" aria-hidden /> Details
                        </Button>
                        {order.paymentStatus === "paid" ? (
                          <ConfirmDialog
                            trigger={
                              <Button size="sm" variant="destructive" disabled={busy}>
                                {busy ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />} Refund
                              </Button>
                            }
                            title="Refund this order?"
                            description="Stripe will refund the buyer, the order becomes refunded, and the listing is relisted as approved."
                            confirmLabel="Process refund"
                            destructive
                            onConfirm={() => refund.mutate(order.id)}
                          />
                        ) : null}
                        {order.refundRequest ? (
                          <Button size="sm" variant="secondary" disabled={busy} onClick={() => dismiss.mutate(order.id)}>
                            <XCircle className="size-3.5" aria-hidden /> Dismiss request
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <PaginationBar page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}

      <Dialog open={Boolean(selectedId)} onOpenChange={(open) => !open && setSelectedId(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Order {selectedId ? `#${selectedId.slice(-8)}` : ""}</DialogTitle>
            <DialogDescription>Full order record including status history.</DialogDescription>
          </DialogHeader>
          {detail.isPending ? (
            <p className="text-muted-foreground text-sm">Loading order…</p>
          ) : detail.isError || !detail.data ? (
            <ErrorState message={friendlyError(detail.error)} onRetry={() => void detail.refetch()} />
          ) : (
            <div className="space-y-5 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={detail.data.paymentStatus} />
                <StatusBadge status={detail.data.status} />
                <span className="font-display text-lg font-bold">{formatBDT(detail.data.amount)}</span>
              </div>
              <p>
                <strong>{detail.data.listingSnapshot.title}</strong> · {detail.data.listingSnapshot.condition} · placed {formatDate(detail.data.createdAt)}
              </p>
              <p className="text-muted-foreground">
                Buyer: {detail.data.buyer && "name" in detail.data.buyer ? detail.data.buyer.name : "—"} · Seller: {detail.data.seller && "name" in detail.data.seller ? detail.data.seller.name : "—"}
              </p>
              <div>
                <h3 className="font-display font-semibold">Timeline</h3>
                <div className="mt-3">
                  <OrderTimeline history={detail.data.statusHistory} />
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={() => { setSelectedId(null); router.push(`/dashboard/admin/orders/${detail.data!.id}`); }}>
                Open standalone view
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<TableSkeleton rows={5} />}>
      <AdminOrdersContent />
    </Suspense>
  );
}
