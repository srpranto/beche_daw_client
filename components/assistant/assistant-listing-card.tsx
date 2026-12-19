import Link from "next/link";
import { MapPin } from "lucide-react";
import { formatBDT } from "@/lib/format";
import type { SafeListing } from "@/types/api";

export function AssistantListingCard({ listing }: { listing: SafeListing }) {
  return (
    <Link
      href={listing.url}
      className="bg-card hover:border-primary flex w-full max-w-xs items-center gap-3 rounded-xl border border-border p-2.5 shadow-sm transition-colors"
    >
      {listing.image ? (
        // eslint-disable-next-line @next/next/no-img-element -- assistant inline thumbs
        <img src={listing.image} alt="" className="size-14 shrink-0 rounded-lg object-cover" />
      ) : (
        <span className="bg-surface size-14 shrink-0 rounded-lg" aria-hidden />
      )}
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{listing.title}</span>
        <span className="text-primary block text-sm font-bold">{formatBDT(listing.price)}</span>
        <span className="text-muted-foreground flex items-center gap-1 text-xs">
          <MapPin className="size-3" aria-hidden /> {listing.location} · {listing.condition}
        </span>
      </span>
    </Link>
  );
}
