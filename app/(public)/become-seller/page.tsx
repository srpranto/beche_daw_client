import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { BadgeCheck, CreditCard, HandCoins, ShieldCheck, Truck } from "lucide-react";
import { auth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { SectionHeading } from "@/components/shared/section-heading";

export const metadata: Metadata = {
  title: "Become a seller",
  description: "Sell on Bechedaw.com — get verified, list your items, and get paid securely via Stripe.",
};

const PERKS = [
  { icon: BadgeCheck, title: "Verified badge", text: "Admin-approved sellers earn buyer trust and a public trust score from reviews." },
  { icon: CreditCard, title: "Secure payouts flow", text: "Buyers pay via Stripe Checkout; confirmed orders are yours to ship and fulfil." },
  { icon: Truck, title: "Reach all of Bangladesh", text: "Listings appear in search, categories and recommendations from Dhaka to Barishal." },
  { icon: HandCoins, title: "Free to start", text: "No listing fees. Just clear photos, honest conditions and fair prices." },
];

export default async function BecomeSellerPage() {
  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null);
  const user = session?.user as { role?: string; sellerStatus?: string | null } | undefined;

  const cta = !user
    ? { href: "/register?role=sell", label: "Apply as a seller" }
    : user.role === "seller" && user.sellerStatus === "approved"
      ? { href: "/dashboard/seller/listings/create", label: "Create a listing" }
      : { href: "/dashboard/user/become-seller", label: "Complete your application" };

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <SectionHeading
        eyebrow="Sell on Bechedaw"
        title="Turn your spare shelf into income"
        description="Apply with your business details and NID, get approved by our admins, then list items that reach buyers nationwide."
        className="mb-12"
      />

      <div className="mx-auto grid max-w-5xl gap-x-14 lg:grid-cols-2">
        {PERKS.map((perk) => (
          <article key={perk.title} className="group flex gap-4 border-b border-border/80 py-6">
            <span className="bg-primary/10 text-primary group-hover:bg-primary flex size-12 shrink-0 items-center justify-center rounded-xl transition-colors group-hover:text-white">
              <perk.icon className="size-6" aria-hidden />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold">{perk.title}</h2>
              <p className="text-muted-foreground mt-1.5 leading-relaxed">{perk.text}</p>
            </div>
          </article>
        ))}
      </div>

      <section className="bg-card mt-12 grid gap-8 rounded-2xl p-8 shadow-card lg:grid-cols-2" aria-labelledby="steps-heading">
        <div>
          <h2 id="steps-heading" className="font-display text-2xl font-bold">How seller approval works</h2>
          <ol className="text-muted-foreground mt-4 list-decimal space-y-3 pl-5 leading-relaxed">
            <li>Create an account choosing <strong className="text-ink">Sell</strong> (or apply from your buyer dashboard).</li>
            <li>Add your business name, description and NID document upload.</li>
            <li>An admin reviews your application — you&apos;ll get an in-app notification either way.</li>
            <li>Once approved, create listings. Each listing is moderated before it goes live.</li>
          </ol>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="cta" size="lg">
              <Link href={cta.href}>{cta.label}</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/listings">See live listings</Link>
            </Button>
          </div>
        </div>
        <div className="paper flex items-center rounded-2xl border border-border p-8">
          <div className="space-y-3">
            <p className="flex items-start gap-2 text-sm">
              <ShieldCheck className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
              Only admins can approve sellers — and every approval is recorded with a reviewer and timestamp.
            </p>
            <p className="flex items-start gap-2 text-sm">
              <ShieldCheck className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
              Pending sellers can browse and buy. Seller tools appear only after approval.
            </p>
            <p className="flex items-start gap-2 text-sm">
              <ShieldCheck className="text-primary mt-0.5 size-5 shrink-0" aria-hidden />
              Rejected applications include a reason, and you can reapply with corrected details.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
