"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CONDITIONS, CONDITION_LABELS, LOCATIONS } from "@/lib/constants";
import type { Category } from "@/types/api";

export interface FilterState {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  conditions: string[];
  location: string;
  sort: string;
}

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: Low to High" },
  { value: "price_desc", label: "Price: High to Low" },
  { value: "popular", label: "Most Popular" },
];

interface ListingFiltersProps {
  filters: FilterState;
  categories: Category[];
  onChange: (next: FilterState) => void;
  lockedCategory?: string;
}

export function ListingFilters({ filters, categories, onChange, lockedCategory }: ListingFiltersProps) {
  function toggleCondition(value: string, checked: boolean) {
    const next = checked ? [...filters.conditions, value] : filters.conditions.filter((c) => c !== value);
    onChange({ ...filters, conditions: next });
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="filter-category">Category</Label>
        <Select
          value={filters.category || "all"}
          onValueChange={(v) => onChange({ ...filters, category: v === "all" ? "" : v })}
          disabled={Boolean(lockedCategory)}
        >
          <SelectTrigger id="filter-category">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {categories.map((c) => (
              <SelectItem key={c.id} value={c.slug}>
                {c.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Price (BDT)</legend>
        <div className="flex items-center gap-2">
          <Input
            inputMode="numeric"
            placeholder="Min"
            aria-label="Minimum price"
            value={filters.minPrice}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value.replace(/[^\d]/g, "") })}
          />
          <span className="text-muted-foreground" aria-hidden>—</span>
          <Input
            inputMode="numeric"
            placeholder="Max"
            aria-label="Maximum price"
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value.replace(/[^\d]/g, "") })}
          />
        </div>
      </fieldset>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium">Condition</legend>
        <div className="space-y-2">
          {CONDITIONS.map((condition) => (
            <label key={condition} className="flex min-h-10 cursor-pointer items-center gap-2.5 text-sm">
              <Checkbox
                checked={filters.conditions.includes(condition)}
                onCheckedChange={(checked: boolean | "indeterminate") => toggleCondition(condition, checked === true)}
                aria-label={CONDITION_LABELS[condition]}
              />
              {CONDITION_LABELS[condition]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="filter-location">Location</Label>
        <Select
          value={filters.location || "all"}
          onValueChange={(v) => onChange({ ...filters, location: v === "all" ? "" : v })}
        >
          <SelectTrigger id="filter-location">
            <SelectValue placeholder="All of Bangladesh" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All of Bangladesh</SelectItem>
            {LOCATIONS.map((loc) => (
              <SelectItem key={loc} value={loc}>
                {loc}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label htmlFor="filter-sort">Sort by</Label>
        <Select value={filters.sort} onValueChange={(v) => onChange({ ...filters, sort: v })}>
          <SelectTrigger id="filter-sort">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {SORT_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}
