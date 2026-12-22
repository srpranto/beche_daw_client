"use client";

import { useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { FacebookIcon, InstagramIcon, Logo, XIcon, YoutubeIcon } from "@/components/icons/brand";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function Footer() {
  // Read the year client-side only: accessing Date during prerender trips Next's
  // blocking-prerender check, and the server snapshot intentionally stays null.
  const year = useSyncExternalStore(emptySubscribe, () => new Date().getFullYear(), () => null);
  const [email, setEmail] = useState("");

  function subscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast.error("Enter a valid email to subscribe.");
      return;
    }
    toast.success("Subscribed! We'll send marketplace highlights to your inbox.");
    setEmail("");
  }

  return (
    <footer className="bg-primary-deep relative overflow-hidden text-teal-50/80">
      <span
        aria-hidden
        className="font-display pointer-events-none absolute -bottom-6 left-1/2 w-full -translate-x-1/2 text-center text-[19vw] leading-none font-bold tracking-tight whitespace-nowrap text-white/[0.045] select-none"
      >
        Bechedaw
      </span>
      <div className="relative mx-auto max-w-7xl px-4 pt-16 pb-10 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Logo className="[&_.font-display]:text-white" />
            <p className="text-sm leading-relaxed text-teal-100/70">বেচে দাও — give good things a second life. Bangladesh&apos;s trusted community marketplace for pre-owned goods.</p>
            <div className="flex gap-2">
              {[
                { label: "Bechedaw on X", Icon: XIcon, href: "https://x.com" },
                { label: "Bechedaw on Facebook", Icon: FacebookIcon, href: "https://www.facebook.com" },
                { label: "Bechedaw on Instagram", Icon: InstagramIcon, href: "https://www.instagram.com" },
                { label: "Bechedaw on YouTube", Icon: YoutubeIcon, href: "https://www.youtube.com" },
              ].map(({ label, Icon, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="hover:bg-primary flex size-10 items-center justify-center rounded-lg bg-white/10 text-white transition-colors"
                >
                  <Icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          <nav aria-label="Quick links" className="space-y-3">
            <h3 className="font-display text-white font-semibold">Quick links</h3>
            {[
              { href: "/listings", label: "Browse listings" },
              { href: "/categories", label: "Categories" },
              { href: "/become-seller", label: "Become a seller" },
              { href: "/about", label: "About us" },
              { href: "/contact", label: "Contact" },
            ].map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-accent block text-sm transition-colors text-teal-100/70">
                {l.label}
              </Link>
            ))}
          </nav>

          <div className="space-y-3">
            <h3 className="font-display text-white font-semibold">Contact</h3>
            <p className="flex items-start gap-2 text-sm text-teal-100/70">
              <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden /> House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh
            </p>
            <p className="flex items-center gap-2 text-sm text-teal-100/70">
              <Mail className="size-4 shrink-0" aria-hidden /> hello@bechedaw.com
            </p>
            <p className="flex items-center gap-2 text-sm text-teal-100/70">
              <Phone className="size-4 shrink-0" aria-hidden /> +880 1700-000000
            </p>
            <nav aria-label="Legal" className="flex gap-4 pt-2 text-sm">
              <Link href="/terms" className="hover:text-accent text-teal-100/70">Terms</Link>
              <Link href="/privacy" className="hover:text-accent text-teal-100/70">Privacy</Link>
            </nav>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-white font-semibold">Market highlights</h3>
            <p className="text-sm text-teal-100/70">Fresh listings and price drops, once a week. No spam.</p>
            <form onSubmit={subscribe} className="flex gap-2">
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                aria-label="Email for newsletter"
                className="border-white/20 bg-white/10 text-white placeholder:text-teal-100/70"
              />
              <Button type="submit" variant="cta" size="icon" aria-label="Subscribe">
                <Send className="size-4" />
              </Button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/15 pt-6 text-sm text-teal-100/50 sm:flex-row">
          <p>© {year} Bechedaw.com — বেচে দাও. All rights reserved.</p>
          <p>Verified sellers · Moderated listings · Secure Stripe payments</p>
        </div>
      </div>
    </footer>
  );
}
