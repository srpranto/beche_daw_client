"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate, initials as getInitials } from "@/lib/format";
import type { Review } from "@/types/api";

export function TestimonialsCarousel({ testimonials }: { testimonials: Review[] }) {
  const [index, setIndex] = useState(0);
  if (testimonials.length === 0) return null;
  const current = testimonials[index % testimonials.length];
  const reviewer = current.reviewer;
  const reviewerInitials = getInitials(reviewer?.name);

  return (
    <div className="mx-auto max-w-2xl">
      <Card className="py-8">
        <CardContent className="space-y-4 text-center">
          <Quote className="text-accent mx-auto size-8" aria-hidden />
          <div className="flex justify-center gap-0.5" aria-label={`${current.rating} out of 5 stars`}>
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className={i < current.rating ? "fill-accent text-accent size-5" : "text-border size-5"} aria-hidden />
            ))}
          </div>
          <blockquote className="text-lg leading-relaxed text-ink">“{current.comment}”</blockquote>
          <div className="flex items-center justify-center gap-3">
            <Avatar>
              {reviewer?.image ? <AvatarImage src={reviewer.image} alt="" /> : null}
              <AvatarFallback>{reviewerInitials}</AvatarFallback>
            </Avatar>
            <div className="text-left">
              <p className="font-medium">{reviewer?.name ?? "Bechedaw user"}</p>
              <p className="text-muted-foreground text-xs">{formatDate(current.createdAt)}</p>
            </div>
          </div>
        </CardContent>
      </Card>
      <div className="mt-4 flex items-center justify-center gap-3">
        <Button
          variant="outline"
          size="icon"
          aria-label="Previous testimonial"
          onClick={() => setIndex((i) => (i - 1 + testimonials.length) % testimonials.length)}
        >
          <ChevronLeft className="size-4" />
        </Button>
        <span className="text-muted-foreground text-sm" aria-live="polite">
          {index + 1} / {testimonials.length}
        </span>
        <Button variant="outline" size="icon" aria-label="Next testimonial" onClick={() => setIndex((i) => (i + 1) % testimonials.length)}>
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
