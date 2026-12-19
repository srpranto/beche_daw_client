"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, friendlyError } from "@/lib/api";

type State = "verifying" | "done" | "failed";

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("order_id") ?? "";
  const sessionId = searchParams.get("session_id") ?? "";
  const missingRefs = !orderId || !sessionId;
  const [state, setState] = useState<State>(() => (missingRefs ? "failed" : "verifying"));
  const [errorMessage, setErrorMessage] = useState<string | null>(() =>
    missingRefs ? "Missing payment references. If you paid, your order will be confirmed by webhook shortly. Check My orders." : null,
  );
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (missingRefs) return;
    let cancelled = false;
    void (async () => {
      try {
        await api.post("/payments/verify", { orderId, sessionId });
        if (!cancelled) setState("done");
      } catch (err) {
        if (!cancelled) {
          setState("failed");
          setErrorMessage(friendlyError(err));
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [orderId, sessionId, missingRefs, attempt]);

  return (
    <Card className="w-full max-w-md">
      <CardContent className="space-y-4 py-10 text-center">
        {state === "verifying" ? (
          <>
            <Loader2 className="text-primary mx-auto size-14 animate-spin" aria-hidden />
            <h1 className="font-display text-2xl font-bold">Verifying your payment…</h1>
            <p className="text-muted-foreground text-sm">
              We&apos;re confirming with Stripe on the server. Verification is idempotent — this is safe to retry.
            </p>
          </>
        ) : state === "done" ? (
          <>
            <CheckCircle2 className="text-success mx-auto size-14" aria-hidden />
            <h1 className="font-display text-2xl font-bold">Payment successful!</h1>
            <p className="text-muted-foreground text-sm">
              Your order is confirmed. The seller has been notified and will ship soon. You can track it from My orders.
            </p>
            <div className="flex flex-col gap-2">
              <Button asChild>
                <Link href="/dashboard/user/orders">View my orders</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/listings">Continue browsing</Link>
              </Button>
            </div>
          </>
        ) : (
          <>
            <XCircle className="text-danger mx-auto size-14" aria-hidden />
            <h1 className="font-display text-2xl font-bold">We couldn&apos;t verify that payment</h1>
            <p className="text-muted-foreground text-sm" role="alert">{errorMessage}</p>
            <div className="flex flex-col gap-2">
              <Button onClick={() => setAttempt((a) => a + 1)}>Try verifying again</Button>
              <Button asChild variant="outline">
                <Link href="/dashboard/user/orders">Check my orders</Link>
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function PaymentSuccessPage() {
  return (
    <main className="flex min-h-[70dvh] items-center justify-center px-4 py-10">
      <Suspense fallback={<p className="text-muted-foreground text-sm">Loading…</p>}>
        <SuccessContent />
      </Suspense>
    </main>
  );
}
