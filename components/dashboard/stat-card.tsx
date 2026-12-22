import type { LucideIcon } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface StatCardProps {
  label: string;
  value: string;
  hint?: string;
  icon: LucideIcon;
}

export function StatCard({ label, value, hint, icon: Icon }: StatCardProps) {
  return (
    <Card className="py-0">
      <CardContent className="flex items-start justify-between gap-3 p-5">
        <div className="min-w-0">
          <p className="text-muted-foreground text-sm font-medium">{label}</p>
          <p className="tnum font-display mt-1.5 text-[2rem] leading-none font-bold tracking-tight">{value}</p>
          {hint ? <p className="text-muted-foreground mt-1.5 text-xs">{hint}</p> : null}
        </div>
        <span className="from-primary/15 to-primary/5 text-primary flex size-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ring-1 ring-primary/15">
          <Icon className="size-6" aria-hidden />
        </span>
      </CardContent>
    </Card>
  );
}
