"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { api, friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useSellerListings } from "@/lib/queries";

export default function SellerListingsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const { data, isPending, isError, error, refetch } = useSellerListings(page, {
    q: q || undefined,
    status: status === "all" ? undefined : status,
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/seller/listings/${id}`),
    onSuccess: () => {
      toast.success("Listing removed");
      void queryClient.invalidateQueries({ queryKey: ["seller-listings"] });
      void queryClient.invalidateQueries({ queryKey: ["analytics-seller"] });
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight">My listings</h1>
          <p className="text-muted-foreground mt-1">Edit or remove listings. Removed listings keep their order history.</p>
        </div>
        <Button asChild variant="cta">
          <Link href="/dashboard/seller/listings/create">
            <Plus className="size-4" aria-hidden /> New listing
          </Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="min-w-56 flex-1 space-y-1.5 sm:max-w-xs">
          <Label htmlFor="seller-listings-search">Search my listings</Label>
          <Input id="seller-listings-search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Title…" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="seller-listings-status">Status</Label>
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger id="seller-listings-status" className="w-40">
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
        <TableSkeleton rows={5} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState
          title="No listings yet"
          description="Create your first listing — it goes to admin moderation before going live."
          action={
            <Button asChild variant="cta">
              <Link href="/dashboard/seller/listings/create">Create listing</Link>
            </Button>
          }
        />
      ) : (
        <>
          <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Listing</TableHead>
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
                          // eslint-disable-next-line @next/next/no-img-element -- small listing thumbnail; uploaded URLs
                          <img src={listing.images[0]} alt="" className="size-11 rounded-lg object-cover" />
                        ) : (
                          <span className="bg-surface size-11 rounded-lg" aria-hidden />
                        )}
                        <Link href={`/listings/${listing.id}`} className="hover:text-primary max-w-56 truncate font-medium">{listing.title}</Link>
                      </div>
                      {listing.rejectionReason ? <p className="text-danger mt-1 text-xs">Rejected: {listing.rejectionReason}</p> : null}
                    </TableCell>
                    <TableCell className="font-semibold">{formatBDT(listing.price)}</TableCell>
                    <TableCell><StatusBadge status={listing.status} /></TableCell>
                    <TableCell>{listing.views}</TableCell>
                    <TableCell>{formatDate(listing.createdAt)}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1.5">
                        <Button asChild size="sm" variant="outline">
                          <Link href={`/dashboard/seller/listings/${listing.id}/edit`} aria-label={`Edit ${listing.title}`}>
                            <Pencil className="size-3.5" aria-hidden /> Edit
                          </Link>
                        </Button>
                        <ConfirmDialog
                          trigger={
                            <Button size="sm" variant="destructive" disabled={remove.isPending} aria-label={`Delete ${listing.title}`}>
                              <Trash2 className="size-3.5" aria-hidden /> Delete
                            </Button>
                          }
                          title="Delete this listing?"
                          description="The listing will be removed from the marketplace. Past orders keep their snapshot and receipts."
                          confirmLabel="Yes, delete"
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
    </div>
  );
}
