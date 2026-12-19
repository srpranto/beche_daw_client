import { Badge } from "@/components/ui/badge";
import { CONDITION_LABELS } from "@/lib/constants";
import type { Condition } from "@/lib/constants";
import { cn } from "@/lib/utils";

const CONDITION_STYLES: Record<Condition, string> = {
  new: "bg-emerald-600 text-white border-transparent",
  "like-new": "bg-teal-600 text-white border-transparent",
  used: "bg-amber-500 text-ink border-transparent",
  refurbished: "bg-violet-600 text-white border-transparent",
};

export function ConditionBadge({ condition, className }: { condition: Condition; className?: string }) {
  return (
    <Badge className={cn(CONDITION_STYLES[condition], className)}>{CONDITION_LABELS[condition]}</Badge>
  );
}
