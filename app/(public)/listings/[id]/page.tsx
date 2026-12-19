import { cache } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, CalendarDays, Eye, MapPin, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ConditionBadge } from "@/components/listings/condition-badge";
import { Gallery } from "@/components/listings/gallery";
import { ListingActions } from "@/components/listings/listing-actions";
import { EmptyState } from "@/components/shared/empty-state";
import { serverFetch } from "@/lib/api";
import { formatBDT, formatDate, initials } from "@/lib/format";
import type { ListingDetail, Review } from "@/types/api";

interface PageProps {
  params: Promise<{ id: string }>;
}

// Shared between generateMetadata and the page — one upstream call per request.
const getListing = cache((id: string) => serverFetch<ListingDetail>(`/listings/${id}`));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListing(id);
  if (!listing) return { title: "Listing not found" };
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
    openGraph: {
      title: listing.title,
      description: listing.description.slice(0, 160),
      images: listing.images[0] ? [{ url: listing.images[0] }] : undefined,
      type: "website",
    },
  };
}

export default async function ListingDetailPage({ params }: PageProps) {
  const { id } = await params;
  const [listing, reviews] = await Promise.all([
    getListing(id),
    serverFetch<Review[]>(`/listings/${id}/reviews`),
  ]);
  if (!listing) notFound();

  const seller = listing.seller;
  const sellerInitials = initials(seller?.name);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="text-muted-foreground mb-5 flex flex-wrap items-center gap-1.5 text-sm">
        <Link href="/" className="hover:text-primary">Home</Link>
        <span aria-hidden>/</span>
        <Link href="/listings" className="hover:text-primary">Browse listings</Link>
        {listing.category ? (
          <>
            <span aria-hidden>/</span>
            <Link href={`/categories/${listing.category.slug}`} className="hover:text-primary">
              {listing.category.name}
            </Link>
          </>
        ) : null}
        <span aria-hidden>/</span>
        <span className="text-ink line-clamp-1 max-w-52 font-medium">{listing.title}</span>
      </nav>

      {listing.status === "sold" ? (
        <div className="mb-6 rounded-2xl border border-border bg-surface px-5 py-4 text-sm font-medium" role="status">
          This item has been <strong>sold</strong>. It remains visible for reference but can no longer be purchased.
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-6">
          <Gallery images={listing.images} title={listing.title} />

          <section aria-labelledby="desc-heading" className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <h2 id="desc-heading" className="font-display text-xl font-semibold">Description</h2>
            <p className="text-muted-foreground mt-3 max-w-[72ch] leading-relaxed whitespace-pre-wrap">{listing.description}</p>
          </section>

          <section aria-labelledby="reviews-heading" className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            <h2 id="reviews-heading" className="font-display text-xl font-semibold">Buyer reviews for this item</h2>
            {!reviews || reviews.length === 0 ? (
              <p className="text-muted-foreground mt-3 text-sm">No reviews yet for this listing.</p>
            ) : (
              <ul className="mt-4 divide-y divide-border">
                {reviews.map((review) => (
                  <li key={review.id} className="flex gap-3 py-4">
                    <Avatar className="size-10">
                      {review.reviewer?.image ? <AvatarImage src={review.reviewer.image} alt="" /> : null}
                      <AvatarFallback>{review.reviewer?.name?.[0] ?? "?"}</AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium">{review.reviewer?.name ?? "Anonymous buyer"}</p>
                      <p className="flex items-center gap-1 text-sm" aria-label={`${review.rating} stars`}>
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={i < review.rating ? "fill-accent text-accent size-3.5" : "text-border size-3.5"} aria-hidden />
                        ))}
                        <span className="text-muted-foreground ml-1 text-xs">{formatDate(review.createdAt)}</span>
                      </p>
                      <p className="text-muted-foreground mt-1 text-sm">{review.comment}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-5">
          <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
            {listing.category ? (
              <Link href={`/categories/${listing.category.slug}`}>
                <Badge variant="secondary" className="hover:bg-border/70">{listing.category.name}</Badge>
              </Link>
            ) : null}
            <h1 className="font-display mt-3 text-2xl leading-tight font-bold">{listing.title}</h1>
            <p className="text-primary font-display mt-2 text-3xl font-bold">{formatBDT(listing.price)}</p>
            <div className="text-muted-foreground mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <ConditionBadge condition={listing.condition} />
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-4" aria-hidden /> {listing.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="size-4" aria-hidden /> {listing.views} views
              </span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays className="size-4" aria-hidden /> {formatDate(listing.createdAt)}
              </span>
            </div>
            <div className="mt-6">
              <ListingActions listingId={listing.id} sellerId={listing.sellerId} status={listing.status} />
            </div>
            <p className="text-muted-foreground mt-4 text-xs">
              Price is set by the seller and confirmed by our server at checkout. Delivery is free across Bangladesh.
            </p>
          </div>

          {seller ? (
            <Card>
              <CardHeader>
                <CardTitle>Seller</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center gap-3">
                  <Avatar className="size-12">
                    {seller.image ? <AvatarImage src={seller.image} alt="" /> : null}
                    <AvatarFallback>{sellerInitials}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="flex items-center gap-1.5 font-semibold">
                      {seller.name}
                      <BadgeCheck className="text-primary size-4" aria-label="Verified seller" />
                    </p>
                    <p className="text-muted-foreground flex items-center gap-1 text-sm">
                      <MapPin className="size-3.5" aria-hidden /> {seller.location}
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="bg-surface rounded-xl p-3">
                    <p className="text-muted-foreground text-xs">Trust score</p>
                    <p className="mt-0.5 flex items-center gap-1 font-semibold">
                      <Star className="fill-accent text-accent size-4" aria-hidden />
                      {seller.avgRating !== null ? `${seller.avgRating} / 5` : "No ratings yet"}
                    </p>
                  </div>
                  <div className="bg-surface rounded-xl p-3">
                    <p className="text-muted-foreground text-xs">Reviews</p>
                    <p className="mt-0.5 font-semibold">{seller.reviewCount}</p>
                  </div>
                  <div className="bg-surface rounded-xl p-3">
                    <p className="text-muted-foreground text-xs">Member since</p>
                    <p className="mt-0.5 font-semibold">{formatDate(seller.memberSince)}</p>
                  </div>
                  <div className="bg-surface rounded-xl p-3">
                    <p className="text-muted-foreground text-xs">Status</p>
                    <p className="mt-0.5 font-semibold">Verified seller</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ) : (
            <EmptyState title="Seller unavailable" description="Seller information could not be loaded." />
          )}
        </div>
      </div>
    </div>
  );
}
