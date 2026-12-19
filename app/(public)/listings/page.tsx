import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseListings } from "@/components/listings/browse-listings";
import { ListingGridSkeleton } from "@/components/shared/skeletons";

export const metadata: Metadata = {
  title: "Browse listings",
  description: "Search pre-owned electronics, furniture, vehicles and more from verified sellers across Bangladesh.",
};

export default function ListingsPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><ListingGridSkeleton count={6} /></div>}>
      <BrowseListings />
    </Suspense>
  );
}
