"use client";

import Link from "next/link";
import { Star } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { Button } from "@/components/ui/button";
import { useMyReviews } from "@/lib/queries";
import { friendlyError } from "@/lib/api";
import { formatDate } from "@/lib/format";

export default function MyReviewsPage() {
  const { data, isPending, isError, error, refetch } = useMyReviews();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">My reviews</h1>
        <p className="text-muted-foreground mt-1">Reviews you&apos;ve left on delivered orders (one per order).</p>
      </div>

      {isPending ? (
        <TableSkeleton rows={4} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Star}
          title="No reviews yet"
          description="After an order is delivered, share your experience from the order page."
          action={
            <Button asChild>
              <Link href="/dashboard/user/orders">Go to my orders</Link>
            </Button>
          }
        />
      ) : (
        <ul className="space-y-3">
          {data.map((review) => (
            <li key={review.id} className="bg-card rounded-2xl border border-border p-5 shadow-sm">
              <div className="flex items-center justify-between gap-3">
                <p className="flex items-center gap-1" aria-label={`${review.rating} stars`}>
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={i < review.rating ? "fill-accent text-accent size-4" : "text-border size-4"} aria-hidden />
                  ))}
                </p>
                <span className="text-muted-foreground text-xs">{formatDate(review.createdAt)}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed">{review.comment}</p>
              {review.listingId ? (
                <Link href={`/listings/${review.listingId}`} className="text-primary mt-2 inline-block text-sm font-medium hover:underline">
                  View listing
                </Link>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
