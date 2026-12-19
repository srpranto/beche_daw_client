"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ListingForm } from "@/components/listings/listing-form";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { api, friendlyError } from "@/lib/api";
import type { Listing } from "@/types/api";
import type { ListingFormInput } from "@/lib/validations";

export default function EditListingPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { data: listing, isPending, isError, error, refetch } = useQuery({
    queryKey: ["seller-listing", id],
    queryFn: () => api.get<Listing>(`/seller/listings/${id}`),
  });

  const update = useMutation({
    mutationFn: (values: ListingFormInput) => api.patch(`/seller/listings/${id}`, values),
    onSuccess: () => {
      toast.success("Listing updated — submitted for re-approval");
      router.push("/dashboard/seller/listings");
      router.refresh();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Edit listing</h1>
        <p className="text-muted-foreground mt-1">Edits go back through moderation. Lowering the price notifies everyone who wishlisted this item.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{listing ? listing.title : "Listing"}</CardTitle>
        </CardHeader>
        <CardContent>
          {isPending ? (
            <div className="space-y-4" aria-busy="true">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-11 w-48" />
            </div>
          ) : isError || !listing ? (
            <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
          ) : (
            <ListingForm
              initial={listing}
              submitLabel="Save changes"
              submittingLabel="Saving…"
              submitting={update.isPending}
              onSubmit={(values) => update.mutate(values)}
              note="Any content edit resets this listing to pending moderation. Listings with confirmed/shipped orders in transit cannot be edited."
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
