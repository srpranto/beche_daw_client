import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardGateSkeleton } from "@/components/dashboard/gate-skeleton";
import { getRequestUser } from "@/lib/session-server";

export default function DashboardRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardGateSkeleton />}>
      <DashboardGate>{children}</DashboardGate>
    </Suspense>
  );
}

async function DashboardGate({ children }: { children: React.ReactNode }) {
  const user = await getRequestUser();
  if (!user) redirect("/login?redirect=/dashboard/user");
  if (user.isBanned) redirect("/login?banned=1");
  return <>{children}</>;
}
