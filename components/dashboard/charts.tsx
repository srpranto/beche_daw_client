"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatBDT, monthLabel } from "@/lib/format";
import type { MonthCount, MonthRevenue } from "@/types/api";

const TEAL = "#0F766E";
const AMBER = "#F59E0B";
const VIOLET = "#7C3AED";
const SKY = "#0284C7";
const EMERALD = "#059669";
const ROSE = "#E11D48";

const STATUS_COLORS: Record<string, string> = {
  approved: EMERALD,
  active: TEAL,
  pending: AMBER,
  rejected: ROSE,
  sold: "#78716C",
};

function ChartCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="py-0">
      <CardHeader className="pt-5">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="pb-5">
        <div className="h-64 w-full">{children}</div>
      </CardContent>
    </Card>
  );
}

export function RevenueAreaChart({ data, title = "Revenue per month" }: { data: MonthRevenue[]; title?: string }) {
  const rows = data.map((d) => ({ month: monthLabel(d.month), revenue: d.revenue }));
  return (
    <ChartCard title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} width={52} />
          <Tooltip formatter={(value) => [formatBDT(Number(value ?? 0)), "Revenue"]} />
          <Area type="monotone" dataKey="revenue" stroke={TEAL} fill={TEAL} fillOpacity={0.18} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function SpendingBarChart({ data, title = "Spending per month" }: { data: MonthRevenue[]; title?: string }) {
  const rows = data.map((d) => ({ month: monthLabel(d.month), revenue: d.revenue }));
  return (
    <ChartCard title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} tickFormatter={(v: number) => `৳${(v / 1000).toFixed(0)}k`} width={52} />
          <Tooltip formatter={(value) => [formatBDT(Number(value ?? 0)), "Spent"]} />
          <Bar dataKey="revenue" fill={AMBER} radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function TrendChart({ orders, listings }: { orders: MonthCount[]; listings: MonthCount[] }) {
  const byMonth = new Map<string, { month: string; orders: number; listings: number }>();
  orders.forEach((o) => byMonth.set(o.month, { month: monthLabel(o.month), orders: o.count, listings: 0 }));
  listings.forEach((l) => {
    const existing = byMonth.get(l.month);
    if (existing) existing.listings = l.count;
    else byMonth.set(l.month, { month: monthLabel(l.month), orders: 0, listings: l.count });
  });
  const rows = [...byMonth.values()];
  return (
    <ChartCard title="Orders & listings — last 6 months">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={rows} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
          <XAxis dataKey="month" tick={{ fontSize: 12 }} />
          <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
          <Tooltip />
          <Area type="monotone" dataKey="orders" name="Orders" stroke={TEAL} fill={TEAL} fillOpacity={0.18} strokeWidth={2} />
          <Area type="monotone" dataKey="listings" name="Listings" stroke={AMBER} fill={AMBER} fillOpacity={0.18} strokeWidth={2} />
        </AreaChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function StatusDonut({ data, title }: { data: Record<string, number>; title: string }) {
  const rows = Object.entries(data)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));
  if (rows.length === 0) {
    return (
      <ChartCard title={title}>
        <p className="text-muted-foreground flex h-full items-center justify-center text-sm">No data yet.</p>
      </ChartCard>
    );
  }
  return (
    <ChartCard title={title}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={rows} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={2} label={({ name, value }) => `${name}: ${value}`}>
            {rows.map((row) => (
              <Cell key={row.name} fill={STATUS_COLORS[row.name] ?? SKY} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

export function ApprovalTrendChart({ data }: { data: { month: string; status: string; count: number }[] }) {
  const byMonth = new Map<string, { month: string; approved: number; rejected: number }>();
  for (const row of data) {
    const existing = byMonth.get(row.month) ?? { month: monthLabel(row.month), approved: 0, rejected: 0 };
    if (row.status === "approved") existing.approved = row.count;
    if (row.status === "rejected") existing.rejected = row.count;
    byMonth.set(row.month, existing);
  }
  const rows = [...byMonth.values()];
  return (
    <ChartCard title="Seller application decisions">
      {rows.length === 0 ? (
        <p className="text-muted-foreground flex h-full items-center justify-center text-sm">No reviewed applications yet.</p>
      ) : (
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
            <XAxis dataKey="month" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Bar dataKey="approved" name="Approved" fill={EMERALD} radius={[6, 6, 0, 0]} />
            <Bar dataKey="rejected" name="Rejected" fill={ROSE} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      )}
    </ChartCard>
  );
}

export function PopularCategoriesChart({ data }: { data: { name: string | null; count: number }[] }) {
  const rows = data.map((d) => ({ name: d.name ?? "Unknown", count: d.count }));
  return (
    <ChartCard title="Popular categories">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 12 }} allowDecimals={false} />
          <YAxis type="category" dataKey="name" tick={{ fontSize: 12 }} width={110} />
          <Tooltip />
          <Bar dataKey="count" name="Listings" fill={VIOLET} radius={[0, 6, 6, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}
