import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache, Suspense } from "react";
import { BrowseListings } from "@/components/listings/browse-listings";
import { ListingGridSkeleton } from "@/components/shared/skeletons";
import { serverFetch } from "@/lib/api";
import type { Category } from "@/types/api";

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Shared between generateMetadata and the page — one upstream call per request.
const getCategories = cache(() => serverFetch<Category[]>("/categories"));

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories?.find((c) => c.slug === slug);
  if (!category) return { title: "Category not found" };
  return {
    title: `${category.name} for sale in Bangladesh`,
    description: category.description || `Browse ${category.name} listings from verified sellers on Bechedaw.com.`,
  };
}

export default async function CategoryDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const categories = await getCategories();
  const category = categories?.find((c) => c.slug === slug);
  if (!category) notFound();

  return (
    <Suspense fallback={<div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"><ListingGridSkeleton count={6} /></div>}>
      <BrowseListings lockedCategory={category.slug} lockedCategoryName={category.name} />
    </Suspense>
  );
}
