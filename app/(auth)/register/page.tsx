"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm, useWatch, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2, ShoppingBag, Store } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/icons/brand";
import { UploadField } from "@/components/shared/upload-field";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api, friendlyError } from "@/lib/api";
import { signUp } from "@/lib/auth-client";
import { registerSchema, type RegisterInput } from "@/lib/validations";
import { AuthLayout } from "@/components/shared/auth-layout";
import { cn } from "@/lib/utils";

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialRole = searchParams.get("role") === "sell" ? "seller" : "user";
  const [done, setDone] = useState<null | "user" | "seller">(null);
  const [profileImage, setProfileImage] = useState<string[]>([]);
  const [nidImage, setNidImage] = useState<string[]>([]);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { role: initialRole },
  });
  const role = useWatch({ control, name: "role" });

  async function onSubmit(values: RegisterInput) {
    const result = await signUp.email({
      name: values.name,
      email: values.email,
      password: values.password,
      ...(profileImage[0] ? { image: profileImage[0] } : {}),
      // @ts-expect-error additionalFields are typed loosely on the client
      role: values.role,
      ...(values.role === "seller"
        ? { businessName: values.businessName ?? "", businessDescription: values.businessDescription ?? "" }
        : {}),
    });
    if (result.error) {
      const code = result.error.code ?? "";
      const message = code.includes("EXIST") || code.includes("UNIQUE")
        ? "An account with this email already exists. Try signing in instead."
        : result.error.message || "Could not create your account.";
      toast.error(message);
      return;
    }

    if (values.role === "seller") {
      try {
        await api.post("/seller-applications", {
          businessName: values.businessName ?? "",
          businessDescription: values.businessDescription ?? "",
          ...(nidImage[0] ? { nidOrDocument: nidImage[0] } : {}),
        });
      } catch (err) {
        toast.error(friendlyError(err));
        // Account exists as pending seller; they can complete the application from their dashboard.
      }
    }
    setDone(values.role);
    toast.success(values.role === "seller" ? "Seller account created — application submitted!" : "Account created — welcome to Bechedaw!");
    router.refresh();
  }

  if (done) {
    return (
      <Card className="w-full max-w-md text-center">
        <CardContent className="space-y-4 py-8">
          <CheckCircle2 className="text-success mx-auto size-14" aria-hidden />
          {done === "seller" ? (
            <>
              <h1 className="font-display text-2xl font-bold">Application submitted</h1>
              <p className="text-muted-foreground text-sm">
                Your seller account is <strong>pending admin approval</strong>. We&apos;ll notify you as soon as it&apos;s reviewed. You can track it from your dashboard.
              </p>
              <Button asChild className="w-full">
                <Link href="/dashboard/user/become-seller">Track my application</Link>
              </Button>
            </>
          ) : (
            <>
              <h1 className="font-display text-2xl font-bold">You&apos;re in!</h1>
              <p className="text-muted-foreground text-sm">Your buyer account is active. Happy bargain hunting.</p>
              <Button asChild className="w-full">
                <Link href="/listings">Explore listings</Link>
              </Button>
            </>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-xl">
      <CardHeader className="items-center text-center">
        <Link href="/" aria-label="Bechedaw home">
          <Logo />
        </Link>
        <CardTitle className="mt-2 text-2xl">Create your account</CardTitle>
        <CardDescription>Buy pre-loved finds, or become a verified seller.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-2">
            <Label>I want to…</Label>
            <Controller
              control={control}
              name="role"
              render={({ field }) => (
                <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
                  {[
                    { value: "user" as const, icon: ShoppingBag, title: "Buy", text: "Shop pre-loved finds" },
                    { value: "seller" as const, icon: Store, title: "Sell", text: "List items & earn" },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      role="radio"
                      aria-checked={field.value === option.value}
                      onClick={() => field.onChange(option.value)}
                      className={cn(
                        "rounded-2xl border-2 p-4 text-left transition-colors",
                        field.value === option.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
                      )}
                    >
                      <option.icon className="text-primary size-6" aria-hidden />
                      <span className="font-display mt-2 block font-semibold">{option.title}</span>
                      <span className="text-muted-foreground text-xs">{option.text}</span>
                    </button>
                  ))}
                </div>
              )}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="reg-name">Full name</Label>
              <Input id="reg-name" autoComplete="name" placeholder="Your name" {...register("name")} aria-invalid={Boolean(errors.name)} />
              {errors.name ? <p className="text-danger text-sm">{errors.name.message}</p> : null}
            </div>
            <div className="space-y-2">
              <Label htmlFor="reg-email">Email</Label>
              <Input id="reg-email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} aria-invalid={Boolean(errors.email)} />
              {errors.email ? <p className="text-danger text-sm">{errors.email.message}</p> : null}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="reg-password">Password</Label>
            <Input id="reg-password" type="password" autoComplete="new-password" placeholder="At least 6 characters" {...register("password")} aria-invalid={Boolean(errors.password)} />
            <p className="text-muted-foreground text-xs">Minimum 6 characters with at least one uppercase and one lowercase letter.</p>
            {errors.password ? <p className="text-danger text-sm">{errors.password.message}</p> : null}
          </div>

          <UploadField label="Profile image (optional)" value={profileImage} onChange={setProfileImage} single hint="A clear photo helps buyers and sellers trust you. You can add one later in profile settings." />

          {role === "seller" ? (
            <div className="space-y-4 rounded-2xl border border-border bg-surface p-4">
              <p className="font-display font-semibold">Seller application</p>
              <div className="space-y-2">
                <Label htmlFor="reg-business">Business name</Label>
                <Input id="reg-business" placeholder="e.g. Dhaka Gadget Store" {...register("businessName")} aria-invalid={Boolean(errors.businessName)} />
                {errors.businessName ? <p className="text-danger text-sm">{errors.businessName.message}</p> : null}
              </div>
              <div className="space-y-2">
                <Label htmlFor="reg-business-desc">Business description</Label>
                <Textarea id="reg-business-desc" placeholder="What do you sell, and where?" rows={3} {...register("businessDescription")} aria-invalid={Boolean(errors.businessDescription)} />
                {errors.businessDescription ? <p className="text-danger text-sm">{errors.businessDescription.message}</p> : null}
              </div>
              <UploadField label="NID or supporting document (optional)" value={nidImage} onChange={setNidImage} single hint="Reviewed only by Bechedaw admins. You can add it later from your dashboard." />
              <p className="text-muted-foreground text-xs">Your account starts as <strong>pending</strong>. An admin reviews your document before you can list items.</p>
            </div>
          ) : null}

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {isSubmitting ? "Creating account…" : role === "seller" ? "Create seller account" : "Create account"}
          </Button>
        </form>
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-muted-foreground text-sm">
          Already have an account?{" "}
          <Link href="/login" className="text-primary font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<p className="text-muted-foreground text-sm">Loading…</p>}>
        <RegisterForm />
      </Suspense>
    </AuthLayout>
  );
}
