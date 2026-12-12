import { DEMO_DISHES, DEMO_RECIPES } from "@shared/demo-data";

const ALLERGEN_ALIASES: Record<string, string[]> = {
  peanut: ["peanut", "groundnut"],
  peanuts: ["peanut", "groundnut"],
  tree_nut: ["almond", "cashew", "hazelnut", "pecan", "pistachio", "walnut"],
  tree_nuts: ["almond", "cashew", "hazelnut", "pecan", "pistachio", "walnut"],
  nuts: ["almond", "cashew", "hazelnut", "pecan", "pistachio", "walnut", "peanut"],
  dairy: ["milk", "cheese", "butter", "cream", "yogurt", "parmesan"],
  milk: ["milk", "cheese", "butter", "cream", "yogurt", "parmesan"],
  lactose: ["milk", "cheese", "butter", "cream", "yogurt", "parmesan"],
  gluten: ["wheat", "barley", "rye", "bread", "pasta", "flour", "soy sauce"],
  wheat: ["wheat", "bread", "pasta", "flour", "soy sauce"],
  sesame: ["sesame", "tahini"],
  soy: ["soy", "tofu", "tamari"],
  walnut: ["walnut"],
  walnuts: ["walnut"],
};

function normalize(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
}

export function findAllergenMatches(ingredients: readonly string[], allergies: readonly string[]) {
  return allergies.filter((allergy) => {
    const terms = ALLERGEN_ALIASES[normalize(allergy)] ?? [allergy.toLowerCase().trim()];
    return ingredients.some((ingredient) => {
      const normalizedIngredient = ingredient.toLowerCase();
      return terms.some((term) => normalizedIngredient.includes(term));
    });
  });
}

const DIETARY_TAG_ALIASES: Record<string, string[]> = {
  vegan: ["vegan"],
  vegetarian: ["vegetarian", "vegan"],
  gluten_free: ["gluten-free"],
  celiac: ["gluten-free"],
  dairy_free: ["dairy-free"],
  lactose_free: ["dairy-free"],
  nut_free: ["nut-free"],
  peanut_free: ["nut-free"],
};

export function recipeMatchesPreferences(
  recipe: (typeof DEMO_RECIPES)[number],
  allergies: readonly string[],
  dietaryRestrictions: readonly string[],
): boolean {
  if (findAllergenMatches(recipe.ingredients, allergies).length > 0) {
    return false;
  }

  const tags = recipe.dietaryTags.map(normalize);
  return dietaryRestrictions.every((restriction) => {
    const normalized = normalize(restriction);
    const supportedTags = DIETARY_TAG_ALIASES[normalized];
    return supportedTags
      ? supportedTags.some((tag) => tags.includes(normalize(tag)))
      : tags.includes(normalized);
  });
}

export function getDemonstrationAnalysis(imageBytes: Buffer, allergies: readonly string[]) {
  const checksum = imageBytes.reduce((sum, byte) => (sum * 31 + byte) >>> 0, 7);
  const sample = DEMO_DISHES[checksum % DEMO_DISHES.length];
  const detectedAllergens = findAllergenMatches(sample.ingredients, allergies);
  const riskLevel = detectedAllergens.length > 0
    ? "DANGER"
    : sample.hiddenRisks.length > 0
      ? "CAUTION"
      : "SAFE";

  const recommendation = detectedAllergens.length > 0
    ? `DEMONSTRATION ONLY: Sample ingredients match your saved allergen(s): ${detectedAllergens.join(", ")}. This result was not produced by image recognition and is not a safety assessment.`
    : `DEMONSTRATION ONLY: No saved allergens matched this sample ingredient list. This does not indicate that the uploaded meal is safe; no image recognition was performed.`;

  return {
    analysisMode: "SIMULATED" as const,
    detectedDish: sample.detectedDish,
    ingredients: [...sample.ingredients],
    riskLevel,
    detectedAllergens,
    hiddenRisks: [...sample.hiddenRisks],
    recommendation,
    culturalContext: sample.culturalContext,
  };
}

export function getRecipeOverlap(
  recipe: (typeof DEMO_RECIPES)[number],
  scanIngredients: readonly string[],
): number {
  const scanned = scanIngredients.map(normalize);
  return recipe.ingredients.reduce(
    (score, ingredient) => score + (scanned.some((item) => item.includes(normalize(ingredient)) || normalize(ingredient).includes(item)) ? 1 : 0),
    0,
  );
}

