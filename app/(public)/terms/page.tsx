import type { Metadata } from "next";

export const metadata: Metadata = { title: "Terms of Service", description: "The terms governing buying and selling on Bechedaw.com." };

const SECTIONS: [string, string[]][] = [
  ["1. Accounts", [
    "You must provide accurate information and a profile image when registering. Sellers additionally submit business details and an NID or supporting document for admin verification.",
    "You are responsible for keeping your password confidential. Banned accounts lose access immediately; bans are enforced at sign-in and on every API request.",
  ]],
  ["2. Listings & moderation", [
    "Listings must describe the actual item, its condition (new, like-new, used or refurbished), price in BDT and location. Bechedaw moderates every listing before it goes live and may reject or remove listings at its discretion.",
    "Editing a listing returns it to pending moderation. Sold listings remain visible for reference but cannot be purchased again.",
  ]],
  ["3. Orders & payment", [
    "Orders are created server-side at the listing's current price. Payment is processed by Stripe Checkout; an order becomes confirmed only after server-side verification or webhook confirmation.",
    "Delivery is free within Bangladesh. Sellers must ship confirmed orders promptly and mark them shipped in their dashboard.",
  ]],
  ["4. Reviews", [
    "Only buyers of delivered orders may leave one review per order. Reviews must be honest and related to the transaction.",
  ]],
  ["5. Refunds", [
    "Buyers may request a refund on paid orders from their order page. Bechedaw admins review requests and process refunds via Stripe to the original payment method; the listing is then relisted.",
    "If a listing sells to another buyer during a payment race, the losing payment is refunded automatically.",
  ]],
  ["6. Prohibited conduct", [
    "No fraudulent listings, copied photos of items you do not own, off-platform payment arrangements, or attempts to manipulate prices, reviews or another seller's listings.",
  ]],
  ["7. Liability", [
    "Bechedaw provides the marketplace platform. Item condition is as described by sellers and rated by buyers; order receipts are generated from order records.",
  ]],
];

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Terms of Service</h1>
      <p className="text-muted-foreground mt-2 text-sm">Last updated: December 2026</p>
      <div className="prose-sm mt-8 space-y-8">
        {SECTIONS.map(([title, paras]) => (
          <section key={title}>
            <h2 className="font-display text-xl font-semibold">{title}</h2>
            {paras.map((p) => (
              <p key={p.slice(0, 40)} className="text-muted-foreground mt-2 leading-relaxed">{p}</p>
            ))}
          </section>
        ))}
      </div>
    </article>
  );
}
