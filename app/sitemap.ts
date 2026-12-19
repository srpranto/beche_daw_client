import type { MetadataRoute } from "next";
import { serverFetch } from "@/lib/api";
import type { Category, Listing } from "@/types/api";

const base = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${base}/`, changeFrequency: "daily", priority: 1 },
    { url: `${base}/listings`, changeFrequency: "daily", priority: 0.9 },
    { url: `${base}/categories`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${base}/about`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/become-seller`, changeFrequency: "monthly", priority: 0.6 },
  ];

  const [categories, listings] = await Promise.all([
    serverFetch<Category[]>("/categories"),
    serverFetch<{ items: Listing[] }>("/listings?page=1&limit=24"),
  ]);

  const categoryRoutes: MetadataRoute.Sitemap = (categories ?? []).map((c) => ({
    url: `${base}/categories/${c.slug}`,
    changeFrequency: "daily" as const,
    priority: 0.7,
  }));
  const listingRoutes: MetadataRoute.Sitemap = (listings?.items ?? []).map((l) => ({
    url: `${base}/listings/${l.id}`,
    lastModified: new Date(l.updatedAt),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...categoryRoutes, ...listingRoutes];
}
