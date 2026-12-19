"use client";

import { PaymentsTable } from "@/components/dashboard/payments-table";

export default function SellerPaymentsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Payment history</h1>
        <p className="text-muted-foreground mt-1">Payments received for your sales, newest first.</p>
      </div>
      <PaymentsTable side="seller" orderHref={(id) => `/dashboard/seller/sales/${id}`} browseHref="/dashboard/seller/listings" />
    </div>
  );
}
