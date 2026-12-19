import { CheckCircle2, Circle } from "lucide-react";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

interface TimelineEntry {
  status: string;
  at: string;
  by: string;
}

const LABELS: Record<string, string> = {
  pending: "Order placed",
  confirmed: "Payment confirmed",
  shipped: "Shipped by seller",
  delivered: "Delivered",
  cancelled: "Cancelled",
  refunded: "Refunded",
  paid: "Payment received",
  unpaid: "Awaiting payment",
};

export function OrderTimeline({ history }: { history: TimelineEntry[] }) {
  if (history.length === 0) return <p className="text-muted-foreground text-sm">No timeline yet.</p>;
  return (
    <ol className="space-y-0">
      {history.map((entry, i) => (
        <li key={`${entry.status}-${entry.at}-${i}`} className="relative flex gap-3 pb-5 last:pb-0">
          {i < history.length - 1 ? <span className="bg-border absolute top-5 left-[9px] h-full w-px" aria-hidden /> : null}
          <span className={cn("relative z-10 mt-0.5 shrink-0", i === history.length - 1 ? "text-primary" : "text-muted-foreground")}>
            {i === history.length - 1 ? <CheckCircle2 className="size-5" aria-hidden /> : <Circle className="size-5" aria-hidden />}
          </span>
          <div>
            <p className="text-sm font-medium">{LABELS[entry.status] ?? entry.status}</p>
            <p className="text-muted-foreground text-xs">{formatDateTime(entry.at)}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
