"use client";

import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Loader2, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ListingCard } from "@/components/listings/listing-card";
import { ErrorState } from "@/components/shared/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { api, friendlyError } from "@/lib/api";
import { useListing } from "@/lib/queries";
import { formatBDT } from "@/lib/format";
import { shippingSchema, type ShippingInput } from "@/lib/validations";
import type { Order } from "@/types/api";

type ShippingForm = ShippingInput;

export default function CheckoutPage({ params }: { params: Promise<{ listingId: string }> }) {
  const { listingId } = use(params);
  const router = useRouter();
  const { data: session } = useSession();
  const { data: listing, isPending, isError, error, refetch } = useListing(listingId);
  const [order, setOrder] = useState<Order | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<ShippingForm>({
    resolver: zodResolver(shippingSchema),
    defaultValues: { fullName: "", phone: "", line1: "", city: "", postalCode: "" },
  });

  // Pre-fill from profile when available.
  useEffect(() => {
    const user = session?.user as { name?: string; phone?: string; address?: string } | undefined;
    if (!user) return;
    if (user.name) setValue("fullName", user.name);
    if (user.phone) setValue("phone", user.phone);
    if (user.address) setValue("line1", user.address);
  }, [session, setValue]);

  const placeOrder = useMutation({
    mutationFn: (values: ShippingForm) => api.post<Order>("/orders", { listingId, shippingAddress: values }),
    onSuccess: (created) => {
      setOrder(created);
      toast.success("Order created — redirecting to secure payment…");
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const checkout = useMutation({
    mutationFn: (orderId: string) => api.post<{ url: string }>("/payments/checkout-session", { orderId }),
    onSuccess: (data) => {
      window.location.assign(data.url);
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  function onSubmit(values: ShippingForm) {
    if (order) {
      checkout.mutate(order.id);
      return;
    }
    placeOrder.mutate(values);
  }

  // Once the order exists server-side, immediately create the Stripe session.
  useEffect(() => {
    if (order && !checkout.isPending && !checkout.isSuccess) {
      checkout.mutate(order.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);

  if (isPending) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="h-10 w-56" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-96 w-full" />
        </div>
      </main>
    );
  }

  if (isError || !listing) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <ErrorState title="Listing unavailable" message={friendlyError(error)} onRetry={() => void refetch()} />
      </main>
    );
  }

  const busy = placeOrder.isPending || checkout.isPending;

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight">Checkout</h1>
      <p className="text-muted-foreground mt-1">Confirm delivery details, then pay securely with Stripe.</p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_380px]">
        <Card>
          <CardHeader>
            <CardTitle>Shipping address</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ship-name">Full name</Label>
                  <Input id="ship-name" {...register("fullName")} aria-invalid={Boolean(errors.fullName)} />
                  {errors.fullName ? <p className="text-danger text-sm">{errors.fullName.message}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ship-phone">Phone</Label>
                  <Input id="ship-phone" placeholder="+880 1XXX-XXXXXX" {...register("phone")} aria-invalid={Boolean(errors.phone)} />
                  {errors.phone ? <p className="text-danger text-sm">{errors.phone.message}</p> : null}
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ship-line1">Address</Label>
                <Input id="ship-line1" placeholder="House, road, area" {...register("line1")} aria-invalid={Boolean(errors.line1)} />
                {errors.line1 ? <p className="text-danger text-sm">{errors.line1.message}</p> : null}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="ship-city">City</Label>
                  <Input id="ship-city" placeholder="Dhaka" {...register("city")} aria-invalid={Boolean(errors.city)} />
                  {errors.city ? <p className="text-danger text-sm">{errors.city.message}</p> : null}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="ship-postal">Postal code</Label>
                  <Input id="ship-postal" {...register("postalCode")} aria-invalid={Boolean(errors.postalCode)} />
                  {errors.postalCode ? <p className="text-danger text-sm">{errors.postalCode.message}</p> : null}
                </div>
              </div>

              <Button type="submit" variant="cta" size="lg" className="w-full" disabled={busy || listing.status === "sold"}>
                {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ShieldCheck className="size-4" aria-hidden />}
                {busy ? "Processing payment…" : order ? "Continue to payment" : "Place order & pay"}
              </Button>
              <p className="text-muted-foreground flex items-center justify-center gap-1.5 text-xs">
                <Truck className="size-3.5" aria-hidden /> Free delivery across Bangladesh · Amount confirmed by our server
              </p>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <ListingCard listing={listing} />
          <Card>
            <CardHeader>
              <CardTitle>Order summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Item price</span>
                <span className="font-medium">{formatBDT(listing.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Delivery</span>
                <span className="text-success font-medium">Free</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2 text-base font-bold">
                <span>Total</span>
                <span>{formatBDT(listing.price)}</span>
              </div>
              <p className="text-muted-foreground text-xs">The server reads the final amount from the listing record — prices can&apos;t be changed from the browser.</p>
              <Button variant="ghost" className="w-full" onClick={() => router.back()}>
                Back
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
