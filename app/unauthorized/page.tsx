import Link from "next/link";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function UnauthorizedPage() {
  return (
    <main className="mx-auto flex min-h-[70dvh] max-w-2xl flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <span className="bg-accent/15 text-accent-foreground flex size-20 items-center justify-center rounded-full">
        <ShieldAlert className="size-10" aria-hidden />
      </span>
      <h1 className="font-display text-4xl font-bold text-ink">Not authorized</h1>
      <p className="text-muted-foreground max-w-md">
        This area is for a different role. If you think you should have access, sign in with the right account or contact support.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/dashboard/user">Go to my dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
