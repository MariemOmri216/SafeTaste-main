import { ArrowRight, ChefHat, CircleDot, Fish, Leaf, Milk, Utensils, Wheat } from "lucide-react";

type IngredientDiagramProps = {
  title: string;
  ingredients: string[];
};

function getIngredientIcon(ingredient: string) {
  if (/\b(wheat|grain|rice|pasta|bread|flour|oat|noodle)\b/i.test(ingredient)) {
    return Wheat;
  }
  if (/\b(milk|cheese|cream|yogurt|butter|dairy)\b/i.test(ingredient)) {
    return Milk;
  }
  if (/\b(fish|salmon|tuna|shrimp|seafood|cod)\b/i.test(ingredient)) {
    return Fish;
  }
  if (/\b(leaf|greens|spinach|lettuce|herb|vegetable|tomato|avocado|fruit|carrot)\b/i.test(ingredient)) {
    return Leaf;
  }
  if (/\b(chicken|turkey|beef|pork|meat)\b/i.test(ingredient)) {
    return Utensils;
  }
  return CircleDot;
}

export function IngredientDiagram({ title, ingredients }: IngredientDiagramProps) {
  if (ingredients.length === 0) {
    return null;
  }

  const visibleIngredients = ingredients.slice(0, 8);
  const remainingCount = ingredients.length - visibleIngredients.length;

  return (
    <figure className="rounded-xl border border-border bg-secondary/45 p-3">
      <figcaption className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        <ChefHat className="h-4 w-4 text-primary" />
        Ingredient map
      </figcaption>
      <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 items-center gap-2 rounded-lg border border-primary/15 bg-card px-3 py-2 text-sm font-medium">
          <ChefHat className="h-4 w-4 shrink-0 text-primary" />
          <span className="truncate">{title}</span>
        </div>
        <span className="ml-5 h-3 w-px bg-primary/30 sm:hidden" aria-hidden="true" />
        <div className="hidden items-center gap-2 sm:flex" aria-hidden="true">
          <span className="h-px w-4 bg-primary/30" />
          <ArrowRight className="h-4 w-4 shrink-0 text-primary/60" />
        </div>
        <div className="flex flex-wrap gap-2">
          {visibleIngredients.map((ingredient, index) => {
            const IngredientIcon = getIngredientIcon(ingredient);
            return (
              <span
                key={`${ingredient}-${index}`}
                className="inline-flex max-w-full items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs"
              >
                <IngredientIcon className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span className="truncate">{ingredient}</span>
              </span>
            );
          })}
          {remainingCount > 0 && (
            <span className="inline-flex items-center rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-muted-foreground">
              +{remainingCount} more
            </span>
          )}
        </div>
      </div>
      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
        Visual guide to the listed ingredients—not a separate detection or verification.
      </p>
    </figure>
  );
}
