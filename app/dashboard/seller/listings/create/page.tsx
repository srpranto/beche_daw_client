"use client";

import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ListingForm } from "@/components/listings/listing-form";
import { api, friendlyError } from "@/lib/api";
import type { ListingFormInput } from "@/lib/validations";

export default function CreateListingPage() {
  const router = useRouter();
  const create = useMutation({
    mutationFn: (values: ListingFormInput) => api.post("/seller/listings", values),
    onSuccess: () => {
      toast.success("Listing submitted for admin approval");
      router.push("/dashboard/seller/listings");
      router.refresh();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Create listing</h1>
        <p className="text-muted-foreground mt-1">Your listing starts as <strong>pending</strong> and goes live after admin moderation.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Listing details</CardTitle>
        </CardHeader>
        <CardContent>
          <ListingForm
            submitLabel="Submit for approval"
            submittingLabel="Submitting…"
            submitting={create.isPending}
            onSubmit={(values) => create.mutate(values)}
          />
        </CardContent>
      </Card>
    </div>
  );
}
