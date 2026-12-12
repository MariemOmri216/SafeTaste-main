import React, { useMemo, useState } from "react";
import { Link } from "wouter";
import { AnimatePresence, motion } from "framer-motion";
import { useScanHistory } from "@/hooks/use-scan";
import { useProfile } from "@/hooks/use-profile";
import { useRecipes } from "@/hooks/use-recipes";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IngredientDiagram } from "@/components/food/IngredientDiagram";
import { RecipePhoto } from "@/components/food/RecipePhoto";
import { AnimatedCounter } from "@/components/ui/animated-counter";
import { SAMPLE_RECIPE_IDEAS } from "@/data/sample-recipes";
import { getScanStatusLabel } from "@/lib/scan-status";
import {
  AlertCircle,
  AlertTriangle,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  History,
  ImageOff,
  Loader2,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  UserRound,
  X,
} from "lucide-react";
import { format } from "date-fns";

const SAMPLE_REPORTS = [
  {
    name: "Garden grain bowl",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900&h=560&fit=crop&auto=format&q=85",
    alt: "A colorful grain bowl with greens and vegetables",
    ingredients: ["Grains", "Avocado", "Leafy greens", "Tomato"],
    note: "Dressings and toppings may contain ingredients that cannot be confirmed from a photo.",
    recipe: "Warm garden grain bowl",
  },
  {
    name: "Market-fresh salad",
    image: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=900&h=560&fit=crop&auto=format&q=85",
    alt: "A fresh salad with vegetables and greens",
    ingredients: ["Leafy greens", "Tomatoes", "Vegetables", "Dressing"],
    note: "Check the dressing and any toppings for ingredients relevant to your profile.",
    recipe: "Market salad with citrus herbs",
  },
  {
    name: "Vegetable pizza",
    image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=900&h=560&fit=crop&auto=format&q=85",
    alt: "A freshly baked pizza topped with vegetables",
    ingredients: ["Wheat crust", "Tomato", "Cheese", "Vegetable toppings"],
    note: "This example includes common allergens; verify the recipe and cross-contact details.",
    recipe: "Roasted vegetable pizza",
  },
];

function getRiskIcon(level: string | null) {
  switch (level) {
    case "SAFE":
    case "CAUTION":
    case "NO_POTENTIAL_MATCH":
    case "NO_INGREDIENT_ESTIMATE":
    case "UNIDENTIFIED":
      return <CircleHelp className="h-4 w-4 text-caution" />;
    case "DANGER": return <AlertTriangle className="h-4 w-4 text-danger" />;
    case "POTENTIAL_ALLERGEN_MATCH": return <AlertTriangle className="h-4 w-4 text-danger" />;
    default: return <CircleHelp className="h-4 w-4 text-muted-foreground" />;
  }
}

function getRiskStyle(level: string | null) {
  switch (level) {
    case "SAFE":
    case "CAUTION":
    case "NO_POTENTIAL_MATCH":
    case "NO_INGREDIENT_ESTIMATE":
    case "UNIDENTIFIED":
      return "border-caution/30 bg-caution/10 text-caution";
    case "DANGER": return "border-danger/20 bg-danger/5 text-danger";
    case "POTENTIAL_ALLERGEN_MATCH": return "border-danger/20 bg-danger/5 text-danger";
    default: return "border-border bg-secondary text-muted-foreground";
  }
}

export function HistoryPage() {
  const { data: history, isLoading, isError } = useScanHistory();
  const { data: profile, isLoading: isProfileLoading, isError: isProfileError } = useProfile();
  const { data: recipes, isError: isRecipesError } = useRecipes();
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "matches" | "identified">("all");
  const filteredHistory = useMemo(() => {
    const searchTerm = search.trim().toLowerCase();
    return (history ?? []).filter((scan) => {
      const searchableText = `${scan.detectedDish ?? ""} ${scan.ingredients?.join(" ") ?? ""} ${scan.recommendation ?? ""}`.toLowerCase();
      const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
      const matchesFilter = activeFilter === "all"
        || (activeFilter === "matches" && (scan.riskLevel === "POTENTIAL_ALLERGEN_MATCH" || Boolean(scan.detectedAllergens?.length)))
        || (activeFilter === "identified" && Boolean(scan.detectedDish));
      return matchesSearch && matchesFilter;
    });
  }, [history, search, activeFilter]);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading scan history" />
      </div>
    );
  }

  if (isError || !history) {
    return (
      <div role="alert" className="mx-auto max-w-xl rounded-2xl border border-danger/20 bg-danger/5 p-6 text-center">
        <AlertCircle className="mx-auto h-6 w-6 text-danger" />
        <h1 className="mt-3 text-xl font-semibold">History couldn’t load</h1>
        <p className="mt-2 text-sm text-muted-foreground">Please refresh the page and try again.</p>
      </div>
    );
  }

  const profileTags = [
    ...(profile?.allergies ?? []).map((item) => ({ label: item, kind: "Allergy" })),
    ...(profile?.dietaryRestrictions ?? []).map((item) => ({ label: item, kind: "Preference" })),
  ];

  const flaggedCount = history.filter((scan) => scan.riskLevel === "POTENTIAL_ALLERGEN_MATCH" || Boolean(scan.detectedAllergens?.length)).length;
  const identifiedCount = history.filter((scan) => Boolean(scan.detectedDish) && !scan.isSimulated).length;

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-10">
      <motion.header
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#174C3C] to-[#103D30] px-6 py-7 text-white shadow-[0_24px_70px_-38px_rgba(0,0,0,0.5)] sm:px-9 sm:py-9"
      >
        <div aria-hidden="true" className="soft-grid pointer-events-none absolute inset-0 opacity-35" />
        <div aria-hidden="true" className="absolute -right-10 -top-20 h-72 w-72 rounded-full bg-[#65A982]/15 blur-3xl" />
        <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#A9CDB3]">A record of your food journey</p>
            <h1 className="mt-2 font-display text-3xl font-medium sm:text-4xl">Your scan journal</h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-white/65">
              Revisit saved photos and estimates. Your history is private to your account.
            </p>
          </div>
          <Button asChild className="relative h-11 shrink-0 rounded-full bg-white px-5 text-[#103D30] shadow-none hover:bg-[#DCEBDD]">
            <Link href="/">
              <ShieldCheck className="h-4 w-4" /> Scan a meal
            </Link>
          </Button>
        </div>
        <div className="relative mt-7 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
          {[
            { label: "Saved scans", value: history.length, icon: History },
            { label: "Food names", value: identifiedCount, icon: Sparkles },
            { label: "Potential matches", value: flaggedCount, icon: AlertTriangle },
          ].map(({ label, value, icon: Icon }) => (
            <div key={label} className="flex items-center gap-3 rounded-xl bg-white/[0.05] px-3 py-3">
              <Icon className="h-4 w-4 shrink-0 text-[#A9CDB3]" />
              <div><p className="font-display text-xl font-semibold"><AnimatedCounter value={value} /></p><p className="text-[11px] text-white/50">{label}</p></div>
            </div>
          ))}
        </div>
      </motion.header>

      <Card className="p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div className="flex gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary">
              <UserRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-semibold">Your food profile</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Saved allergies are compared only with available typical-ingredient estimates, not verified photo contents.
              </p>
            </div>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0 rounded-lg">
            <Link href="/profile">Review profile</Link>
          </Button>
        </div>
        {isProfileLoading ? (
          <p className="mt-4 text-sm text-muted-foreground">Loading your saved details…</p>
        ) : isProfileError ? (
          <p role="alert" className="mt-4 text-sm text-danger">Your profile details couldn’t be loaded.</p>
        ) : profileTags.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {profileTags.map(({ label, kind }) => (
              <Badge
                key={`${kind}-${label}`}
                variant="outline"
                className={kind === "Allergy"
                  ? "rounded-full border-danger/30 bg-danger/5 text-danger"
                  : "rounded-full border-primary/20 bg-secondary text-foreground"}
              >
                <span className="mr-1.5 text-[10px] uppercase tracking-wide opacity-70">{kind}</span>
                {label}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            No allergies or preferences saved yet. Add them to personalize your checks and recipe ideas.
          </p>
        )}
      </Card>

      <section>
        <div className="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="eyebrow">YOUR RECORDS</p>
            <h2 className="mt-1 text-2xl font-semibold sm:text-3xl">Saved scans</h2>
          </div>
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search foods or ingredients"
              aria-label="Search scan history"
              className="h-11 w-full rounded-full border border-[#A9CDB3]/35 bg-[#174C3C] pl-10 pr-10 text-sm text-foreground outline-none transition placeholder:text-muted-foreground focus:border-[#65A982] focus:ring-4 focus:ring-primary/15"
            />
            {search && (
              <button type="button" onClick={() => setSearch("")} aria-label="Clear history search" className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground">
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground"><SlidersHorizontal className="h-3.5 w-3.5" />Filter</span>
          {([
            ["all", "All scans"],
            ["matches", "Potential matches"],
            ["identified", "Food identified"],
          ] as const).map(([filter, label]) => (
            <Button
              key={filter}
              type="button"
              size="sm"
              variant={activeFilter === filter ? "default" : "outline"}
              aria-pressed={activeFilter === filter}
              onClick={() => setActiveFilter(filter)}
              className="h-9 rounded-full px-4"
            >
              {label}
            </Button>
          ))}
          <span className="ml-auto text-xs text-muted-foreground">{filteredHistory.length} of {history.length}</span>
        </div>
        {history.length === 0 ? (
          <div className="rounded-2xl border border-border bg-card px-5 py-9 text-center sm:px-8">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
              <History className="h-7 w-7" />
            </div>
            <h3 className="mt-4 text-xl font-semibold">Your first food scan will appear here</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Upload a meal photo to save its food name and any available ingredient estimate in your private history.
            </p>
            <Button asChild className="mt-5 rounded-xl">
              <Link href="/">Start a scan</Link>
            </Button>
          </div>
        ) : filteredHistory.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-border bg-[#174C3C]/55 px-5 py-12 text-center">
            <History className="mx-auto h-8 w-8 text-primary/70" />
            <h3 className="mt-4 text-lg font-semibold">No scans match those filters</h3>
            <p className="mt-1 text-sm text-muted-foreground">Try a different search or show all scans.</p>
            <Button variant="outline" className="mt-5 rounded-full" onClick={() => { setSearch(""); setActiveFilter("all"); }}>
              Clear filters
            </Button>
          </div>
        ) : (
          <motion.div layout className="grid gap-5 md:grid-cols-2">
            <AnimatePresence mode="popLayout">
            {filteredHistory.map((scan, index) => {
              const scannedAt = scan.scannedAt ? new Date(scan.scannedAt) : null;
              const scannedLabel = scannedAt && !Number.isNaN(scannedAt.getTime())
                ? format(scannedAt, "MMM d, yyyy · h:mm a")
                : "Date unavailable";
              const hasSavedPhoto = scan.imageUrl !== "scanned_image_placeholder";
              const foodName = scan.detectedDish ?? (
                scan.riskLevel === "UNIDENTIFIED"
                  ? "Sorry, we couldn't identify this food. Try another photo."
                  : "Unidentified dish"
              );
              const recommendation = scan.riskLevel === "UNIDENTIFIED"
                ? "No ingredient estimate or allergy comparison was made."
                : scan.recommendation;

              return (
                <motion.div
                  key={scan.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{ duration: 0.24, delay: index * 0.04 }}
                  whileHover={{ y: -3 }}
                >
                <Card className="h-full overflow-hidden rounded-[1.5rem]">
                  {hasSavedPhoto ? (
                    <div className="relative h-52 bg-secondary">
                      <div className="absolute inset-0 flex items-center justify-center text-muted-foreground" aria-hidden="true">
                        <ImageOff className="h-6 w-6" />
                      </div>
                      <img
                        src={`/api/scan/history/${scan.id}/image`}
                        alt={`Food photo: ${foodName}`}
                        className="absolute inset-0 h-full w-full object-cover"
                        loading="lazy"
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    </div>
                  ) : (
                    <div className="flex h-40 items-center justify-center gap-2 bg-secondary/70 text-sm text-muted-foreground">
                      <ImageOff className="h-5 w-5" />
                      Photo from this older scan was not saved
                    </div>
                  )}
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="min-w-0 text-lg font-semibold">
                        {foodName}
                      </h3>
                      <Badge variant="outline" className={`shrink-0 rounded-full ${getRiskStyle(scan.riskLevel)}`}>
                        <span className="mr-1.5">{getRiskIcon(scan.riskLevel)}</span>
                        {getScanStatusLabel(scan.riskLevel)}
                      </Badge>
                    </div>
                    {scan.isSimulated && (
                      <Badge variant="outline" className="mt-2 rounded-full border-caution/30 bg-caution/5 text-caution">
                        DEMONSTRATION / SIMULATED
                      </Badge>
                    )}
                    {!scan.isSimulated && scan.confidence !== null && scan.riskLevel !== "UNIDENTIFIED" && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Recognition confidence: {Math.round(scan.confidence * 100)}%
                      </p>
                    )}
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                      <CalendarDays className="h-3.5 w-3.5" />
                      {scannedLabel}
                    </p>
                    {scan.ingredients?.length ? (
                      <div className="mt-4">
                        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {scan.isSimulated ? "Sample ingredients" : "Estimated ingredients · not confirmed by image"}
                        </p>
                        {!scan.isSimulated && scan.ingredientEstimateSource && (
                          <p className="mb-2 text-xs text-muted-foreground">{scan.ingredientEstimateSource}</p>
                        )}
                        <IngredientDiagram
                          title={foodName}
                          ingredients={scan.ingredients}
                        />
                      </div>
                    ) : null}
                    {recommendation && (
                      <div className="mt-4 rounded-xl border border-border bg-secondary/60 p-3">
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                          {scan.isSimulated ? "Simulated sample note" : "Important limitation"}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed">{recommendation}</p>
                      </div>
                    )}
                    {scan.detectedAllergens?.length ? (
                      <div className="mt-4">
                        <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-danger">
                          Potential allergy matches in estimates
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {scan.detectedAllergens.map((allergen) => (
                            <Badge key={allergen} variant="destructive" className="rounded-md text-xs">
                              {allergen}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    ) : null}
                    {scan.hiddenRisks?.length ? (
                      <div className="mt-4 space-y-1">
                        <h4 className="text-xs font-semibold uppercase tracking-wide text-caution">Possible concerns</h4>
                        {scan.hiddenRisks.map((risk, index) => (
                          <p key={`${index}-${risk}`} className="text-sm leading-relaxed text-muted-foreground">{risk}</p>
                        ))}
                      </div>
                    ) : null}
                    <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                      Food recognition may be incorrect, and recipes may differ from this estimate. Hidden ingredients and cross-contact are unknown; confirm with the food provider.
                    </p>
                  </div>
                </Card>
                </motion.div>
              );
            })}
            </AnimatePresence>
          </motion.div>
        )}
      </section>

      {isRecipesError ? (
        <div role="alert" className="rounded-xl border border-danger/20 bg-danger/5 p-4 text-sm text-danger">
          Saved recipe ideas couldn’t be loaded.
        </div>
      ) : recipes && recipes.length > 0 ? (
        <section>
          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-primary">FROM YOUR INGREDIENTS</p>
              <h2 className="mt-1 text-2xl font-semibold">Saved recipe ideas</h2>
            </div>
            <Button asChild variant="outline" size="sm" className="rounded-lg">
              <Link href="/recipes">See all recipes</Link>
            </Button>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {recipes.slice(0, 3).map((recipe) => (
              <Card key={recipe.id} className="overflow-hidden rounded-2xl">
                <RecipePhoto name={recipe.name} ingredients={recipe.ingredients} className="h-44" />
                <div className="space-y-4 p-5">
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="text-lg font-semibold">{recipe.name}</h3>
                    {recipe.prepTime && <Badge variant="secondary" className="shrink-0 rounded-full">{recipe.prepTime}</Badge>}
                  </div>
                  <IngredientDiagram title={recipe.name} ingredients={recipe.ingredients} />
                  <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{recipe.instructions}</p>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      <section>
        <div className="mb-4">
          <p className="text-sm font-semibold text-primary">EXAMPLE CONTENT</p>
          <h2 className="mt-1 text-2xl font-semibold">Sample meal reports</h2>
        </div>
        <div role="note" className="mb-4 rounded-xl border border-caution/25 bg-caution/5 p-4 text-sm leading-relaxed text-foreground">
          These stock-photo examples are illustrative only. They were not scanned or analyzed by AI, are not checked against your profile, and are separate from your saved scans.
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {SAMPLE_REPORTS.map((sample) => {
            const recipe = SAMPLE_RECIPE_IDEAS.find((idea) => idea.name === sample.recipe);
            return (
            <Card key={sample.name} className="overflow-hidden rounded-2xl">
              <div className="relative">
                <div className="absolute inset-0 flex items-center justify-center bg-secondary text-muted-foreground" aria-hidden="true">
                  <ImageOff className="h-6 w-6" />
                </div>
                <img
                  src={sample.image}
                  alt={sample.alt}
                  className="relative h-52 w-full object-cover"
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.style.display = "none";
                  }}
                />
                <Badge className="absolute left-3 top-3 rounded-full bg-card text-foreground hover:bg-card">
                  <CircleHelp className="mr-1.5 h-3.5 w-3.5 text-primary" />
                  Example · not analyzed
                </Badge>
              </div>
              <div className="p-5">
                <h3 className="text-lg font-semibold">{sample.name}</h3>
                <div className="mt-4">
                  <IngredientDiagram title={sample.name} ingredients={sample.ingredients} />
                </div>
                <div className="mt-4 flex items-start gap-2 rounded-xl border border-caution/20 bg-caution/5 p-3 text-sm leading-relaxed">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-caution" />
                  <p>{sample.note}</p>
                </div>
                <div className="mt-4 border-t border-border pt-4">
                  {recipe && (
                    <>
                      <RecipePhoto name={recipe.name} ingredients={recipe.ingredients} className="mb-3 h-36 rounded-xl" />
                      <h4 className="flex items-center gap-2 text-sm font-semibold">
                        <CheckCircle2 className="h-4 w-4 text-primary" /> {recipe.name}
                      </h4>
                      <div className="mt-3">
                        <IngredientDiagram title={recipe.name} ingredients={recipe.ingredients} />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{recipe.instructions}</p>
                    </>
                  )}
                  <p className="mt-1 text-xs text-muted-foreground">
                    General inspiration only—not tailored to your saved allergies or preferences.
                  </p>
                </div>
              </div>
            </Card>
          );
          })}
        </div>
      </section>

      <p className="text-center text-xs leading-relaxed text-muted-foreground">
        Food recognition and recipe-based estimates cannot verify a meal's ingredients or safety. Always confirm with the food provider.
      </p>
    </div>
  );
}
