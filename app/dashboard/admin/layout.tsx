import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardGateSkeleton } from "@/components/dashboard/gate-skeleton";
import { DashboardShell } from "@/components/dashboard/shell";
import { getRequestUser } from "@/lib/session-server";

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardGateSkeleton />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}

async function AdminGate({ children }: { children: React.ReactNode }) {
  const user = await getRequestUser();
  if (!user) redirect("/login?redirect=/dashboard/admin");
  if (user.role !== "admin") redirect("/unauthorized");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
