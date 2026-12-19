import type { ReactNode } from "react";
import { CreditCard, ShieldCheck, Star } from "lucide-react";
import { Logo } from "@/components/icons/brand";

const POINTS = [
  { icon: ShieldCheck, text: "Verified sellers, moderated listings" },
  { icon: CreditCard, text: "Secure Stripe payments in BDT" },
  { icon: Star, text: "Real reviews from delivered orders" },
];

/** Split-screen auth shell: brand panel on large screens, form on the right. */
export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1fr_1.15fr]">
      <aside className="bg-primary-deep relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12" aria-label="About Bechedaw">
        <span aria-hidden className="font-display pointer-events-none absolute -top-10 -right-6 text-[13rem] leading-none font-bold text-white/[0.05] select-none">
          ৳
        </span>
        <Logo className="relative [&_.font-display]:text-white" />
        <div className="relative space-y-8">
          <h2 className="font-display max-w-md text-4xl leading-[1.08] font-bold text-white">
            বেচে দাও —<br />
            the bazaar is open.
          </h2>
          <ul className="space-y-4">
            {POINTS.map((point) => (
              <li key={point.text} className="flex items-center gap-3 text-teal-50/90">
                <span className="bg-accent text-accent-foreground flex size-10 shrink-0 items-center justify-center rounded-xl shadow-md">
                  <point.icon className="size-5" aria-hidden />
                </span>
                <span className="font-medium">{point.text}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-teal-100/60">Free delivery across Bangladesh · Dhaka · Chattogram · Sylhet · Khulna · Rajshahi · Barishal</p>
      </aside>
      <div className="flex items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md lg:max-w-lg">{children}</div>
      </div>
    </main>
  );
}
