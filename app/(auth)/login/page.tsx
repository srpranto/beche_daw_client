"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/icons/brand";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";
import { GOOGLE_ENABLED } from "@/lib/constants";
import { loginSchema, type LoginInput } from "@/lib/validations";
import { AuthLayout } from "@/components/shared/auth-layout";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") ?? "/";
  const banned = searchParams.get("banned") === "1";
  const [formError, setFormError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    const result = await signIn.email({ email: values.email, password: values.password });
    if (result.error) {
      const message =
        result.error.code === "INVALID_EMAIL_OR_PASSWORD"
          ? "Incorrect email or password. Please check and try again."
          : result.error.message || "Could not sign in. Please try again.";
      setFormError(message);
      toast.error(message);
      return;
    }
    toast.success("Welcome back to Bechedaw!");
    router.push(redirect.startsWith("/") ? redirect : "/");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader className="items-center text-center">
        <Link href="/" aria-label="Bechedaw home">
          <Logo />
        </Link>
        <CardTitle className="mt-2 text-2xl">Welcome back</CardTitle>
        <CardDescription>Sign in to buy, sell and manage your orders.</CardDescription>
      </CardHeader>
      <CardContent>
        {banned ? (
          <p className="mb-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm text-danger" role="alert">
            This account has been banned. Contact support@bechedaw.com if you think this is a mistake.
          </p>
        ) : null}
        {formError ? (
          <p className="mb-4 rounded-lg border border-danger/30 bg-danger/5 px-3 py-2.5 text-sm text-danger" role="alert">
            {formError}
          </p>
        ) : null}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="login-email">Email</Label>
            <Input id="login-email" type="email" autoComplete="email" placeholder="you@example.com" {...register("email")} aria-invalid={Boolean(errors.email)} />
            {errors.email ? <p className="text-danger text-sm">{errors.email.message}</p> : null}
          </div>
          <div className="space-y-2">
            <Label htmlFor="login-password">Password</Label>
            <Input id="login-password" type="password" autoComplete="current-password" placeholder="Your password" {...register("password")} aria-invalid={Boolean(errors.password)} />
            {errors.password ? <p className="text-danger text-sm">{errors.password.message}</p> : null}
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {isSubmitting ? "Signing in…" : "Sign in"}
          </Button>
        </form>

        {GOOGLE_ENABLED ? (
          <div className="mt-4">
            <Button type="button" variant="outline" className="w-full" onClick={() => void signIn.social({ provider: "google", callbackURL: redirect })}>
              Continue with Google
            </Button>
          </div>
        ) : null}
      </CardContent>
      <CardFooter className="justify-center">
        <p className="text-muted-foreground text-sm">
          New to Bechedaw?{" "}
          <Link href="/register" className="text-primary font-medium hover:underline">
            Create an account
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <AuthLayout>
      <Suspense fallback={<p className="text-muted-foreground text-sm">Loading…</p>}>
        <LoginForm />
      </Suspense>
    </AuthLayout>
  );
}
