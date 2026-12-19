import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BadgeCheck, Bot, CreditCard, HeartHandshake, Star, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";
import { serverFetch } from "@/lib/api";
import { StatCounter } from "@/components/home/stat-counter";
import { Skeleton } from "@/components/ui/skeleton";
import type { PublicStats } from "@/types/api";

export const metadata: Metadata = {
  title: "About us",
  description: "Bechedaw.com is Bangladesh's trusted community marketplace for pre-owned goods — verified sellers, moderated listings and secure payments.",
};

const VALUES = [
  { icon: BadgeCheck, title: "Trust first", text: "Sellers are verified by real admins before they can list. Document checks keep scammers out." },
  { icon: ShieldCheck, title: "Moderated always", text: "Every listing is reviewed for accuracy and fairness before it reaches buyers." },
  { icon: CreditCard, title: "Secure money", text: "Stripe-powered checkout with server-side verification means payments just work — safely." },
  { icon: Star, title: "Community voice", text: "Delivered-order reviews build a public trust score for every seller." },
  { icon: Bot, title: "Helpful AI", text: "Our assistant recommends only real listings returned by live search tools." },
  { icon: HeartHandshake, title: "Sustainability", text: "Every second-hand purchase saves resources and keeps good things in use longer." },
];

async function AboutStats() {
  const stats = await serverFetch<PublicStats>("/stats/public");
  const items = [
    { value: stats?.totalListings ?? 0, label: "Live listings" },
    { value: stats?.totalSellers ?? 0, label: "Verified sellers" },
    { value: stats?.totalUsers ?? 0, label: "Community members" },
    { value: stats?.totalOrders ?? 0, label: "Paid orders" },
  ];
  return (
    <section aria-label="Marketplace statistics" className="bg-card mb-14 grid grid-cols-2 gap-6 rounded-2xl p-8 shadow-card lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="text-center">
          <p className="font-display tnum text-primary text-4xl font-bold tracking-tight sm:text-5xl">
            <StatCounter value={item.value} />
          </p>
          <p className="text-muted-foreground mt-1 text-sm font-medium">{item.label}</p>
        </div>
      ))}
    </section>
  );
}

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="About Bechedaw"
        title="বেচে দাও — give good things a second life"
        description="Bechedaw is a Bangladeshi community marketplace where pre-owned electronics, furniture, vehicles, books and fashion find new homes — safely."
        className="mb-12"
      />

      <Suspense
        fallback={
          <section aria-label="Marketplace statistics" className="bg-card mb-14 grid grid-cols-2 gap-6 rounded-2xl p-8 shadow-card lg:grid-cols-4" aria-busy="true">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <Skeleton className="h-11 w-20" />
                <Skeleton className="h-4 w-28" />
              </div>
            ))}
          </section>
        }
      >
        <AboutStats />
      </Suspense>

      <section aria-labelledby="mission-heading" className="grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 id="mission-heading" className="font-display text-2xl font-bold sm:text-3xl">Our mission</h2>
          <p className="text-muted-foreground mt-4 leading-relaxed">
            Bangladesh loves a good bargain — and well-kept things deserve long lives. Bechedaw connects buyers and verified
            sellers across Dhaka, Chattogram, Sylhet and beyond, with the moderation and payment protections that informal
            buy/sell groups can&apos;t offer.
          </p>
          <p className="text-muted-foreground mt-3 leading-relaxed">
            Sellers apply with business details and an NID document. Admins approve them, moderate every listing, and keep
            payments flowing through Stripe. Buyers get free delivery, order timelines, receipts and a review voice after
            every delivered order.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/listings">Explore listings</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/become-seller">Become a seller</Link>
            </Button>
          </div>
        </div>
        <div className="paper rounded-2xl border border-border p-8">
          <h3 className="font-display text-xl font-semibold">How it works</h3>
          <ol className="text-muted-foreground mt-4 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed">
            <li>Sellers apply and are approved by Bechedaw admins.</li>
            <li>Listings are moderated before they go live.</li>
            <li>Buyers pay securely via Stripe Checkout.</li>
            <li>Sellers ship; buyers confirm delivery and leave reviews.</li>
          </ol>
        </div>
      </section>

      <section className="mt-16" aria-labelledby="values-heading">
        <h2 id="values-heading" className="font-display text-center text-3xl font-bold tracking-tight sm:text-4xl">What we stand for</h2>
        <div className="mx-auto mt-10 grid max-w-5xl gap-x-14 lg:grid-cols-2">
          {VALUES.map((v) => (
            <article key={v.title} className="group flex gap-4 border-b border-border/80 py-6">
              <span className="bg-primary/10 text-primary group-hover:bg-primary flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors group-hover:text-white">
                <v.icon className="size-6" aria-hidden />
              </span>
              <div>
                <h3 className="font-display text-lg font-semibold">{v.title}</h3>
                <p className="text-muted-foreground mt-1.5 leading-relaxed">{v.text}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

    </div>
  );
}
