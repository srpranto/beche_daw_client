"use client";

import { useState } from "react";
import { Banknote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/dashboard/stat-card";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PaginationBar } from "@/components/shared/pagination-bar";
import { TableSkeleton } from "@/components/shared/skeletons";
import { useAdminTransactions } from "@/lib/queries";
import { friendlyError } from "@/lib/api";
import { formatBDT, formatDate } from "@/lib/format";

type TxRow = {
  id: string;
  transactionId: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  gatewayResponse: unknown;
  createdAt: string;
  buyer: { name: string; email: string } | null;
  seller: { name: string; email: string } | null;
  orderStatus: string | null;
};

export default function AdminTransactionsPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState<TxRow | null>(null);
  const { data, isPending, isError, error, refetch } = useAdminTransactions(page, {
    status: status === "all" ? undefined : status,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Transactions</h1>
        <p className="text-muted-foreground mt-1">Every Stripe payment record with buyer, seller and gateway response (admin-only).</p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="tx-status">Status</Label>
          <Select value={status} onValueChange={(v) => { setStatus(v); setPage(1); }}>
            <SelectTrigger id="tx-status" className="w-44"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              {["pending", "paid", "failed", "refunded"].map((s) => (
                <SelectItem key={s} value={s}>{s[0]!.toUpperCase() + s.slice(1)}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isPending ? (
        <TableSkeleton rows={6} />
      ) : isError ? (
        <ErrorState message={friendlyError(error)} onRetry={() => void refetch()} />
      ) : data ? (
        <>
          <div className="max-w-sm">
            <StatCard label="Platform revenue (paid)" value={formatBDT(data.revenue)} icon={Banknote} hint="Sum of paid payments" />
          </div>
          {data.items.length === 0 ? (
            <EmptyState title="No transactions" description="Payments will appear here once buyers check out." />
          ) : (
            <>
              <div className="bg-card overflow-x-auto rounded-2xl shadow-card">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Transaction</TableHead>
                      <TableHead>Buyer → Seller</TableHead>
                      <TableHead>Amount</TableHead>
                      <TableHead>Method</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead className="text-right">Gateway</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.items.map((tx) => {
                      const row = tx as unknown as TxRow;
                      return (
                        <TableRow key={row.id}>
                          <TableCell>
                            <p className="font-mono text-xs font-medium">{row.transactionId}</p>
                            <p className="text-muted-foreground font-mono text-[11px]">Order #{row.orderId.slice(-8)}</p>
                          </TableCell>
                          <TableCell>
                            <p className="text-sm">{row.buyer?.name ?? "—"}</p>
                            <p className="text-muted-foreground text-xs">→ {row.seller?.name ?? "—"}</p>
                          </TableCell>
                          <TableCell className="tnum font-semibold">{formatBDT(row.amount)}</TableCell>
                          <TableCell><Badge variant="secondary" className="capitalize">{row.method}</Badge></TableCell>
                          <TableCell><StatusBadge status={row.status} /></TableCell>
                          <TableCell>{formatDate(row.createdAt)}</TableCell>
                          <TableCell className="text-right">
                            <Button size="sm" variant="ghost" onClick={() => setSelected(row)}>Response</Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
              <PaginationBar page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
            </>
          )}
        </>
      ) : null}

      <Dialog open={Boolean(selected)} onOpenChange={(open) => !open && setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Gateway response</DialogTitle>
            <DialogDescription>Stored Stripe session summary for {selected?.transactionId}</DialogDescription>
          </DialogHeader>
          <pre className="bg-surface max-h-72 overflow-auto rounded-xl p-4 text-xs">{JSON.stringify(selected?.gatewayResponse ?? null, null, 2)}</pre>
          {selected ? (
            <div className="flex flex-wrap gap-2 text-sm">
              <span className="bg-surface rounded-lg px-3 py-1.5">Order status: <strong>{selected.orderStatus ?? "—"}</strong></span>
              <span className="bg-surface rounded-lg px-3 py-1.5">Amount: <strong>{formatBDT(selected.amount)}</strong></span>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
