import { Suspense } from "react";
import { redirect } from "next/navigation";
import { DashboardGateSkeleton } from "@/components/dashboard/gate-skeleton";
import { DashboardShell } from "@/components/dashboard/shell";
import { SellerStatusPage } from "@/components/dashboard/seller-status-page";
import { getRequestUser } from "@/lib/session-server";

export default function SellerDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<DashboardGateSkeleton />}>
      <SellerGate>{children}</SellerGate>
    </Suspense>
  );
}

async function SellerGate({ children }: { children: React.ReactNode }) {
  const user = await getRequestUser();
  if (!user) redirect("/login?redirect=/dashboard/seller");
  if (user.role === "admin") redirect("/dashboard/admin");
  if (user.role !== "seller") redirect("/unauthorized");
  if (user.sellerStatus !== "approved") {
    return (
      <div className="bg-surface min-h-dvh px-4">
        <SellerStatusPage user={user} />
      </div>
    );
  }
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
