"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { UploadField } from "@/components/shared/upload-field";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { authClient, useSession } from "@/lib/auth-client";
import { profileSchema, type ProfileFormInput } from "@/lib/validations";
import { friendlyError } from "@/lib/api";
import type { ServerUser } from "@/lib/session-server";

interface ProfileFormProps {
  user: ServerUser;
  showBusiness: boolean;
  title: string;
}

export function ProfileForm({ user, showBusiness, title }: ProfileFormProps) {
  const { refetch } = useSession();
  const [image, setImage] = useState<string[]>(user.image ? [user.image] : []);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user.name,
      phone: user.phone ?? "",
      address: user.address ?? "",
      businessName: user.businessName ?? "",
      businessDescription: user.businessDescription ?? "",
    },
  });

  async function onSubmit(values: ProfileFormInput) {
    const payload: Record<string, string> = {
      name: values.name,
      phone: values.phone ?? "",
      address: values.address ?? "",
      ...(image[0] ? { image: image[0] } : {}),
      ...(showBusiness
        ? { businessName: values.businessName ?? "", businessDescription: values.businessDescription ?? "" }
        : {}),
    };
    const result = await authClient.updateUser(payload as never);
    if (result.error) {
      toast.error(friendlyError(result.error));
      return;
    }
    toast.success("Profile updated");
    await refetch();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm">
              <span className="text-muted-foreground">Role:</span> <strong className="capitalize">{user.role}</strong>
            </p>
            {user.role === "seller" ? <StatusBadge status={user.sellerStatus ?? "pending"} /> : null}
            {user.isBanned ? <StatusBadge status="rejected" /> : null}
            <p className="text-muted-foreground text-sm">Email: {user.email} (read-only)</p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="profile-name">Full name</Label>
              <Input id="profile-name" {...register("name")} aria-invalid={Boolean(errors.name)} />
              {errors.name ? <p className="text-danger text-sm">{errors.name.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="profile-phone">Phone</Label>
              <Input id="profile-phone" placeholder="+880 1XXX-XXXXXX" {...register("phone")} />
              {errors.phone ? <p className="text-danger text-sm">{errors.phone.message}</p> : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="profile-address">Address</Label>
            <Textarea id="profile-address" rows={3} placeholder="House, road, area, city" {...register("address")} />
            {errors.address ? <p className="text-danger text-sm">{errors.address.message}</p> : null}
          </div>

          {showBusiness ? (
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-business">Business name</Label>
                <Input id="profile-business" {...register("businessName")} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-business-desc">Business description</Label>
                <Input id="profile-business-desc" {...register("businessDescription")} />
                {errors.businessDescription ? <p className="text-danger text-sm">{errors.businessDescription.message}</p> : null}
              </div>
            </div>
          ) : null}

          <UploadField label="Profile image" value={image} onChange={setImage} single />

          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {isSubmitting ? "Saving…" : "Save changes"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}

export function useProfileMount(user: ServerUser) {
  useEffect(() => {
    document.title = `${user.name} — Profile | Bechedaw`;
  }, [user.name]);
}
