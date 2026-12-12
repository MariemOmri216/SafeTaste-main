import { Link } from "wouter";
import { motion } from "framer-motion";
import { ArrowLeft, Leaf, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-12">
      <div aria-hidden="true" className="soft-grid pointer-events-none absolute inset-0 opacity-70" />
      <motion.section
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        className="relative w-full max-w-xl rounded-[2rem] border border-[#A9CDB3]/20 bg-[#174C3C]/90 p-8 text-center shadow-[0_30px_90px_-50px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:p-12"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-secondary text-primary">
          <SearchX className="h-7 w-7" />
        </div>
        <p className="eyebrow mt-6">A LITTLE DETOUR</p>
        <h1 className="mt-2 font-display text-4xl font-semibold">This page isn’t on the menu.</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-muted-foreground">
          The link may have changed, or the page may have moved. Let’s get you back to a familiar place.
        </p>
        <Button asChild className="mt-7 h-11 rounded-full px-6">
          <Link href="/landing"><ArrowLeft className="h-4 w-4" /> Back to SafeTaste</Link>
        </Button>
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
          <Leaf className="h-3.5 w-3.5 text-primary" /> Take a breath, then try another route.
        </div>
      </motion.section>
    </main>
  );
}
