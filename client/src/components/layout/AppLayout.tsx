import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  ChefHat,
  ChevronRight,
  History,
  Leaf,
  LogOut,
  ScanLine,
  ShieldCheck,
  UserCircle,
} from "lucide-react";

const navItems = [
  { name: "Food scan", path: "/", icon: ScanLine },
  { name: "Scan history", path: "/history", icon: History },
  { name: "Recipes", path: "/recipes", icon: ChefHat },
  { name: "My profile", path: "/profile", icon: UserCircle },
];

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout, user } = useAuth();
  const activePage = navItems.find((item) => item.path === location) ?? navItems[0];
  const initials = `${user?.firstName?.[0] ?? ""}${user?.lastName?.[0] ?? ""}` || user?.email?.[0]?.toUpperCase() || "U";

  return (
    <div className="min-h-screen min-h-[100dvh] bg-background md:flex">
      <aside className="relative z-30 hidden h-screen h-[100dvh] w-[17rem] shrink-0 flex-col overflow-hidden bg-[#103D30] px-5 py-6 text-white shadow-[18px_0_60px_-42px_rgba(8,44,31,0.75)] md:sticky md:top-0 md:flex">
        <div aria-hidden="true" className="soft-grid pointer-events-none absolute inset-x-0 top-0 h-72 opacity-50" />
        <Link href="/" className="relative mb-12 flex items-center gap-3 px-1">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#DCEBDD] text-[#103D30] shadow-lg shadow-black/20">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xl font-semibold leading-tight tracking-tight">SafeTaste</p>
            <p className="mt-0.5 text-[11px] tracking-wide text-white/55">A little more peace of mind</p>
          </div>
        </Link>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/40">Your space</p>
        <nav aria-label="Main navigation" className="relative flex-1 space-y-1.5">
          {navItems.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl px-3.5 py-3.5 text-sm font-medium transition-colors ${
                  isActive ? "text-white" : "text-white/60 hover:bg-white/[0.06] hover:text-white"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="active-nav"
                    className="absolute inset-0 rounded-2xl bg-brand/35"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <Icon className={`relative z-10 h-[18px] w-[18px] transition-colors ${isActive ? "text-[#DCEBDD]" : "group-hover:text-[#A9CDB3]"}`} />
                <span className="relative z-10 flex-1">{item.name}</span>
                {isActive && <ChevronRight className="relative z-10 h-4 w-4 text-white/45" />}
              </Link>
            );
          })}
        </nav>

        <div className="relative mb-5 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] p-4">
          <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-[#65A982]/15 text-[#A9CDB3]">
            <Leaf className="h-4 w-4" />
          </div>
          <p className="text-sm font-semibold">Your needs, your notes</p>
          <p className="mt-1 text-xs leading-relaxed text-white/55">
            Keep your food profile current for more relevant results.
          </p>
          <Link href="/profile" className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[#A9CDB3] hover:text-white">
            Update profile <ChevronRight className="h-3 w-3" />
          </Link>
        </div>

        <div className="relative border-t border-white/10 pt-5">
          <div className="mb-3 flex min-w-0 items-center gap-3 px-1">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#A9CDB3]/20 bg-[#174C3C] text-sm font-semibold text-[#DCEBDD]">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">{user?.firstName || "Your account"}</p>
              <p className="truncate text-xs text-white/45">{user?.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="h-10 w-full justify-start rounded-xl text-white/60 hover:bg-white/[0.08] hover:text-white"
            onClick={() => logout()}
          >
            <LogOut className="mr-2.5 h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>

      <main className="min-h-screen min-h-[100dvh] min-w-0 flex-1 overflow-x-hidden mobile-content-bottom md:h-[100dvh] md:overflow-y-auto md:pb-0">
        <header className="glass-panel sticky top-0 z-20 flex h-[4.5rem] items-center justify-between border-x-0 border-t-0 px-4 sm:px-7 lg:px-10">
          <div className="flex min-w-0 items-center gap-2 text-sm">
            <span className="hidden text-muted-foreground sm:inline">SafeTaste</span>
            <ChevronRight className="hidden h-3.5 w-3.5 text-muted-foreground/50 sm:inline" />
            <span className="truncate font-semibold">{activePage.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-[#A9CDB3]/15 bg-[#174C3C]/90 px-3 py-1.5 text-xs font-medium text-[#DCEBDD] sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary/35" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              Your private food space
            </div>
            <Link href="/profile" aria-label="Open your profile" className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground shadow-sm transition-transform hover:scale-105">
              {initials}
            </Link>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1500px] px-4 py-6 sm:px-7 sm:py-8 lg:px-10 lg:py-9">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={location}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <nav aria-label="Main navigation" className="glass-panel fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around border-x-0 border-b-0 px-2 pb-2 pt-2 safe-area-bottom md:hidden">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          return (
            <Link
              key={item.path}
              href={item.path}
              aria-current={isActive ? "page" : undefined}
              className={`relative flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-1.5 transition-colors ${isActive ? "text-primary" : "text-muted-foreground"}`}
            >
              <span className={`flex h-9 w-12 items-center justify-center rounded-xl transition-all ${isActive ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "hover:bg-secondary"}`}>
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="truncate text-[10px] font-semibold">{item.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
