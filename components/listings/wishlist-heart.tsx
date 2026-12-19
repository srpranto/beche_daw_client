"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Heart } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api, friendlyError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useWishlistEnabled } from "@/lib/queries";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types/api";

export function WishlistHeart({ listingId, className }: { listingId: string; className?: string }) {
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const user = session?.user as { wishlist?: string[] } | undefined;
  const wishlistQuery = useWishlistEnabled(Boolean(session?.user));
  const serverIds = new Set((wishlistQuery.data ?? []).map((l) => l.id));
  const inWishlist = serverIds.has(listingId) || (user?.wishlist ?? []).includes(listingId);

  const mutation = useMutation({
    mutationFn: () => api.post<{ wishlisted: boolean }>(`/wishlist/${listingId}/toggle`),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: ["wishlist"] });
      const previous = queryClient.getQueryData<Listing[]>(["wishlist"]);
      queryClient.setQueryData<Listing[]>(["wishlist"], (old = []) => {
        const exists = old.some((l) => l.id === listingId);
        return exists ? old.filter((l) => l.id !== listingId) : old;
      });
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["wishlist"], ctx.previous);
      toast.error(friendlyError(err));
    },
    onSuccess: (data) => {
      toast.success(data.wishlisted ? "Added to wishlist" : "Removed from wishlist");
      void queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });

  function toggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!session?.user) {
      toast.error("Sign in to save items to your wishlist.");
      return;
    }
    mutation.mutate();
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      onClick={toggle}
      disabled={mutation.isPending}
      aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={inWishlist}
      className={cn("bg-card/90 hover:bg-card shadow-sm", className)}
    >
      <Heart className={cn("size-5 transition-colors", inWishlist ? "fill-danger text-danger" : "text-muted-foreground")} />
    </Button>
  );
}
