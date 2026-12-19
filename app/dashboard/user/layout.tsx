import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardGateSkeleton } from "@/components/dashboard/gate-skeleton";
import { DashboardShell } from "@/components/dashboard/shell";
import { getRequestUser } from "@/lib/session-server";

export default function UserDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardGateSkeleton />}>
      <UserGate>{children}</UserGate>
    </Suspense>
  );
}

async function UserGate({ children }: { children: React.ReactNode }) {
  const user = await getRequestUser();
  if (!user) redirect("/login?redirect=/dashboard/user");
  if (user.role === "admin") redirect("/dashboard/admin");
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
