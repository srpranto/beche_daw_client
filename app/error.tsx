"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <span className="flex size-20 items-center justify-center rounded-full bg-danger/10 text-danger">
        <AlertTriangle className="size-10" aria-hidden />
      </span>
      <h1 className="font-display text-4xl font-bold text-ink">This page could not be loaded</h1>
      <p className="text-muted-foreground">An unexpected error occurred. Your data is safe. Try again, or go back home.</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={reset}>Try again</Button>
        <Button asChild variant="outline">
          <Link href="/">Back to Home</Link>
        </Button>
      </div>
    </main>
  );
}
