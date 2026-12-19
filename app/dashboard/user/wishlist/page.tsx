"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { ListingCard } from "@/components/listings/listing-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { ListingGridSkeleton } from "@/components/shared/skeletons";
import { Badge } from "@/components/ui/badge";
import { useWishlist } from "@/lib/queries";
import { friendlyError } from "@/lib/api";

export default function WishlistPage() {
  const { data, isPending, isError, error, refetch } = useWishlist();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">My Wishlist</h1>
        <p className="text-muted-foreground mt-1">Saved listings. Sellers&apos; price drops notify you here.</p>
      </div>

      {isPending ? (
        <ListingGridSkeleton count={4} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : !data || data.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Nothing saved yet"
          description="Tap the heart on any listing to save it here and get price-drop alerts."
          action={
            <Button asChild>
              <Link href="/listings">Find something you love</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {data.map((listing) => (
            <div key={listing.id} className="relative">
              <ListingCard listing={listing} />
              {"priceDropped" in listing && Boolean((listing as { priceDropped?: boolean }).priceDropped) ? (
                <Badge variant="amber" className="absolute top-12 right-3">Price dropped</Badge>
              ) : null}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
