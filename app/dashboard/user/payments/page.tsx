"use client";

import { PaymentsTable } from "@/components/dashboard/payments-table";

export default function UserPaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Payment history</h1>
        <p className="text-muted-foreground mt-1">Every Stripe payment for your orders, newest first.</p>
      </div>
      <PaymentsTable side="buyer" orderHref={(id) => `/dashboard/user/orders/${id}`} browseHref="/listings" />
    </div>
  );
}
