"use client";

import Link from "next/link";
import { CreditCard } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { TableSkeleton } from "@/components/shared/skeletons";
import { friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";
import { useMyPayments } from "@/lib/queries";

interface PaymentsTableProps {
  side: "buyer" | "seller";
  orderHref: (orderId: string) => string;
  browseHref: string;
}

export function PaymentsTable({ side, orderHref, browseHref }: PaymentsTableProps) {
  const { data, isPending, isError, error, refetch } = useMyPayments(side);

  if (isPending) return <TableSkeleton rows={5} />;
  if (isError) return <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />;
  if (!data || data.length === 0) {
    return (
      <EmptyState
        icon={CreditCard}
        title="No payments yet"
        description={side === "buyer" ? "Payments for your orders will appear here once you check out." : "Payments from buyers will appear here once someone buys your listings."}
        action={
          <Button asChild>
            <Link href={browseHref}>{side === "buyer" ? "Browse listings" : "View my listings"}</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Transaction</TableHead>
            <TableHead>Order</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {data.map((payment) => (
            <TableRow key={payment.id}>
              <TableCell className="tnum font-mono text-xs font-medium">{payment.transactionId}</TableCell>
              <TableCell>
                <Link href={orderHref(payment.orderId)} className="text-primary font-mono text-xs font-medium hover:underline">
                  #{payment.orderId.slice(-8)}
                </Link>
              </TableCell>
              <TableCell className="tnum font-semibold">{formatBDT(payment.amount)}</TableCell>
              <TableCell>
                <Badge variant="secondary" className="capitalize">
                  {payment.method}
                </Badge>
              </TableCell>
              <TableCell>
                <StatusBadge status={payment.status} />
              </TableCell>
              <TableCell>{formatDate(payment.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
