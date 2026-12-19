import type { Metadata } from "next";
import { cache, Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bot,
  CreditCard,
  HandCoins,
  ClipboardList,
  Star,
  PackageCheck,
  SearchCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { serverFetch } from "@/lib/api";
import { getRequestUser } from "@/lib/session-server";
import { Hero } from "@/components/home/hero";
import { StatCounter } from "@/components/home/stat-counter";
import { TestimonialsCarousel } from "@/components/home/testimonials-carousel";
import { ListingCard } from "@/components/listings/listing-card";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/shared/empty-state";
import { ListingGridSkeleton } from "@/components/shared/skeletons";
import { Skeleton } from "@/components/ui/skeleton";
import { SectionHeading } from "@/components/shared/section-heading";
import type { Category, Listing, PublicStats, Review } from "@/types/api";

export const metadata: Metadata = {
  title: "Home",
  description: "Buy and sell pre-owned goods from verified sellers across Bangladesh on Bechedaw.com.",
};

const STEPS = [
  { icon: ClipboardList, title: "Create your account", text: "Register as a buyer right away, or apply as a seller with your business details and NID." },
  { icon: ShoppingBag, title: "List or browse", text: "Sellers add photos, price and condition. Buyers search by category, price, condition and city." },
  { icon: CreditCard, title: "Pay securely", text: "Buyers pay by Stripe Checkout. Sellers mark confirmed orders as shipped." },
  { icon: PackageCheck, title: "Receive and review", text: "Buyers confirm delivery, then leave a review. Reviews build each seller's trust score." },
];

const BENEFITS = [
  { icon: BadgeCheck, title: "Verified sellers", text: "Sellers are approved by our admins after checking their documents." },
  { icon: ShieldCheck, title: "Moderated listings", text: "Every listing is reviewed before it goes live, so photos and prices match the item." },
  { icon: CreditCard, title: "Secure payments", text: "Stripe Checkout handles the money. Sellers confirm shipment. Buyers confirm delivery." },
  { icon: Star, title: "Community reviews", text: "Only buyers of delivered orders can review. Scores help you choose a seller." },
  { icon: Bot, title: "AI shopping assistant", text: "Tell the assistant what you need and your budget. It searches real listings and shows the matches." },
];

// Both the hero and the featured grid render the same catalog slice.
// React cache() dedupes the fetch within a single request.
const getFeaturedListings = cache(() => serverFetch<{ items: Listing[] }>("/listings?featured=true&limit=8&page=1"));

async function FeaturedSection() {
  const data = await getFeaturedListings();
  const items = data?.items ?? [];
  if (items.length === 0) {
    return (
      <EmptyState
        title="No featured listings yet"
        description="Featured listings from verified sellers will show up here soon."
        action={
          <Button asChild>
            <Link href="/listings">Browse all listings</Link>
          </Button>
        }
      />
    );
  }
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((listing) => (
        <ListingCard key={listing.id} listing={listing} />
      ))}
    </div>
  );
}

async function CategoriesSection() {
  const categories = await serverFetch<Category[]>("/categories");
  if (!categories || categories.length === 0) {
    return <p className="text-muted-foreground text-center text-sm">Categories are being prepared. Check back soon.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {categories.slice(0, 8).map((cat) => (
        <Link
          key={cat.id}
          href={`/categories/${cat.slug}`}
          className="group bg-card overflow-hidden rounded-2xl shadow-card transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <div className="relative aspect-[16/10] overflow-hidden bg-surface">
            {cat.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- category artwork from seed/CDN
              <img src={cat.image} alt="" className="size-full object-cover transition-transform duration-300 group-hover:scale-105" />
            ) : (
              <span className="text-muted-foreground flex size-full items-center justify-center text-sm">No image</span>
            )}
          </div>
          <div className="p-4">
            <h3 className="font-display font-semibold group-hover:text-primary">{cat.name}</h3>
            <p className="text-muted-foreground text-sm">{cat.listingCount} listing{cat.listingCount === 1 ? "" : "s"}</p>
          </div>
        </Link>
      ))}
    </div>
  );
}

async function StatsStrip() {
  const stats = await serverFetch<PublicStats>("/stats/public");
  const items = [
    { value: stats?.totalListings ?? 0, label: "Live listings" },
    { value: stats?.totalSellers ?? 0, label: "Verified sellers" },
    { value: stats?.totalUsers ?? 0, label: "Community members" },
    { value: stats?.totalOrders ?? 0, label: "Orders completed" },
  ];
  return (
    <section aria-label="Marketplace statistics" className="border-b border-border bg-card">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
        {items.map((item) => (
          <div key={item.label} className="text-center">
            <p className="font-display tnum text-primary text-4xl font-bold tracking-tight sm:text-5xl">
              <StatCounter value={item.value} />
            </p>
            <p className="text-muted-foreground mt-1 text-sm font-medium">{item.label}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

async function TestimonialsSection() {
  const testimonials = await serverFetch<Review[]>("/testimonials");
  if (!testimonials || testimonials.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <SectionHeading eyebrow="Community love" title="What buyers say" className="mb-10" />
      <TestimonialsCarousel testimonials={testimonials} />
    </section>
  );
}

async function HeroSection() {
  const [featuredData, user] = await Promise.all([
    getFeaturedListings(),
    getRequestUser(),
  ]);
  const sellHref = user ? (user.role === "seller" && user.sellerStatus === "approved" ? "/dashboard/seller/listings/create" : "/dashboard/user/become-seller") : "/register?role=sell";
  return <Hero featured={featuredData?.items ?? []} sellHref={sellHref} />;
}

function HeroFallback() {
  return (
    <section className="paper border-b border-border" aria-busy="true" aria-label="Loading">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
        <div className="space-y-5">
          <Skeleton className="h-8 w-56 rounded-full" />
          <Skeleton className="h-16 w-4/5" />
          <Skeleton className="h-5 w-full max-w-md" />
          <div className="flex gap-3">
            <Skeleton className="h-12 w-40" />
            <Skeleton className="h-12 w-40" />
          </div>
        </div>
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    </section>
  );
}

function StatsStripFallback() {
  return (
    <section aria-label="Marketplace statistics" className="border-b border-border bg-card" aria-busy="true">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <Skeleton className="h-9 w-20" />
            <Skeleton className="h-4 w-28" />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Suspense fallback={<HeroFallback />}>
        <HeroSection />
      </Suspense>
      <Suspense fallback={<StatsStripFallback />}>
        <StatsStrip />
      </Suspense>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <SectionHeading eyebrow="Hand-picked" title="Featured listings" align="left" />
          <Button asChild variant="outline">
            <Link href="/listings">
              View all <ArrowRight className="size-4" aria-hidden />
            </Link>
          </Button>
        </div>
        <Suspense fallback={<ListingGridSkeleton count={4} />}>
            <FeaturedSection />
          </Suspense>
        </section>

      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Simple by design" title="How Bechedaw works" description="From spare shelf to sold — in four honest steps." className="mb-12" />
          <ol className="relative grid gap-8 md:grid-cols-4">
            <span className="bg-border absolute top-8 right-[12%] left-[12%] hidden h-0.5 md:block" aria-hidden />
            {STEPS.map((step, i) => (
              <li key={step.title} className="relative pt-6 text-center">
                <span aria-hidden className="font-display text-primary/10 absolute -top-4 left-1/2 -translate-x-1/2 text-[6rem] leading-none font-bold select-none">
                  {i + 1}
                </span>
                <span className="from-primary to-primary-hover text-primary-foreground relative z-10 mx-auto flex size-16 items-center justify-center rounded-full bg-gradient-to-br shadow-lift">
                  <step.icon className="size-7" aria-hidden />
                </span>
                <h3 className="font-display mt-5 text-lg font-semibold">{step.title}</h3>
                <p className="text-muted-foreground mx-auto mt-2 max-w-60 text-sm leading-relaxed">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <SectionHeading eyebrow="Popular categories" title="Browse by category" className="mb-10" />
        <Suspense fallback={<ListingGridSkeleton count={4} />}>
            <CategoriesSection />
          </Suspense>
        </section>

      <section className="border-y border-border bg-surface">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <SectionHeading eyebrow="Why choose us" title="Why buy on Bechedaw?" className="mb-12" />
          <div className="mx-auto grid max-w-5xl gap-x-14 lg:grid-cols-2">
            {BENEFITS.map((b) => (
              <article key={b.title} className="group flex gap-4 border-b border-border/80 py-6">
                <span className="bg-primary/10 text-primary group-hover:bg-primary flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors group-hover:text-white">
                  <b.icon className="size-6" aria-hidden />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold">{b.title}</h3>
                  <p className="text-muted-foreground mt-1.5 leading-relaxed">{b.text}</p>
                </div>
              </article>
            ))}
          </div>
          </div>
      </section>

      <Suspense fallback={null}>
        <TestimonialsSection />
      </Suspense>

      <section className="bg-primary-deep relative overflow-hidden">
        <span aria-hidden className="font-display pointer-events-none absolute -top-8 right-0 text-[11rem] leading-none font-bold text-white/[0.05] select-none">
          ৳
        </span>
        <div className="relative mx-auto flex max-w-7xl flex-col items-center gap-6 px-4 py-20 text-center sm:px-6 lg:px-8">
          <HandCoins className="text-accent size-11" aria-hidden />
          <h2 className="font-display max-w-2xl text-4xl font-bold text-white sm:text-5xl">Have something to sell? বেচে দাও.</h2>
          <p className="max-w-xl text-lg text-teal-100/75">
            Apply once, get verified by our team, then list items for buyers across Bangladesh. Payments run through Stripe.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Button asChild variant="cta" size="lg" className="px-8">
              <Link href="/become-seller">
                Start selling <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-teal-100/85">
              <Truck className="text-accent size-4" aria-hidden /> Free delivery for buyers
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-teal-100/85">
              <SearchCheck className="text-accent size-4" aria-hidden /> Every listing moderated
            </span>
            <span className="inline-flex items-center gap-2 text-sm font-medium text-teal-100/85">
              <Star className="fill-accent text-accent size-4" aria-hidden /> Reviews you can trust
            </span>
          </div>
        </div>
      </section>
    </>
  );
}
