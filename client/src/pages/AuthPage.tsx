import React, { useState } from "react";
import { Link, Redirect, useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Leaf,
  Loader2,
  ShieldCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth, useAuthActions } from "@/hooks/use-auth";

type AuthPageProps = {
  mode: "login" | "register";
};

const authImage =
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&h=1500&fit=crop&auto=format&q=85";

const inputClassName =
  "h-12 w-full rounded-xl border border-[#A9CDB3]/35 bg-[#174C3C] px-4 text-sm text-[#F7FAF6] outline-none transition placeholder:text-[#A9CDB3]/65 focus:border-[#65A982] focus:bg-[#174C3C] focus:ring-4 focus:ring-primary/15";

export function AuthPage({ mode }: AuthPageProps) {
  const { user, isLoading } = useAuth();
  const { login, register } = useAuthActions();
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [formError, setFormError] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const activeMutation = mode === "login" ? login : register;

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Checking your session" />
      </div>
    );
  }

  if (user) return <Redirect to="/" />;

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
    <main className="min-h-screen bg-background lg:grid lg:grid-cols-[1fr_0.92fr]">
      <section className="relative hidden min-h-screen overflow-hidden bg-[#103D30] text-white lg:flex lg:flex-col lg:justify-between lg:p-10 xl:p-14">
        <div aria-hidden="true" className="soft-grid pointer-events-none absolute inset-0 opacity-40" />
        <Link href="/landing" className="relative flex w-fit items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCEBDD] text-[#103D30]"><ShieldCheck className="h-5 w-5" /></span>
          <span className="font-display text-xl font-semibold">SafeTaste</span>
        </Link>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative my-12"
        >
          <div className="relative aspect-[0.86/1] max-h-[600px] overflow-hidden rounded-[2rem]">
            <img src={authImage} alt="Fresh greens and vegetables on a table" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#103D30]/90 via-[#103D30]/12 to-transparent" />
            <div className="absolute bottom-0 p-8 xl:p-10">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DCEBDD]">A little more peace of mind</p>
              <h1 className="mt-4 max-w-lg font-display text-4xl font-medium leading-tight xl:text-5xl">
                Good food should feel good, too.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-6 text-white/70">
                Keep your food profile, scan history, and recipe ideas together—in a space that’s yours.
              </p>
            </div>
          </div>
          <div className="float-gently absolute -right-4 top-12 hidden items-center gap-3 rounded-2xl border border-[#A9CDB3]/20 bg-[#174C3C]/75 p-4 shadow-xl backdrop-blur-xl xl:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#65A982]/20 text-[#DCEBDD]"><Leaf className="h-5 w-5" /></span>
            <span><span className="block text-sm font-semibold">Your profile, your pace</span><span className="text-xs text-white/55">Private by default</span></span>
          </div>
        </motion.div>
        <p className="relative text-xs text-white/45">Photo-based estimates can miss hidden ingredients. Always verify with the food provider.</p>
      </section>

      <section className="flex min-h-screen flex-col px-5 py-5 sm:px-8 lg:justify-center lg:px-12 xl:px-20">
        <div className="mx-auto flex w-full max-w-[500px] flex-1 flex-col justify-center py-8 lg:py-12">
          <Link href="/landing" className="mb-9 inline-flex w-fit items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Back to SafeTaste
          </Link>
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="surface-card p-6 sm:p-9"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <p className="eyebrow mt-6">YOUR SAFETASTE SPACE</p>
            <h2 className="mt-2 font-display text-3xl font-semibold sm:text-4xl">
              {mode === "login" ? "Welcome back." : "Make it personal."}
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              {mode === "login"
                ? "Sign in to pick up where you left off."
                : "Create an account to save your profile and food notes."}
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-4">
              {mode === "register" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-2 text-sm font-semibold">
                    First name
                    <input
                      autoComplete="given-name"
                      required
                      maxLength={60}
                      value={firstName}
                      onChange={(event) => setFirstName(event.target.value)}
                      className={inputClassName}
                    />
                  </label>
                  <label className="space-y-2 text-sm font-semibold">
                    Last name
                    <input
                      autoComplete="family-name"
                      required
                      maxLength={60}
                      value={lastName}
                      onChange={(event) => setLastName(event.target.value)}
                      className={inputClassName}
                    />
                  </label>
                </div>
              )}

              <label className="block space-y-2 text-sm font-semibold">
                Email address
                <input
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className={inputClassName}
                />
              </label>

              <label className="block space-y-2 text-sm font-semibold">
                Password
                <span className="relative block">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    required
                    minLength={mode === "register" ? 12 : 1}
                    maxLength={128}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    className={`${inputClassName} pr-12`}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-xl text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </span>
                {mode === "register" && (
                  <span className="block text-xs font-normal text-muted-foreground">Use 12 or more characters, up to 72 UTF-8 bytes.</span>
                )}
              </label>

              {mode === "register" && (
                <label className="block space-y-2 text-sm font-semibold">
                  Confirm password
                  <input
                    type="password"
                    autoComplete="new-password"
                    required
                    minLength={12}
                    maxLength={128}
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    className={inputClassName}
                  />
                </label>
              )}

              {formError && (
                <p role="alert" className="rounded-xl border border-danger/20 bg-danger/5 px-4 py-3 text-sm text-danger">
                  {formError}
                </p>
              )}
              <Button type="submit" className="group mt-2 h-12 w-full rounded-xl text-sm" disabled={activeMutation.isPending}>
                {activeMutation.isPending ? (
                  <><Loader2 className="h-4 w-4 animate-spin" /> {mode === "login" ? "Signing in…" : "Creating account…"}</>
                ) : (
                  <>{mode === "login" ? "Sign in" : "Create account"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></>
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              {mode === "login" ? "New to SafeTaste?" : "Already have an account?"}{" "}
              <Link
                href={mode === "login" ? "/register" : "/login"}
                className="font-semibold text-primary underline-offset-4 hover:underline"
              >
                {mode === "login" ? "Create an account" : "Sign in"}
              </Link>
            </p>
          </motion.div>
          <p className="mt-5 flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Leaf className="h-3.5 w-3.5 text-primary" />
            Your food profile and history are private to your account.
          </p>
        </div>
      </section>
    </main>
  );
}
