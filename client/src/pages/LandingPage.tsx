import React from "react";
import { Button } from "@/components/ui/button";
import { ArrowRight, Camera, Leaf, ShieldCheck, Utensils } from "lucide-react";
import { motion } from "framer-motion";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1400&h=1100&fit=crop&auto=format&q=85";

export function LandingPage() {
  const signIn = () => {
    window.location.href = import.meta.env.DEV ? "/login" : "/api/login";
  };
  const getStarted = () => {
    window.location.href = import.meta.env.DEV ? "/register" : "/api/login";
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/landing" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <span className="font-display text-xl font-semibold">SafeTaste</span>
        </a>
        <div className="flex items-center gap-2">
          {import.meta.env.DEV && (
            <Button onClick={getStarted} variant="outline" className="rounded-xl bg-card px-4">
              Create account
            </Button>
          )}
          <Button onClick={signIn} variant="outline" className="rounded-xl bg-card px-5">
            Sign in
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 pb-12 sm:px-8">
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="grid items-center gap-8 py-8 lg:grid-cols-[1fr_0.95fr] lg:gap-14 lg:py-14"
        >
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/10 bg-secondary px-3 py-1.5 text-sm font-medium text-primary">
              <span className="h-2 w-2 rounded-full bg-primary" />
              A more thoughtful way to dine
            </div>
            <h1 className="text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">
              Feel more at ease with every meal.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Photograph a dish to identify visible ingredients and check possible concerns against your personal food profile.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Button onClick={getStarted} size="lg" className="h-12 rounded-xl px-6 text-base">
                Get started <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
              <p className="flex items-center gap-2 text-sm text-muted-foreground sm:px-2">
                <ShieldCheck className="h-4 w-4 text-primary" />
                Personalized to your needs
              </p>
            </div>
            <p className="mt-5 max-w-xl text-xs leading-relaxed text-muted-foreground">
              Image-based ingredient checks can miss hidden ingredients or cross-contact. Always confirm details with the food provider.
            </p>
          </div>

          <div className="relative min-h-72 overflow-hidden rounded-2xl bg-secondary sm:min-h-96">
            <img
              src={HERO_IMAGE}
              alt="A colorful grain bowl with fresh vegetables"
              className="absolute inset-0 h-full w-full object-cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-5 text-white sm:p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">Know more about your plate</p>
              <p className="mt-2 max-w-sm font-display text-2xl font-medium sm:text-3xl">
                A little more confidence can change the way you travel and eat.
              </p>
            </div>
          </div>
        </motion.section>

        <section className="grid gap-4 border-t border-border py-8 md:grid-cols-3">
          <div className="rounded-2xl bg-card p-5 sm:p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary">
              <Camera className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold">Scan a meal</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Take a picture or upload a food photo to begin an ingredient check.
            </p>
          </div>
          <div className="rounded-2xl bg-card p-5 sm:p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-danger/10 text-danger">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold">Review possible risks</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              See detected ingredients and concerns alongside your saved allergies and dietary needs.
            </p>
          </div>
          <div className="rounded-2xl bg-card p-5 sm:p-6">
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-accent/35 text-primary">
              <Leaf className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-semibold">Make more of your food</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Turn ingredients identified in a scan into creative recipe ideas.
            </p>
          </div>
        </section>

        <section className="flex flex-col items-start justify-between gap-5 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <Utensils className="mt-1 h-5 w-5 shrink-0 text-primary-foreground/75" />
            <div>
              <h2 className="text-xl font-semibold">Your food profile, your way.</h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-primary-foreground/75">
                Add the details that matter to you, then get a personalized view of each meal.
              </p>
            </div>
          </div>
          <Button onClick={signIn} variant="secondary" className="shrink-0 rounded-xl border border-primary/25 bg-secondary text-secondary-foreground hover:bg-secondary/80">
            Explore SafeTaste <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </section>
      </main>
    </div>
  );
}
