import Link from "next/link";
import { CheckCircle2, Clock, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ServerUser } from "@/lib/session-server";

export function SellerStatusPage({ user }: { user: ServerUser }) {
  const status = user.sellerStatus;
  const rejected = status === "rejected";

  return (
    <div className="mx-auto max-w-2xl py-10">
      <Card>
        <CardHeader className="items-center text-center">
          {rejected ? (
            <span className="bg-danger/10 text-danger flex size-16 items-center justify-center rounded-full">
              <XCircle className="size-8" aria-hidden />
            </span>
          ) : (
            <span className="bg-accent/15 text-accent-foreground flex size-16 items-center justify-center rounded-full">
              <Clock className="size-8" aria-hidden />
            </span>
          )}
          <CardTitle className="text-2xl">{rejected ? "Application rejected" : "Seller application pending"}</CardTitle>
          <CardDescription>
            {rejected
              ? "Your seller application was not approved this time. You can fix the details below and reapply."
              : "Thanks for applying! A Bechedaw admin is reviewing your business details and NID document. You'll get an in-app notification when there's a decision."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {rejected && user.rejectedReason ? (
            <p className="rounded-lg border border-danger/30 bg-danger/5 px-4 py-3 text-sm">
              <strong>Reason:</strong> {user.rejectedReason}
            </p>
          ) : null}
          <ol className="space-y-3 text-sm">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="text-primary size-5" aria-hidden /> Account created{user.role === "seller" ? " as seller" : ""}
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="text-primary size-5" aria-hidden /> Application submitted
            </li>
            <li className="text-muted-foreground flex items-center gap-2">
              <Clock className="size-5" aria-hidden /> Admin review {rejected ? "— completed (rejected)" : "— in progress"}
            </li>
            <li className="text-muted-foreground flex items-center gap-2">
              <Clock className="size-5" aria-hidden /> Seller dashboard unlocks after approval
            </li>
          </ol>
          <p className="text-muted-foreground text-sm">
            While you wait, you can still browse listings, buy items and manage your wishlist from your buyer dashboard.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/dashboard/user">Go to buyer dashboard</Link>
            </Button>
            {rejected ? (
              <Button asChild variant="outline">
                <Link href="/dashboard/user/become-seller">Reapply as seller</Link>
              </Button>
            ) : null}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
