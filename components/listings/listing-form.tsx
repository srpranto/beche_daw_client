"use client";

import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { UploadField } from "@/components/shared/upload-field";
import { useCategories } from "@/lib/queries";
import { CONDITIONS, CONDITION_LABELS, LOCATIONS } from "@/lib/constants";
import { listingSchema, type ListingFormInput } from "@/lib/validations";
import { cn } from "@/lib/utils";
import type { Listing } from "@/types/api";

interface ListingFormProps {
  initial?: Listing;
  submitLabel: string;
  submittingLabel: string;
  submitting: boolean;
  onSubmit: (values: ListingFormInput) => void;
  note?: string;
}

export function ListingForm({ initial, submitLabel, submittingLabel, submitting, onSubmit, note }: ListingFormProps) {
  const { data: categories, isPending: categoriesPending } = useCategories();
  const {
    register,
    handleSubmit,
    setValue,
    control,
    formState: { errors },
  } = useForm<ListingFormInput>({
    resolver: zodResolver(listingSchema),
    defaultValues: initial
      ? {
          title: initial.title,
          description: initial.description,
          price: initial.price,
          categoryId: initial.categoryId,
          condition: initial.condition,
          location: initial.location,
          images: initial.images,
        }
      : { images: [], condition: "used", location: "Dhaka" },
  });

  const images = useWatch({ control, name: "images" });
  const condition = useWatch({ control, name: "condition" });
  const location = useWatch({ control, name: "location" });
  const categoryId = useWatch({ control, name: "categoryId" });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      {note ? <p className="rounded-lg border border-border bg-surface px-4 py-3 text-sm">{note}</p> : null}

      <div className="space-y-2">
        <Label htmlFor="listing-title">Title</Label>
        <Input id="listing-title" placeholder="e.g. iPhone 13 Pro 256GB — excellent condition" {...register("title")} aria-invalid={Boolean(errors.title)} />
        {errors.title ? <p className="text-danger text-sm">{errors.title.message}</p> : null}
      </div>

      <div className="space-y-2">
        <Label htmlFor="listing-description">Description</Label>
        <Textarea id="listing-description" rows={6} placeholder="Describe the item, its condition, what's included, and any flaws…" {...register("description")} aria-invalid={Boolean(errors.description)} />
        {errors.description ? <p className="text-danger text-sm">{errors.description.message}</p> : null}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="listing-price">Price (BDT)</Label>
          <Input id="listing-price" inputMode="numeric" placeholder="15000" {...register("price", { valueAsNumber: true })} aria-invalid={Boolean(errors.price)} />
          {errors.price ? <p className="text-danger text-sm">{errors.price.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="listing-condition">Condition</Label>
          <Select value={condition} onValueChange={(v) => setValue("condition", v as ListingFormInput["condition"], { shouldValidate: true })}>
            <SelectTrigger id="listing-condition">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CONDITIONS.map((c) => (
                <SelectItem key={c} value={c}>
                  {CONDITION_LABELS[c]}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.condition ? <p className="text-danger text-sm">{errors.condition.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="listing-category">Category</Label>
          <Select value={categoryId ?? ""} onValueChange={(v) => setValue("categoryId", v, { shouldValidate: true })} disabled={categoriesPending}>
            <SelectTrigger id="listing-category">
              <SelectValue placeholder={categoriesPending ? "Loading categories…" : "Select a category"} />
            </SelectTrigger>
            <SelectContent>
              {(categories ?? []).map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.categoryId ? <p className="text-danger text-sm">{errors.categoryId.message}</p> : null}
        </div>
        <div className="space-y-2">
          <Label htmlFor="listing-location">Location</Label>
          <Select value={location} onValueChange={(v) => setValue("location", v, { shouldValidate: true })}>
            <SelectTrigger id="listing-location">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LOCATIONS.map((loc) => (
                <SelectItem key={loc} value={loc}>
                  {loc}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.location ? <p className="text-danger text-sm">{errors.location.message}</p> : null}
        </div>
      </div>

      <div>
        <UploadField
          label="Photos (1–5)"
          value={images}
          onChange={(urls) => setValue("images", urls, { shouldValidate: true })}
          max={5}
          hint="Clear photos from multiple angles sell faster. Uploaded via ImgBB."
        />
        {errors.images ? <p className={cn("text-danger mt-1 text-sm")}>{errors.images.message}</p> : null}
      </div>

      <Button type="submit" disabled={submitting} className="w-full sm:w-auto">
        {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
        {submitting ? submittingLabel : submitLabel}
      </Button>
    </form>
  );
}
