"use client";

import { useRouter } from "next/navigation";
import { Heart, Share2, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { useWishlistEnabled } from "@/lib/queries";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api, friendlyError } from "@/lib/api";
import { cn } from "@/lib/utils";

interface ListingActionsProps {
  listingId: string;
  sellerId: string;
  status: string;
}

export function ListingActions({ listingId, sellerId, status }: ListingActionsProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user as { id: string } | undefined;
  const { data: wishlist } = useWishlistEnabled(Boolean(user));
  const inWishlist = wishlist?.some((l) => l.id === listingId) ?? false;

  const toggle = useMutation({
    mutationFn: () => api.post<{ wishlisted: boolean }>(`/wishlist/${listingId}/toggle`),
    onSuccess: (data) => {
      toast.success(data.wishlisted ? "Added to wishlist" : "Removed from wishlist");
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  const isOwn = user?.id === sellerId;
  const sold = status === "sold";
  // Guests get an enabled button that routes to login (with checkout redirect);
  // only own/sold listings are truly disabled.
  const buyBlockReason = isOwn ? "This is your listing" : sold ? "Already sold" : null;
  const buyLabel = buyBlockReason ?? (!user ? "Sign in to buy" : "Buy now");

  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: document.title, url });
      } catch {
        /* dismissed */
      }
      return;
    }
    await navigator.clipboard.writeText(url).catch(() => undefined);
    toast.success("Link copied to clipboard");
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="cta"
        size="lg"
        disabled={Boolean(buyBlockReason)}
        onClick={() => {
          if (!user) {
            router.push(`/login?redirect=${encodeURIComponent(`/checkout/${listingId}`)}`);
            return;
          }
          router.push(`/checkout/${listingId}`);
        }}
      >
        <ShoppingCart className="size-4" aria-hidden />
        {buyLabel}
      </Button>
      <Button
        variant="outline"
        size="lg"
        onClick={() => {
          if (!user) {
            toast.error("Sign in to save items to your wishlist.");
            return;
          }
          toggle.mutate();
        }}
        disabled={toggle.isPending}
        aria-pressed={inWishlist}
      >
        <Heart className={cn("size-4", inWishlist && "fill-danger text-danger")} aria-hidden />
        {inWishlist ? "Wishlisted" : "Wishlist"}
      </Button>
      <Button variant="ghost" size="lg" onClick={() => void share()} aria-label="Share this listing">
        <Share2 className="size-4" aria-hidden /> Share
      </Button>
      {sold ? <p className="text-muted-foreground w-full text-sm">This item has been sold and is no longer available for purchase.</p> : null}
      {!user ? (
        <p className="text-muted-foreground w-full text-sm">
          Guests can browse freely — <button type="button" className="text-primary font-medium hover:underline" onClick={() => router.push(`/login?redirect=${encodeURIComponent(`/checkout/${listingId}`)}`)}>sign in</button> to buy.
        </p>
      ) : null}
    </div>
  );
}
