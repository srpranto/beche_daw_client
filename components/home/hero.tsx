"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ShieldCheck, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatBDT } from "@/lib/format";
import type { Listing } from "@/types/api";

export function Hero({ featured, sellHref }: { featured: Listing[]; sellHref: string }) {
  const reduce = useReducedMotion();
  const collage = featured.slice(0, 3);
  const sellerNames = [...new Set(featured.map((l) => l.seller?.name).filter(Boolean))].slice(0, 4) as string[];

  return (
    <section className="paper hero-glow overflow-hidden border-b border-border">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-7"
        >
          <h1 className="font-display text-5xl leading-[1.02] font-bold tracking-tight text-ink sm:text-6xl lg:text-[4.4rem]">
            Give good things a{" "}
            <span className="text-primary relative inline-block whitespace-nowrap">
              second life.
              <svg viewBox="0 0 220 12" className="absolute -bottom-2 left-0 w-full" aria-hidden="true" preserveAspectRatio="none">
                <path d="M3 9C60 3 160 2 217 7" fill="none" stroke="#F59E0B" strokeWidth="5" strokeLinecap="round" />
              </svg>
            </span>
          </h1>
          <p className="text-muted-foreground max-w-xl text-lg leading-relaxed sm:text-xl">
            বেচে দাও means sell it. List what you no longer need, or buy second-hand goods from verified sellers near you.
            Our team checks every listing before it appears.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="cta" size="lg" className="px-7">
              <Link href={sellHref}>
                Start selling <ArrowRight className="size-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="bg-card px-7">
              <Link href="/listings">Explore listings</Link>
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
            <span className="flex -space-x-2" aria-hidden>
              {(sellerNames.length > 0 ? sellerNames : ["A", "T", "N", "S"]).map((name, i) => (
                <span
                  key={`${name}-${i}`}
                  className="flex size-9 items-center justify-center rounded-full border-2 border-white text-xs font-bold text-white shadow-sm"
                  style={{ background: ["#0F766E", "#F59E0B", "#0284C7", "#7C3AED"][i % 4] }}
                >
                  {name[0]}
                </span>
              ))}
            </span>
            <span className="text-sm">
              <span className="flex items-center gap-0.5" aria-label="Rated 5 out of 5 by buyers">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="fill-accent text-accent size-3.5" aria-hidden />
                ))}
              </span>
              <span className="text-muted-foreground">from verified sellers in Dhaka, Chattogram, Sylhet &amp; beyond</span>
            </span>
          </div>
          <p className="text-muted-foreground flex items-center gap-2 text-sm">
            <ShieldCheck className="text-primary size-4" aria-hidden /> Verified sellers · Secure Stripe payments · Free delivery in Bangladesh
          </p>
        </motion.div>

        {/* Mobile: one clean featured card */}
        <div className="md:hidden">
          {collage[0] ? (
            <Link href={`/listings/${collage[0].id}`} className="bg-card block overflow-hidden rounded-2xl shadow-pop">
              <div className="relative aspect-[4/3]">
                {collage[0].images[0] ? <Image src={collage[0].images[0]} alt={collage[0].title} fill sizes="100vw" className="object-cover" priority /> : null}
              </div>
              <div className="flex items-center justify-between p-4">
                <span className="line-clamp-1 font-semibold">{collage[0].title}</span>
                <span className="tnum text-primary font-display font-bold">{formatBDT(collage[0].price)}</span>
              </div>
            </Link>
          ) : (
            <div className="bg-card flex h-56 items-center justify-center rounded-2xl p-8 text-center shadow-card">
              <p className="text-muted-foreground max-w-xs text-sm">Fresh listings from verified sellers appear here. Be the first to sell yours.</p>
            </div>
          )}
        </div>

        {/* Desktop collage */}
        <div className="relative hidden min-h-[26rem] md:block" aria-hidden={collage.length === 0}>
          {collage.length === 0 ? (
            <div className="bg-card flex h-72 items-center justify-center rounded-2xl p-8 text-center shadow-card">
              <p className="text-muted-foreground max-w-xs text-sm">Fresh listings from verified sellers appear here. Be the first to sell yours.</p>
            </div>
          ) : (
            collage.map((listing, i) => (
              <motion.article
                key={listing.id}
                initial={{ opacity: 0, y: 32, rotate: i === 1 ? 2 : i === 0 ? -3 : 3 }}
                animate={{ opacity: 1, y: 0, rotate: i === 1 ? 2 : i === 0 ? -3 : 3 }}
                transition={{ delay: reduce ? 0 : 0.15 * i, duration: reduce ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute w-52 overflow-hidden rounded-2xl bg-white shadow-pop lg:w-60 ${
                  i === 0 ? "top-0 left-0 z-10" : i === 1 ? "top-24 right-0 z-20 lg:top-20" : "bottom-0 left-10 z-30 lg:left-20"
                } ${i === 1 ? "floaty" : i === 2 ? "floaty-slow" : ""}`}
              >
                <div className="relative aspect-[4/3]">
                  {listing.images[0] ? (
                    <Image src={listing.images[0]} alt="" fill sizes="240px" className="object-cover" />
                  ) : null}
                  <span className="tnum bg-ink/80 absolute right-2 bottom-2 rounded-full px-2.5 py-1 font-display text-sm font-bold text-white backdrop-blur">
                    {formatBDT(listing.price)}
                  </span>
                </div>
                <p className="line-clamp-1 px-3.5 py-3 text-sm font-semibold">{listing.title}</p>
              </motion.article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
