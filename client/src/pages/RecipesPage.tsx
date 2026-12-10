import React from "react";
import { Link } from "wouter";
import { useRecipes } from "@/hooks/use-recipes";
import { useProfile } from "@/hooks/use-profile";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock3, Info, Leaf, ChefHat, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { IngredientDiagram } from "@/components/food/IngredientDiagram";
import { RecipePhoto } from "@/components/food/RecipePhoto";
import { SAMPLE_RECIPE_IDEAS } from "@/data/sample-recipes";

const INGREDIENTS_IMAGE =
  "https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1200&h=560&fit=crop&auto=format&q=85";

export function RecipesPage() {
  const { data: recipes, isLoading, isError } = useRecipes();
  const { data: profile, isError: isProfileError } = useProfile();
  const profileDetails = [
    ...(profile?.allergies ?? []).map((item) => ({ label: item, type: "Allergy" })),
    ...(profile?.dietaryRestrictions ?? []).map((item) => ({ label: item, type: "Preference" })),
  ];

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-label="Loading recipes" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 pb-12">
      <section className="relative min-h-64 overflow-hidden rounded-2xl bg-secondary sm:min-h-72">
        <img
          src={INGREDIENTS_IMAGE}
          alt="Fresh produce ready to inspire a meal"
          className="absolute inset-0 h-full w-full object-cover"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.style.display = "none";
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/35 to-transparent" />
        <div className="relative flex min-h-64 max-w-xl flex-col justify-end p-6 text-white sm:min-h-72 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-white/75">GOOD FOOD, LESS WASTE</p>
          <h1 className="mt-2 text-3xl font-semibold sm:text-4xl">Ideas for what’s already in your kitchen.</h1>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/85">
            Turn ingredients from a scan into new recipe ideas, tailored to help you make the most of your food.
          </p>
        </div>
      </section>

      <section className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-primary">PERSONALIZATION</p>
            <h2 className="mt-1 text-lg font-semibold">Your saved food profile</h2>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              AI recipe ideas use these details alongside your ingredients. Always verify product labels and cross-contact risks.
            </p>
          </div>
          <Button asChild variant="outline" size="sm" className="shrink-0 rounded-lg">
            <Link href="/profile">Edit profile</Link>
          </Button>
        </div>
        {isProfileError ? (
          <p role="alert" className="mt-4 text-sm text-danger">Your profile details couldn’t be loaded.</p>
        ) : profileDetails.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {profileDetails.map(({ label, type }) => (
              <Badge
                key={`${type}-${label}`}
                variant="outline"
                className={type === "Allergy"
                  ? "rounded-full border-danger/30 bg-danger/5 text-danger"
                  : "rounded-full border-primary/20 bg-secondary text-foreground"}
              >
                <span className="mr-1.5 text-[10px] uppercase tracking-wide opacity-70">{type}</span>
                {label}
              </Badge>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">
            No allergies or dietary preferences saved yet. Add them to tailor future recipe ideas.
          </p>
        )}
      </section>

      {isError ? (
        <div role="alert" className="rounded-2xl border border-danger/20 bg-danger/5 p-6 text-center">
          <AlertCircle className="mx-auto h-6 w-6 text-danger" />
          <h2 className="mt-3 text-xl font-semibold">Recipes couldn’t load</h2>
          <p className="mt-2 text-sm text-muted-foreground">Please refresh the page and try again.</p>
        </div>
      ) : !recipes || recipes.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card px-5 py-10 text-center sm:px-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-secondary text-primary">
            <ChefHat className="h-7 w-7" />
          </div>
          <p className="mt-5 text-sm font-semibold text-primary">YOUR ZERO-WASTE COOKBOOK</p>
          <h2 className="mt-2 text-2xl font-semibold">No recipes just yet</h2>
          <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted-foreground">
            Analyze a meal and choose “Create recipe ideas” to explore ways to use its identified ingredients.
          </p>
          <Button asChild className="mt-6 rounded-xl">
            <Link href="/">
              Go to food scan <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </div>
      ) : (
        <section>
          <div className="mb-4">
            <p className="text-sm font-semibold text-primary">MADE FROM YOUR SCANS</p>
            <h2 className="mt-1 text-2xl font-semibold">Your recipe ideas</h2>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {recipes.map((recipe) => (
              <Card key={recipe.id} className="overflow-hidden rounded-2xl">
                <RecipePhoto name={recipe.name} ingredients={recipe.ingredients} className="h-52" />
                <div className="p-5 sm:p-6">
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <h3 className="text-xl font-semibold leading-snug">{recipe.name}</h3>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      {recipe.prepTime && (
                        <Badge variant="secondary" className="rounded-full bg-secondary">
                          <Clock3 className="mr-1.5 h-3.5 w-3.5" />
                          {recipe.prepTime}
                        </Badge>
                      )}
                      {recipe.sustainabilityScore != null && (
                        <Badge className="rounded-full bg-safe/10 text-safe hover:bg-safe/15">
                          <Leaf className="mr-1.5 h-3.5 w-3.5" />
                          {recipe.sustainabilityScore > 10
                            ? `${recipe.sustainabilityScore}/100`
                            : `${recipe.sustainabilityScore}/10`}
                        </Badge>
                      )}
                    </div>
                  </div>

                  {recipe.carbonImpactSaved && (
                    <div className="mb-5 flex items-start gap-2 rounded-xl border border-safe/15 bg-safe/5 p-3 text-sm text-safe">
                      <Info className="mt-0.5 h-4 w-4 shrink-0" />
                      <p><strong>Estimated impact:</strong> {recipe.carbonImpactSaved}</p>
                    </div>
                  )}

                  <div className="mb-5">
                    <IngredientDiagram title={recipe.name} ingredients={recipe.ingredients} />
                  </div>

                  <div className="border-t border-border pt-4">
                    <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Method</h4>
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                      {recipe.instructions}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="mb-4">
          <p className="text-sm font-semibold text-primary">VISUAL INSPIRATION</p>
          <h2 className="mt-1 text-2xl font-semibold">Recipe photo examples</h2>
        </div>
        <div role="note" className="mb-4 rounded-xl border border-caution/25 bg-caution/5 p-4 text-sm leading-relaxed">
          These example recipes and photos are illustrative, not AI-generated or checked against your saved allergies and preferences. Use your profile-aware suggestions above and verify all ingredients.
        </div>
        <div className="grid gap-5 md:grid-cols-2">
          {SAMPLE_RECIPE_IDEAS.map((recipe) => (
            <Card key={recipe.name} className="overflow-hidden rounded-2xl">
              <RecipePhoto name={recipe.name} ingredients={recipe.ingredients} className="h-52" />
              <div className="space-y-4 p-5 sm:p-6">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold">{recipe.name}</h3>
                  <Badge variant="outline" className="rounded-full">Example · not personalized</Badge>
                </div>
                <Badge variant="secondary" className="rounded-full">
                  <Clock3 className="mr-1.5 h-3.5 w-3.5" />
                  {recipe.prepTime}
                </Badge>
                <IngredientDiagram title={recipe.name} ingredients={recipe.ingredients} />
                <div className="border-t border-border pt-4">
                  <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Example method</h4>
                  <p className="text-sm leading-relaxed text-muted-foreground">{recipe.instructions}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
