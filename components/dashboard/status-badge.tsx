import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/** Single shared color map for order/payment/listing/application statuses. */
const STATUS_STYLES: Record<string, { label: string; className: string }> = {
  // orders
  pending: { label: "Pending", className: "bg-amber-100 text-amber-900 border-amber-200" },
  confirmed: { label: "Confirmed", className: "bg-sky-100 text-sky-900 border-sky-200" },
  shipped: { label: "Shipped", className: "bg-violet-100 text-violet-900 border-violet-200" },
  delivered: { label: "Delivered", className: "bg-emerald-100 text-emerald-900 border-emerald-200" },
  cancelled: { label: "Cancelled", className: "bg-stone-200 text-stone-700 border-stone-300" },
  refunded: { label: "Refunded", className: "bg-rose-100 text-rose-900 border-rose-200" },
  // payments
  unpaid: { label: "Unpaid", className: "bg-amber-100 text-amber-900 border-amber-200" },
  paid: { label: "Paid", className: "bg-emerald-100 text-emerald-900 border-emerald-200" },
  failed: { label: "Failed", className: "bg-rose-100 text-rose-900 border-rose-200" },
  // listings / applications
  approved: { label: "Approved", className: "bg-emerald-100 text-emerald-900 border-emerald-200" },
  rejected: { label: "Rejected", className: "bg-rose-100 text-rose-900 border-rose-200" },
  sold: { label: "Sold", className: "bg-stone-200 text-stone-700 border-stone-300" },
  active: { label: "Active", className: "bg-teal-100 text-teal-900 border-teal-200" },
};

export function StatusBadge({ status, className }: { status: string; className?: string }) {
  const style = STATUS_STYLES[status] ?? { label: status, className: "bg-surface text-ink border-border" };
  return (
    <Badge variant="outline" className={cn("font-medium", style.className, className)}>
      {style.label}
    </Badge>
  );
}
