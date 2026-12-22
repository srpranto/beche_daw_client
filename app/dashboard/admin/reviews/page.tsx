"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { api, friendlyError } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { useAdminReviews } from "@/lib/queries";

export default function AdminReviewsPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, refetch } = useAdminReviews(page);

  const remove = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/reviews/${id}`),
    onSuccess: () => {
      toast.success("Review removed");
      void queryClient.invalidateQueries({ queryKey: ["admin-reviews"] });
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Manage reviews</h1>
        <p className="text-muted-foreground mt-1">Moderate community reviews. Removal is permanent — use it for abuse, not disagreement.</p>
      </div>

      {isPending ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.items.length === 0 ? (
        <EmptyState icon={Star} title="No reviews to moderate" description="Reviews from delivered orders will appear here." />
      ) : (
        <>
          <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reviewer</TableHead>
                  <TableHead>Listing</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Comment</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.items.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell>
                      <div className="flex items-center gap-2.5">
                        <Avatar className="size-9">
                          {review.reviewer?.image ? <AvatarImage src={review.reviewer.image} alt="" /> : null}
                          <AvatarFallback>{review.reviewer?.name?.[0] ?? "?"}</AvatarFallback>
                        </Avatar>
                        <span className="font-medium">{review.reviewer?.name ?? "Anonymous"}</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <a href={`/listings/${review.listingId}`} className="hover:text-primary block max-w-40 truncate font-medium" target="_blank" rel="noreferrer">
                        {review.listingTitle ?? "Listing"}
                      </a>
                    </TableCell>
                    <TableCell>
                      <span className="flex items-center gap-0.5" aria-label={`${review.rating} stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={i < review.rating ? "fill-accent text-accent size-3.5" : "text-border size-3.5"} aria-hidden />
                        ))}
                      </span>
                    </TableCell>
                    <TableCell className="max-w-60">
                      <p className="truncate text-sm">{review.comment}</p>
                    </TableCell>
                    <TableCell>{formatDate(review.createdAt)}</TableCell>
                    <TableCell className="text-right">
                      <ConfirmDialog
                        trigger={
                          <Button size="sm" variant="destructive" disabled={remove.isPending}>
                            <Trash2 className="size-3.5" aria-hidden /> Remove
                          </Button>
                        }
                        title="Remove this review?"
                        description="This permanently deletes the buyer's review and updates seller trust scores."
                        confirmLabel="Remove review"
                        destructive
                        onConfirm={() => remove.mutate(review.id)}
                      />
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
