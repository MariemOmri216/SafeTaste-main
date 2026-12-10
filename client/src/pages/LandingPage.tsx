import React from "react";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Utensils, Globe, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";

export function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-accent/10 blur-[100px] pointer-events-none" />

      <header className="px-6 py-6 lg:px-12 flex items-center justify-between z-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg shadow-primary/20">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">TasteSafe</span>
        </div>
        <Button 
          onClick={() => window.location.href = "/api/login"} 
          className="rounded-full px-8 py-6 text-base font-semibold shadow-lg shadow-primary/20 hover:shadow-xl hover:-translate-y-0.5 transition-all"
        >
          Sign In
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 text-center z-10 mt-12 md:mt-0">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="max-w-4xl mx-auto"
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary border border-border mb-8">
            <span className="flex h-2 w-2 rounded-full bg-primary animate-pulse"></span>
            <span className="text-sm font-medium text-muted-foreground">AI-Powered Food Safety</span>
          </div>
          
          <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-foreground leading-[1.1] tracking-tight mb-6 text-balance">
            Eat with confidence, <br className="hidden md:block"/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-emerald-400">anywhere in the world.</span>
          </h1>
          
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-balance leading-relaxed">
            Snap a photo of any dish to instantly detect hidden allergens, understand the cultural context, and get personalized safety recommendations.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              size="lg" 
              onClick={() => window.location.href = "/api/login"}
              className="w-full sm:w-auto rounded-2xl h-14 px-8 text-lg font-semibold shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1"
            >
              Get Started Free <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-5xl mx-auto mt-24 mb-12"
        >
          <div className="bg-card p-8 rounded-3xl border border-border/50 shadow-xl shadow-black/5 flex flex-col items-center text-center hover:-translate-y-1 transition-transform duration-300">
            <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center mb-6">
              <ShieldCheck className="w-8 h-8 text-destructive" />
            </div>
            <h3 className="font-display text-xl font-bold mb-3">Allergen Detection</h3>
            <p className="text-muted-foreground">Instantly identify ingredients and hidden risks based on your specific dietary profile.</p>
          </div>

          <div className="bg-card p-8 rounded-3xl border border-border/50 shadow-xl shadow-black/5 flex flex-col items-center text-center hover:-translate-y-1 transition-transform duration-300">
            <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mb-6">
              <Globe className="w-8 h-8 text-accent" />
            </div>
            <h3 className="font-display text-xl font-bold mb-3">Cultural Context</h3>
            <p className="text-muted-foreground">Understand what you're eating, its origins, and traditional etiquette anywhere you travel.</p>
          </div>

          <div className="bg-card p-8 rounded-3xl border border-border/50 shadow-xl shadow-black/5 flex flex-col items-center text-center hover:-translate-y-1 transition-transform duration-300">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
              <Utensils className="w-8 h-8 text-primary" />
            </div>
            <h3 className="font-display text-xl font-bold mb-3">Zero Waste</h3>
            <p className="text-muted-foreground">Turn leftover ingredients into amazing, sustainable recipes customized to your diet.</p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
