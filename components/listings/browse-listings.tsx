"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ListingCard } from "@/components/listings/listing-card";
import { ListingFilters, type FilterState } from "@/components/listings/listing-filters";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { ListingGridSkeleton } from "@/components/shared/skeletons";
import { useCategories, useListings } from "@/lib/queries";
import { CONDITION_LABELS } from "@/lib/constants";
import { friendlyError } from "@/lib/api";

const DEFAULT_FILTERS: FilterState = {
  q: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  conditions: [],
  location: "",
  sort: "newest",
};

function filtersFromParams(params: URLSearchParams, lockedCategory?: string): FilterState {
  const conditionParam = params.get("condition") ?? "";
  return {
    q: params.get("q") ?? "",
    category: lockedCategory ?? params.get("category") ?? "",
    minPrice: params.get("minPrice") ?? "",
    maxPrice: params.get("maxPrice") ?? "",
    conditions: conditionParam ? conditionParam.split(",").filter(Boolean) : [],
    location: params.get("location") ?? "",
    sort: params.get("sort") ?? "newest",
  };
}

export function BrowseListings({ lockedCategory, lockedCategoryName }: { lockedCategory?: string; lockedCategoryName?: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [filters, setFilters] = useState<FilterState>(() =>
    filtersFromParams(new URLSearchParams(searchParams.toString()), lockedCategory),
  );
  const [searchInput, setSearchInput] = useState(() => filters.q);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const page = Number(searchParams.get("page") ?? "1") || 1;
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const { data: categories } = useCategories();
  const query = useListings({
    q: filters.q || undefined,
    category: filters.category || undefined,
    minPrice: filters.minPrice ? Number(filters.minPrice) : undefined,
    maxPrice: filters.maxPrice ? Number(filters.maxPrice) : undefined,
    condition: filters.conditions.length ? filters.conditions : undefined,
    location: filters.location || undefined,
    sort: filters.sort,
    page,
    limit: 12,
  });

  // All filter state lives in the URL (shareable / refresh-safe). Zero frontend filtering.
  function syncUrl(next: FilterState, nextPage = 1) {
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (!lockedCategory && next.category) params.set("category", next.category);
    if (next.minPrice) params.set("minPrice", next.minPrice);
    if (next.maxPrice) params.set("maxPrice", next.maxPrice);
    if (next.conditions.length) params.set("condition", next.conditions.join(","));
    if (next.location) params.set("location", next.location);
    if (next.sort !== "newest") params.set("sort", next.sort);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    router.replace(qs ? `?${qs}` : "?", { scroll: false });
  }

  function handleFilterChange(next: FilterState) {
    setFilters(next);
    syncUrl(next, 1);
  }

  function handleSearchChange(value: string) {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      const next = { ...filters, q: value.trim() };
      setFilters(next);
      syncUrl(next, 1);
    }, 400);
  }

  function clearAll() {
    setSearchInput("");
    setFilters(DEFAULT_FILTERS);
    syncUrl(DEFAULT_FILTERS, 1);
  }

  const activeChips: { label: string; clear: () => void }[] = [];
  if (filters.category && !lockedCategory) {
    const name = categories?.find((c) => c.slug === filters.category)?.name ?? filters.category;
    activeChips.push({ label: name, clear: () => handleFilterChange({ ...filters, category: "" }) });
  }
  if (filters.minPrice) activeChips.push({ label: `Min ৳${filters.minPrice}`, clear: () => handleFilterChange({ ...filters, minPrice: "" }) });
  if (filters.maxPrice) activeChips.push({ label: `Max ৳${filters.maxPrice}`, clear: () => handleFilterChange({ ...filters, maxPrice: "" }) });
  filters.conditions.forEach((c) =>
    activeChips.push({
      label: CONDITION_LABELS[c as keyof typeof CONDITION_LABELS] ?? c,
      clear: () => handleFilterChange({ ...filters, conditions: filters.conditions.filter((x) => x !== c) }),
    }),
  );
  if (filters.location) activeChips.push({ label: filters.location, clear: () => handleFilterChange({ ...filters, location: "" }) });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {lockedCategoryName ? `${lockedCategoryName} listings` : "Browse listings"}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm" aria-live="polite">
            {query.isPending ? "Searching…" : `${query.data?.total ?? 0} result${query.data?.total === 1 ? "" : "s"} found`}
          </p>
        </div>
        <div className="flex gap-2">
          <div className="relative flex-1 md:w-72">
            <Search className="text-muted-foreground absolute top-1/2 left-3 size-4 -translate-y-1/2" aria-hidden />
            <Input
              value={searchInput}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search title or description…"
              aria-label="Search listings"
              className="pl-9"
            />
          </div>
          <Dialog open={mobileFiltersOpen} onOpenChange={setMobileFiltersOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="lg:hidden">
                <SlidersHorizontal className="size-4" aria-hidden /> Filters
              </Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Filters</DialogTitle>
                <DialogDescription>Filter by category, price, condition and location.</DialogDescription>
              </DialogHeader>
              <ListingFilters
                filters={filters}
                categories={categories ?? []}
                onChange={handleFilterChange}
                lockedCategory={lockedCategory}
              />
              <Button onClick={() => setMobileFiltersOpen(false)}>Show results</Button>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {activeChips.length > 0 ? (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.clear}
              className="bg-primary/10 text-primary hover:bg-primary/20 inline-flex min-h-9 items-center gap-1.5 rounded-full px-3 text-sm font-medium"
              aria-label={`Remove filter ${chip.label}`}
            >
              {chip.label} <X className="size-3.5" aria-hidden />
            </button>
          ))}
          <button type="button" onClick={clearAll} className="text-muted-foreground hover:text-ink min-h-9 px-2 text-sm font-medium underline">
            Clear all
          </button>
        </div>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label="Listing filters">
          <div className="bg-card sticky top-24 rounded-2xl border border-border p-5 shadow-sm">
            <ListingFilters filters={filters} categories={categories ?? []} onChange={handleFilterChange} lockedCategory={lockedCategory} />
          </div>
        </aside>

        <section aria-label="Results">
          {query.isPending ? (
            <ListingGridSkeleton count={6} />
          ) : query.isError ? (
            <ErrorState message={friendlyError(query.error)} onRetry={() => void query.refetch()} />
          ) : !query.data || query.data.items.length === 0 ? (
            <EmptyState
              title="No listings match your filters"
              description="Try broadening your price range, removing a condition, or clearing filters to see more of the bazaar."
              action={
                <Button onClick={clearAll}>Clear filters</Button>
              }
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {query.data.items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
              <div className="mt-10">
                <PaginationBar
                  page={query.data.page}
                  totalPages={query.data.totalPages}
                  onPageChange={(p) => {
                    syncUrl(filters, p);
                    window.scrollTo({ top: 0, behavior: "smooth" });
                  }}
                />
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
