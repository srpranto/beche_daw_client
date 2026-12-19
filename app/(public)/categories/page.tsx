import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { serverFetch } from "@/lib/api";
import { EmptyState } from "@/components/shared/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { Category } from "@/types/api";

export const metadata: Metadata = {
  title: "Categories",
  description: "Browse Bechedaw listings by category — electronics, furniture, vehicles, books, fashion and more.",
};

async function CategoriesContent() {
  const categories = await serverFetch<Category[]>("/categories");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">Categories</h1>
      <p className="text-muted-foreground mt-2 max-w-2xl">From electronics to home appliances — find pre-owned treasures near you, from verified sellers.</p>

      {!categories || categories.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="No categories yet" description="Categories will appear here once the marketplace is stocked." />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/categories/${cat.slug}`}
              className="group bg-card overflow-hidden rounded-2xl shadow-card transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-surface">
                {cat.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cat.image} alt={cat.name} className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
                ) : (
                  <span className="text-muted-foreground flex size-full items-center justify-center text-sm">No image</span>
                )}
              </div>
              <div className="p-5">
                <h2 className="font-display text-lg font-semibold group-hover:text-primary">{cat.name}</h2>
                <p className="text-muted-foreground mt-1 line-clamp-2 text-sm">{cat.description || "Explore listings in this category."}</p>
                <p className="text-primary mt-3 text-sm font-medium">{cat.listingCount} live listing{cat.listingCount === 1 ? "" : "s"}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CategoriesPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true">
          <Skeleton className="h-10 w-52" />
          <Skeleton className="mt-3 h-5 w-96 max-w-full" />
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl shadow-card">
                <Skeleton className="aspect-[16/10] w-full rounded-none" />
                <div className="space-y-2 p-5">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      }
    >
      <CategoriesContent />
    </Suspense>
  );
}
