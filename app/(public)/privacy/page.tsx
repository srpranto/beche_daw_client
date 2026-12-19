import type { Metadata } from "next";

export const metadata: Metadata = { title: "Privacy Policy", description: "How Bechedaw.com handles your personal data." };

const SECTIONS: [string, string[]][] = [
  ["Data we collect", [
    "Account data: name, email, profile image, phone and address, plus business details and NID documents for seller applicants.",
    "Marketplace data: listings, orders, shipping addresses, payment records (processed by Stripe — card data never touches our servers), reviews, wishlist and in-app notifications.",
  ]],
  ["How we use it", [
    "To operate accounts and seller verification, place and fulfil orders, process payments and refunds, show seller trust information, and send transactional notifications and emails.",
    "Seller applications (including NID documents) are visible only to Bechedaw admins for verification.",
  ]],
  ["AI assistant", [
    "Chat messages are sent to Google Gemini with tool calls against real listings. The assistant receives only your conversation — listings returned to you come only from our database.",
  ]],
  ["Sharing", [
    "We share order contact details with the buyer/seller counterparty needed to complete delivery. Payment card data is handled solely by Stripe. We do not sell personal data.",
  ]],
  ["Your control", [
    "You can update your profile at any time from your dashboard. Contact hello@bechedaw.com to request access, correction or deletion of your data.",
  ]],
];

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-3xl font-bold sm:text-4xl">Privacy Policy</h1>
      <p className="text-muted-foreground mt-2 text-sm">Last updated: December 2026</p>
      <div className="mt-8 space-y-8">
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
