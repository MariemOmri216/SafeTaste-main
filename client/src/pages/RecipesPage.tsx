import React from "react";
import { useRecipes } from "@/hooks/use-recipes";
import { Card } from "@/components/ui/card";
import { Clock, Leaf, ChefHat, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function RecipesPage() {
  const { data: recipes, isLoading } = useRecipes();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!recipes || recipes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center max-w-md mx-auto">
        <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center mb-6">
          <ChefHat className="w-10 h-10 text-primary" />
        </div>
        <h2 className="font-display text-2xl font-bold mb-2">No recipes generated yet</h2>
        <p className="text-muted-foreground">Scan a meal and use the "Convert to Zero-Waste Recipes" button to get creative ideas based on your safe ingredients.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500 max-w-5xl mx-auto pb-12">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-tight mb-2">Zero-Waste Recipes</h1>
        <p className="text-muted-foreground">Creative, safe meals generated from your past scans to help reduce food waste.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {recipes.map((recipe) => (
          <Card key={recipe.id} className="overflow-hidden flex flex-col rounded-3xl border border-border/50 shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="p-6 md:p-8 bg-card flex-1">
              <div className="flex justify-between items-start mb-4">
                <h3 className="font-display text-2xl font-bold text-foreground leading-tight max-w-[80%]">{recipe.name}</h3>
                <div className="flex flex-col items-end gap-2">
                  <Badge variant="secondary" className="flex items-center gap-1 bg-secondary text-secondary-foreground hover:bg-secondary">
                    <Clock className="w-3.5 h-3.5" />
                    {recipe.prepTime || "30m"}
                  </Badge>
                  {recipe.sustainabilityScore && (
                    <Badge className="flex items-center gap-1 bg-green-500/10 text-green-700 hover:bg-green-500/20 border-0">
                      <Leaf className="w-3.5 h-3.5" />
                      {recipe.sustainabilityScore}/10
                    </Badge>
                  )}
                </div>
              </div>

              {recipe.carbonImpactSaved && (
                <div className="mb-6 flex items-center gap-2 text-sm text-green-600 bg-green-500/5 p-3 rounded-xl border border-green-500/10">
                  <Info className="w-4 h-4 shrink-0" />
                  <p><strong>Impact:</strong> {recipe.carbonImpactSaved}</p>
                </div>
              )}

              <div className="mb-6">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Ingredients Used</h4>
                <div className="flex flex-wrap gap-2">
                  {recipe.ingredients.map((ing) => (
                    <span key={ing} className="px-3 py-1 bg-secondary rounded-lg text-sm">{ing}</span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3">Instructions</h4>
                <div className="prose prose-sm dark:prose-invert max-w-none text-muted-foreground">
                  {/* Using basic pre-wrap to respect simple newlines from DB if any */}
                  <div className="whitespace-pre-wrap leading-relaxed text-[15px]">{recipe.instructions}</div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
