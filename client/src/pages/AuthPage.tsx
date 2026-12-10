import React, { useEffect, useState } from "react";
import { Link, Redirect, useLocation } from "wouter";
import { ArrowLeft, Leaf, Loader2, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, useLocalAuth } from "@/hooks/use-auth";

type AuthPageProps = {
  mode: "login" | "register";
};

export function AuthPage({ mode }: AuthPageProps) {
  const { user, isLoading } = useAuth();
  const { login, register } = useLocalAuth();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");
  const activeMutation = mode === "login" ? login : register;

  useEffect(() => {
    if (!import.meta.env.DEV) {
      window.location.replace("/api/login");
    }
  }, []);

  if (!import.meta.env.DEV) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background px-5 text-center">
        <p className="text-sm text-muted-foreground">Redirecting to sign in…</p>
      </main>
    );
  }

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Checking your session" />
      </div>
    );
  }

  if (user) {
    return <Redirect to="/" />;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");
    if (mode === "register" && password !== confirmPassword) {
      setFormError("The passwords don’t match.");
      return;
    }

    try {
      if (mode === "login") {
        await login.mutateAsync({ email: email.trim(), password });
      } else {
        await register.mutateAsync({
          email: email.trim(),
          password,
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        });
      }
      setLocation("/");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-10 sm:px-6">
      <div className="w-full max-w-md">
        <Link href="/landing" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground">
          <ArrowLeft className="h-4 w-4" />
          Back to SafeTaste
        </Link>
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <p className="mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Local account
          </p>
          <h1 className="mt-2 text-3xl font-semibold">
            {mode === "login" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {mode === "login"
              ? "Sign in to see your private food profile and scan history."
              : "Your profile, scan history, and recipe ideas stay separate from other local accounts."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "register" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-sm font-medium">
                  First name
                  <input
                    autoComplete="given-name"
                    required
                    maxLength={60}
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
                <label className="space-y-1.5 text-sm font-medium">
                  Last name <span className="font-normal text-muted-foreground">(optional)</span>
                  <input
                    autoComplete="family-name"
                    maxLength={60}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                  />
                </label>
              </div>
            )}

            <label className="block space-y-1.5 text-sm font-medium">
              Email
              <input
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              />
            </label>

            <label className="block space-y-1.5 text-sm font-medium">
              Password
              <input
                type="password"
                autoComplete={mode === "login" ? "current-password" : "new-password"}
                required
                minLength={mode === "register" ? 12 : 1}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
              />
              {mode === "register" && (
                <span className="block text-xs font-normal text-muted-foreground">Use at least 12 characters.</span>
              )}
            </label>

            {mode === "register" && (
              <label className="block space-y-1.5 text-sm font-medium">
                Confirm password
                <input
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={12}
                  maxLength={128}
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  className="h-11 w-full rounded-lg border border-input bg-background px-3 text-foreground outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                />
              </label>
            )}

            {formError && (
              <p role="alert" className="rounded-lg border border-danger/20 bg-danger/5 px-3 py-2 text-sm text-danger">
                {formError}
              </p>
            )}

            <Button type="submit" className="h-11 w-full rounded-lg" disabled={activeMutation.isPending}>
              {activeMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {mode === "login" ? "Sign in" : "Create account"}
            </Button>
          </form>

          <p className="mt-5 text-center text-sm text-muted-foreground">
            {mode === "login" ? "New to SafeTaste?" : "Already have an account?"}{" "}
            <Link
              href={mode === "login" ? "/register" : "/login"}
              className="font-semibold text-primary underline-offset-4 hover:underline"
            >
              {mode === "login" ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </section>
        <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
          <Leaf className="h-3.5 w-3.5 text-primary" />
          Local development accounts use a separate email and password.
        </p>
      </div>
    </main>
  );
}
