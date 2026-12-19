import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ConditionBadge } from "@/components/listings/condition-badge";
import { WishlistHeart } from "@/components/listings/wishlist-heart";
import { cn } from "@/lib/utils";
import { formatBDT } from "@/lib/format";
import type { Listing } from "@/types/api";

export function ListingCard({ listing }: { listing: Listing }) {
  const categoryName = listing.category && "name" in listing.category ? listing.category.name : null;
  const sold = listing.status === "sold";
  const sellerInitial = listing.seller?.name?.[0] ?? "S";

  return (
    <article className="group bg-card flex h-full flex-col overflow-hidden rounded-2xl shadow-card transition-all duration-300 hover:-translate-y-1 hover:shadow-lift">
      <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-surface">
        <Link href={`/listings/${listing.id}`} aria-label={`View ${listing.title}`} className="relative block size-full">
          {listing.images[0] ? (
            <Image
              src={listing.images[0]}
              alt={listing.title}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className={cn("object-cover transition-transform duration-500 group-hover:scale-[1.06]", sold && "opacity-80 saturate-50")}
            />
          ) : (
            <span className="text-muted-foreground flex size-full items-center justify-center text-sm">No image</span>
          )}
        </Link>
        <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent" aria-hidden />
        <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5">
          <ConditionBadge condition={listing.condition} className="shadow-sm" />
          {listing.isFeatured ? (
            <Badge variant="amber" className="shadow-sm">
              Featured
            </Badge>
          ) : null}
          {sold ? (
            <Badge variant="destructive" className="shadow-sm">
              Sold
            </Badge>
          ) : null}
        </div>
        <WishlistHeart listingId={listing.id} className="absolute top-2 right-2 bg-white/85 shadow-sm backdrop-blur hover:bg-white" />
        {categoryName ? (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/85 px-2.5 py-1 text-xs font-semibold text-ink shadow-sm backdrop-blur">
            {categoryName}
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-display text-[1.05rem] leading-snug font-semibold text-ink">
          <Link href={`/listings/${listing.id}`} className="line-clamp-2 transition-colors group-hover:text-primary">
            {listing.title}
          </Link>
        </h3>
        <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">{listing.description}</p>

        <div className="text-muted-foreground flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5 text-primary" aria-hidden /> {listing.location}
          </span>
          <span className="tnum inline-flex items-center gap-1">
            <Eye className="size-3.5" aria-hidden /> {listing.views.toLocaleString("en-BD")}
          </span>
        </div>

        {listing.seller ? (
          <div className="mt-1 flex items-center gap-2">
            {listing.seller.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- seller avatar thumb
              <img src={listing.seller.image} alt="" className="size-6 rounded-full object-cover" />
            ) : (
              <span className="bg-primary/15 text-primary flex size-6 items-center justify-center rounded-full text-[11px] font-bold" aria-hidden>
                {sellerInitial}
              </span>
            )}
            <span className="text-muted-foreground truncate text-xs">
              <span className="font-medium text-ink">{listing.seller.name}</span> · verified seller
            </span>
          </div>
        ) : null}

        <div className="mt-auto flex items-end justify-between gap-2 border-t border-border/70 pt-3">
          <p className="tnum font-display text-primary text-xl font-bold tracking-tight">{formatBDT(listing.price)}</p>
          <Link
            href={`/listings/${listing.id}`}
            className="text-primary inline-flex min-h-10 items-center gap-1.5 rounded-lg px-2 text-sm font-semibold transition-colors hover:bg-primary/10"
          >
            View details <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>
      </div>
    </article>
  );
}
