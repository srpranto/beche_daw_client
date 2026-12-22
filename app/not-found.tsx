import Link from "next/link";
import { Compass } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <span className="bg-accent/15 text-accent-foreground flex size-20 items-center justify-center rounded-full">
        <Compass className="size-10" aria-hidden />
      </span>
      <h1 className="font-display text-4xl font-bold text-ink">404 — Lost in the bazaar</h1>
      <p className="text-muted-foreground">
        This page doesn&apos;t exist (or the listing was sold and removed). Let&apos;s get you back to the good stuff.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/listings">Browse listings</Link>
        </Button>
      </div>
    </main>
  );
}
