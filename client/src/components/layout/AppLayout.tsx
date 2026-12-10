import React from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { ScanLine, History, UserCircle, ChefHat, LogOut, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AppLayout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { logout, user } = useAuth();

  const navItems = [
    { name: "Food scan", path: "/", icon: ScanLine },
    { name: "Scan history", path: "/history", icon: History },
    { name: "Recipes", path: "/recipes", icon: ChefHat },
    { name: "My profile", path: "/profile", icon: UserCircle },
  ];

  return (
    <div className="min-h-screen min-h-[100dvh] bg-background md:flex">
      <aside className="glass-panel sticky top-0 z-30 hidden h-screen h-[100dvh] w-64 shrink-0 flex-col border-r p-5 md:flex">
        <Link href="/" className="mb-10 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-display text-xl font-semibold leading-tight">SafeTaste</p>
            <p className="text-xs text-muted-foreground">Eat with confidence</p>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="flex-1 space-y-1">
          {navItems.map((item) => {
            const isActive = location === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                href={item.path}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto border-t border-border pt-5">
          <div className="mb-4 flex items-center gap-3 px-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary font-semibold text-primary">
              {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="truncate text-sm font-semibold">{user?.firstName || "User"}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            className="h-11 w-full justify-start rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
            onClick={() => logout()}
          >
            <LogOut className="mr-3 h-5 w-5" />
            Sign Out
          </Button>
        </div>
      </aside>

      <main className="min-h-screen min-h-[100dvh] min-w-0 flex-1 overflow-x-hidden mobile-content-bottom md:h-[100dvh] md:overflow-y-auto md:pb-0">
        <header className="glass-panel sticky top-0 z-20 flex items-center justify-between border-x-0 border-t-0 px-4 py-3 md:hidden">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <span className="font-display text-lg font-semibold">SafeTaste</span>
          </Link>
          <Button variant="ghost" size="icon" aria-label="Sign out" onClick={() => logout()}>
            <LogOut className="h-5 w-5" />
          </Button>
        </header>

        <div className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-5">
          {children}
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
              className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-2"
            >
                <span className={`flex h-9 w-12 items-center justify-center rounded-xl transition-colors ${
                  isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground"
                }`}>
                  <Icon className="h-5 w-5" />
                </span>
                <span className={`truncate text-[10px] font-medium ${isActive ? "text-primary" : "text-muted-foreground"}`}>
                  {item.name}
                </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
