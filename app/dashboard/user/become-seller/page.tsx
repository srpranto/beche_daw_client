"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, Clock, Loader2, XCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UploadField } from "@/components/shared/upload-field";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { api, friendlyError } from "@/lib/api";
import { useSession } from "@/lib/auth-client";
import { useMyApplication } from "@/lib/queries";
import { z } from "zod";

const applicationSchema = z.object({
  businessName: z.string().trim().min(2, "Business name is too short").max(120),
  businessDescription: z.string().trim().min(10, "Describe your business in at least 10 characters").max(2000),
});
type ApplicationInput = z.infer<typeof applicationSchema>;

export default function BecomeSellerPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: session } = useSession();
  const { data: application, isPending } = useMyApplication();
  const [nid, setNid] = useState<string[]>([]);
  const role = (session?.user as { role?: string } | undefined)?.role;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApplicationInput>({ resolver: zodResolver(applicationSchema) });

  const submit = useMutation({
    mutationFn: (values: ApplicationInput) =>
      api.post("/seller-applications", { ...values, ...(nid[0] ? { nidOrDocument: nid[0] } : {}) }),
    onSuccess: () => {
      toast.success("Seller application submitted!");
      void queryClient.invalidateQueries({ queryKey: ["seller-application-me"] });
      router.refresh();
    },
    onError: (err) => toast.error(friendlyError(err)),
  });

  function onSubmit(values: ApplicationInput) {
    submit.mutate(values);
  }

  if (isPending) {
    return <p className="text-muted-foreground py-10 text-sm">Checking your application…</p>;
  }

  if (application?.status === "approved" || role === "seller") {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardHeader className="items-center text-center">
          <CheckCircle2 className="text-success size-14" aria-hidden />
          <CardTitle className="text-2xl">You&apos;re an approved seller</CardTitle>
          <CardDescription>Your business is verified. Head to your seller dashboard to start listing.</CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <Button asChild>
            <Link href="/dashboard/seller">Open seller dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (application?.status === "pending") {
    return (
      <Card className="mx-auto max-w-2xl">
        <CardHeader className="items-center text-center">
          <Clock className="text-accent-foreground size-14" aria-hidden />
          <CardTitle className="text-2xl">Application under review</CardTitle>
          <CardDescription>
            <strong>{application.businessName}</strong> · submitted {new Date(application.createdAt).toLocaleDateString("en-BD")}. We&apos;ll notify you when an admin decides.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex justify-center">
          <StatusBadge status="pending" />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight">Become a seller</h1>
        <p className="text-muted-foreground mt-1">Tell us about your business. Admins verify every seller before listings go live.</p>
      </div>

      {application?.status === "rejected" ? (
        <p className="rounded-2xl border border-danger/30 bg-danger/5 px-4 py-3 text-sm" role="alert">
          <XCircle className="mr-1.5 inline size-4" aria-hidden />
          Your previous application was rejected{application.rejectionReason ? `: ${application.rejectionReason}` : ""}. You can reapply below.
        </p>
      ) : null}

      <Card>
        <CardContent className="pt-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
            <div className="space-y-2">
              <Label htmlFor="app-business">Business name</Label>
              <Input id="app-business" placeholder="e.g. Dhaka Gadget Store" {...register("businessName")} aria-invalid={Boolean(errors.businessName)} />
              {errors.businessName ? <p className="text-danger text-sm">{errors.businessName.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="app-desc">Business description</Label>
              <Textarea id="app-desc" rows={4} placeholder="What do you sell, where do you ship from?" {...register("businessDescription")} aria-invalid={Boolean(errors.businessDescription)} />
              {errors.businessDescription ? <p className="text-danger text-sm">{errors.businessDescription.message}</p> : null}
            </div>
            <UploadField label="NID or supporting document (optional)" value={nid} onChange={setNid} single hint="Reviewed only by Bechedaw admins." />
            <Button type="submit" disabled={submit.isPending} className="w-full sm:w-auto">
              {submit.isPending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
              {submit.isPending ? "Submitting…" : application?.status === "rejected" ? "Reapply as seller" : "Submit application"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
