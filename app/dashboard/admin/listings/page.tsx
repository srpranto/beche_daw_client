"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Eye, Star, Trash2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { api, friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useAdminListings } from "@/lib/queries";
import type { Listing } from "@/types/api";

export default function AdminListingsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [rejectTarget, setRejectTarget] = useState<Listing | null>(null);
  const [reason, setReason] = useState("");
  const { data, isPending, isError, error, refetch } = useAdminListings(page, {
    q: q || undefined,
    status: status === "all" ? undefined : status,
  });

  function invalidate() {
    void queryClient.invalidateQueries({ queryKey: ["admin-listings"] });
    void queryClient.invalidateQueries({ queryKey: ["analytics-admin"] });
  }

  const approve = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/listings/${id}/approve`),
    onSuccess: () => {
      toast.success("Listing approved — seller notified");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const reject = useMutation({
    mutationFn: (input: { id: string; reason: string }) => api.patch(`/admin/listings/${input.id}/reject`, { reason: input.reason }),
    onSuccess: () => {
      toast.success("Listing rejected — seller notified");
      setRejectTarget(null);
      setReason("");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const feature = useMutation({
    mutationFn: (id: string) => api.patch(`/admin/listings/${id}/feature`),
    onSuccess: () => {
      toast.success("Featured flag updated");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/listings/${id}`),
    onSuccess: () => {
      toast.success("Listing removed");
      invalidate();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Manage listings</h1>
        <p className="text-muted-foreground mt-1">Moderate submissions: approve, reject with a reason, feature, or remove.</p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5 sm:max-w-xs">
          <Label htmlFor="admin-listings-search">Search title</Label>
          <Input id="admin-listings-search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search listings…" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="admin-listings-status">Status</Label>
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger id="admin-listings-status" className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["pending", "approved", "rejected", "sold", "active"].map((s) => (
                <SelectItem key={s} value={s}>{s[0]!.toUpperCase() + s.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isPending ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState title="No listings found" description="Try a different search or status." />
      ) : (
        <>
          <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
                  <TableHead>Seller</TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Views</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((listing) => (
                  <TableRow key={listing.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        {listing.images[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail; uploaded URLs
                          <img src={listing.images[0]} alt="" className="size-11 shrink-0 rounded-lg object-cover" />
                        ) : (
                          <span className="bg-surface size-11 rounded-lg" aria-hidden />
                        )}
                        <div className="min-w-0">
                          <a href={`/listings/${listing.id}`} className="hover:text-primary block max-w-40 truncate font-medium">{listing.title}</a>
                          <p className="text-muted-foreground text-xs">{listing.location} · {listing.condition}</p>
                        </div>
                        {listing.isFeatured ? <Badge variant="amber" className="shrink-0">Featured</Badge> : null}
                      </div>
                      {listing.rejectionReason ? <p className="text-danger mt-1 text-xs">Rejected: {listing.rejectionReason}</p> : null}
                    </TableCell>
                    <TableCell><span className="block max-w-28 truncate">{listing.seller?.name ?? "—"}</span></TableCell>
                    <TableCell className="font-semibold">{formatBDT(listing.price)}</TableCell>
                    <TableCell><StatusBadge status={listing.status} /></TableCell>
                    <TableCell>{listing.views}</TableCell>
                    <TableCell>{formatDate(listing.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        <Button asChild size="sm" variant="ghost">
                          <a href={`/listings/${listing.id}`} target="_blank" rel="noreferrer">
                            <Eye className="size-3.5" aria-hidden /> View
                          </a>
                        </Button>
                        {listing.status === "pending" ? (
                          <Button size="sm" disabled={approve.isPending} onClick={() => approve.mutate(listing.id)}>Approve</Button>
                        ) : null}
                        {listing.status !== "rejected" && listing.status !== "sold" ? (
                          <Button size="sm" variant="outline" onClick={() => setRejectTarget(listing)}>
                            <XCircle className="size-3.5" aria-hidden /> Reject
                          </Button>
                        ) : null}
                        <Button size="sm" variant={listing.isFeatured ? "secondary" : "outline"} disabled={feature.isPending} onClick={() => feature.mutate(listing.id)}>
                          <Star className={listing.isFeatured ? "fill-accent text-accent size-3.5" : "size-3.5"} aria-hidden />
                          {listing.isFeatured ? "Unfeature" : "Feature"}
                        </Button>
                        <ConfirmDialog
                          trigger={
                            <Button size="sm" variant="destructive" disabled={remove.isPending}>
                              <Trash2 className="size-3.5" aria-hidden /> Remove
                            </Button>
                          }
                          title="Remove this listing?"
                          description="It will be soft-deleted from the marketplace. Order history stays intact."
                          confirmLabel="Remove"
                          destructive
                          onConfirm={() => remove.mutate(listing.id)}
                        />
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

      <Dialog open={Boolean(rejectTarget)} onOpenChange={(open) => !open && setRejectTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject listing</DialogTitle>
            <DialogDescription>The seller sees this reason on their listings page.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="reject-listing-reason">Reason</Label>
            <Textarea id="reject-listing-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="e.g. Photos are blurry — please re-upload clearer images" />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectTarget(null)}>Cancel</Button>
            <Button variant="destructive" disabled={reject.isPending || reason.trim().length < 1} onClick={() => rejectTarget && reject.mutate({ id: rejectTarget.id, reason: reason.trim() })}>
              Reject listing
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
