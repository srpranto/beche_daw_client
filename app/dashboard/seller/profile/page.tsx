import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ProfileGateSkeleton } from "@/components/dashboard/gate-skeleton";
import { ProfileForm } from "@/components/dashboard/profile-form";
import { getRequestUser } from "@/lib/session-server";

export default function SellerProfilePage() {
  return (
    <Suspense fallback={<ProfileGateSkeleton />}>
      <SellerProfile />
    </Suspense>
  );
}

async function SellerProfile() {
  const user = await getRequestUser();
  if (!user) redirect("/login?redirect=/dashboard/seller/profile");
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Seller profile</h1>
        <p className="text-muted-foreground mt-1">Personal details and your public business information.</p>
      </div>
      <ProfileForm user={user} showBusiness title="Seller details" />
    </div>
  );
}
