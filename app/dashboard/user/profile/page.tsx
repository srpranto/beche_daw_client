import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ProfileGateSkeleton } from "@/components/dashboard/gate-skeleton";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { getRequestUser } from "@/lib/session-server";

export default function UserProfilePage() {
  return (
    <Suspense fallback={<ProfileGateSkeleton />}>
      <UserProfile />
    </Suspense>
  );
}

async function UserProfile() {
  const user = await getRequestUser();
  if (!user) redirect("/login?redirect=/dashboard/user/profile");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Profile settings</h1>
        <p className="text-muted-foreground mt-1">Your name, photo, phone and shipping address.</p>
      </div>
      <ProfileForm user={user} showBusiness={false} title="Personal details" />
    </div>
  );
}
