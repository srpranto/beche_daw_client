"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { api, friendlyError } from "@/lib/api";

function CancelContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("order_id") ?? "";
  const [busy, setBusy] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  async function retry() {
    if (!orderId) return;
    setBusy(true);
    try {
      const result = await api.post<{ url: string }>("/payments/checkout-session", { orderId });
      window.location.assign(result.url);
    } catch (err) {
      toast.error(friendlyError(err));
      setBusy(false);
    }
  }

  async function cancelOrder() {
    if (!orderId) return;
    setCancelling(true);
    try {
      await api.patch(`/orders/${orderId}/cancel`);
      toast.success("Order cancelled");
      router.push("/dashboard/user/orders");
    } catch (err) {
      toast.error(friendlyError(err));
      setCancelling(false);
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardContent className="space-y-4 py-10 text-center">
        <XCircle className="text-accent-foreground mx-auto size-14" aria-hidden />
        <h1 className="font-display text-2xl font-bold">Payment cancelled</h1>
        <p className="text-muted-foreground text-sm">
          No charge was made. Your order is still pending and unpaid — retry payment whenever you&apos;re ready, or cancel it.
        </p>
        <div className="flex flex-col gap-2">
          <Button onClick={() => void retry()} disabled={busy || !orderId}>
            {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {busy ? "Creating new session…" : "Retry payment"}
          </Button>
          <Button variant="outline" onClick={() => void cancelOrder()} disabled={cancelling || !orderId}>
            {cancelling ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null} Cancel order
          </Button>
          <Button asChild variant="ghost">
            <Link href="/">Back to marketplace</Link>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PaymentCancelPage() {
  return (
    <main className="flex min-h-[70dvh] items-center justify-center px-4 py-10">
      <Suspense fallback={<p className="text-muted-foreground text-sm">Loading…</p>}>
        <CancelContent />
      </Suspense>
    </main>
  );
}
