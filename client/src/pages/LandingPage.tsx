import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Camera,
  ChefHat,
  CircleCheck,
  Leaf,
  LockKeyhole,
  ScanLine,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1600&h=1500&fit=crop&auto=format&q=88";

const steps = [
  {
    number: "01",
    icon: Camera,
    title: "Bring your plate",
    description: "Take a photo or upload one. SafeTaste suggests a likely food name from the image.",
  },
  {
    number: "02",
    icon: ShieldCheck,
    title: "Check what matters",
    description: "Review typical ingredient estimates alongside the allergies in your private profile.",
  },
  {
    number: "03",
    icon: ChefHat,
    title: "Keep good ideas",
    description: "Save recipe inspiration, revisit past scans, and keep everything in one place.",
  },
];

export function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-background">
      <header className="relative z-10 mx-auto flex max-w-[1440px] items-center justify-between px-3 py-5 sm:px-8 lg:px-12">
        <Link href="/landing" className="group flex items-center gap-2 sm:gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-transform group-hover:rotate-[-5deg] sm:h-11 sm:w-11">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span>
            <span className="block font-display text-xl font-semibold tracking-tight">SafeTaste</span>
            <span className="hidden text-[10px] font-medium tracking-wide text-muted-foreground sm:block">A little more peace of mind</span>
          </span>
        </Link>
        <nav className="flex items-center gap-1 sm:gap-3" aria-label="Account">
          <Button asChild variant="ghost" className="px-1 sm:px-5">
            <Link href="/login">Sign in</Link>
          </Button>
          <Button asChild className="rounded-full px-2 sm:px-6">
            <Link href="/register" aria-label="Create account">
              <span className="sm:hidden">Sign up</span>
              <span className="hidden sm:inline">Create account</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid min-h-[min(760px,calc(100vh-76px))] max-w-[1440px] items-center gap-12 px-5 pb-16 pt-6 sm:px-8 sm:pb-20 lg:grid-cols-[0.88fr_1.12fr] lg:gap-14 lg:px-12 lg:py-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative z-10 max-w-2xl"
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#A9CDB3]/20 bg-[#174C3C]/85 px-3.5 py-2 text-xs font-semibold text-[#DCEBDD] shadow-sm shadow-black/15">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#65A982]/20">
                <Sparkles className="h-3 w-3" />
              </span>
              A calmer way to navigate mealtimes
            </div>
            <h1 className="max-w-[13ch] text-balance font-display text-[clamp(3.2rem,7vw,6.6rem)] font-medium leading-[0.98] tracking-[-0.065em]">
              Know your food. <span className="text-primary">Feel at ease.</span>
            </h1>
            <p className="mt-7 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              A thoughtful food companion for your allergies and preferences. Get a likely food name, explore typical ingredients, and keep your personal notes close.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="group h-12 rounded-full px-7 text-[15px]">
                <Link href="/register">
                  Start your food profile
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="h-12 rounded-full px-7">
                <a href="#how-it-works">How it works <ArrowDown className="h-4 w-4" /></a>
              </Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground">
              <span className="inline-flex items-center gap-2"><LockKeyhole className="h-4 w-4 text-primary" />Private to your account</span>
              <span className="inline-flex items-center gap-2"><CircleCheck className="h-4 w-4 text-primary" />You stay in control</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97, x: 16 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.2, 0.8, 0.2, 1] }}
            className="relative mx-auto w-full max-w-[720px]"
          >
            <div aria-hidden="true" className="soft-grid absolute -inset-8 opacity-60" />
            <div className="relative aspect-[1.04/1] overflow-hidden rounded-[2rem] bg-[#DCEBDD] shadow-[0_36px_100px_-44px_rgba(23,76,60,0.28)] sm:rounded-[2.5rem]">
              <img src={HERO_IMAGE} alt="A colorful bowl with fresh greens, grains, and vegetables" className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-br from-[#174C3C]/0 via-transparent to-[#174C3C]/45" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-5 sm:bottom-8 sm:left-8 sm:right-8">
                <div className="max-w-sm text-white drop-shadow-lg">
                  <p className="mt-2 font-display text-2xl font-medium leading-tight sm:text-4xl">Make room for more confident choices.</p>
                </div>
                <div className="float-gently hidden h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white shadow-xl backdrop-blur-xl sm:flex">
                  <Leaf className="h-6 w-6" />
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <section className="border-y border-border/70 bg-[#174C3C]/55">
          <div className="mx-auto grid max-w-[1440px] gap-3 px-5 py-7 sm:grid-cols-3 sm:px-8 lg:px-12">
            {[
              { icon: ScanLine, label: "Food recognition", detail: "A likely name from your photo" },
              { icon: ShieldCheck, label: "Personal context", detail: "Your allergies stay in view" },
              { icon: ChefHat, label: "Ideas worth saving", detail: "Recipes and a private history" },
            ].map(({ icon: Icon, label, detail }, index) => (
              <motion.div
                key={label}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                className="flex items-center gap-3 rounded-2xl px-3 py-2 sm:justify-center sm:border-r sm:border-border/70 sm:last:border-r-0"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-secondary text-primary"><Icon className="h-5 w-5" /></span>
                <span><span className="block text-sm font-semibold">{label}</span><span className="mt-0.5 block text-xs text-muted-foreground">{detail}</span></span>
              </motion.div>
            ))}
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-[1440px] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
          <div className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">HOW SAFETASTE HELPS</p>
            <h2 className="mt-4 text-balance font-display text-4xl font-medium leading-tight sm:text-5xl">More context. Less guesswork.</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">A simple flow that keeps your food choices personal—and clear about what a photo can and cannot tell you.</p>
          </div>
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {steps.map(({ number, icon: Icon, title, description }, index) => (
              <motion.article
                key={number}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={{ y: -5 }}
                className="surface-card group relative overflow-hidden p-6 sm:p-8"
              >
                <span className="absolute right-5 top-3 font-display text-6xl font-semibold tracking-tight text-primary/[0.07] transition-colors group-hover:text-primary/[0.12]">{number}</span>
                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-secondary text-primary transition-transform duration-300 group-hover:rotate-[-5deg] group-hover:scale-105">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="relative mt-8 text-xl font-semibold">{title}</h3>
                <p className="relative mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
              </motion.article>
            ))}
          </div>
        </section>

        <section className="mx-5 mb-10 overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#174C3C] to-[#103D30] px-6 py-10 text-white shadow-[0_26px_75px_-48px_rgba(0,0,0,0.55)] sm:mx-8 sm:px-10 sm:py-14 lg:mx-12">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-8 sm:flex-row sm:items-center">
            <div className="max-w-2xl">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#DCEBDD]">A thoughtful next step</p>
              <h2 className="mt-3 font-display text-3xl font-medium leading-tight sm:text-4xl">Build a food profile that feels like yours.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">Save your preferences, keep your scan history private, and make the app more useful for you.</p>
            </div>
            <Button asChild size="lg" className="shrink-0 rounded-full border-white bg-white px-7 text-[#174C3C] shadow-none hover:bg-[#DCEBDD]">
              <Link href="/register">Create your account <ArrowRight className="h-4 w-4" /></Link>
            </Button>
          </div>
        </section>
      </main>
      <footer className="mx-auto flex max-w-[1440px] flex-col gap-3 px-5 pb-8 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12">
        <span>© {new Date().getFullYear()} SafeTaste</span>
        <span className="max-w-xl leading-relaxed">Photo-based recognition and ingredient estimates can be incomplete. Always confirm with the food provider.</span>
      </footer>
    </div>
  );
}
