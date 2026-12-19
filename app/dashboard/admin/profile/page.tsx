import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ProfileGateSkeleton } from "@/components/dashboard/gate-skeleton";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { getRequestUser } from "@/lib/session-server";

export default function AdminProfilePage() {
  return (
    <Suspense fallback={<ProfileGateSkeleton />}>
      <AdminProfile />
    </Suspense>
  );
}

async function AdminProfile() {
  const user = await getRequestUser();
  if (!user) redirect("/login?redirect=/dashboard/admin/profile");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Admin profile</h1>
        <p className="text-muted-foreground mt-1">Your administrator account details.</p>
      </div>
      <ProfileForm user={user} showBusiness={false} title="Account details" />
    </div>
  );
}
