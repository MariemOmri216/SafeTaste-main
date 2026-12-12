import { findAllergenMatches } from "./demo-data";
import {
  formatFoodLabel,
  getIngredientEstimate,
  INGREDIENT_ESTIMATE_SOURCE,
} from "./food-ingredient-estimates";
import type { FoodPrediction } from "./food-classifier";

export const MIN_FOOD_CONFIDENCE = 0.35;

export function analyzeFoodPredictions(
  predictions: readonly FoodPrediction[],
  allergies: readonly string[],
) {
  const topPredictions = predictions.slice(0, 5).map(({ label, score }) => ({
    label: formatFoodLabel(label),
    score,
  }));
  const topPrediction = predictions[0];
  const confidence = topPrediction?.score ?? null;
  const isIdentified = confidence !== null && confidence >= MIN_FOOD_CONFIDENCE;
  const detectedDish = isIdentified && topPrediction
    ? formatFoodLabel(topPrediction.label)
    : null;
  const estimatedIngredients = detectedDish
    ? getIngredientEstimate(topPrediction.label)
    : undefined;
  const ingredients = estimatedIngredients ? [...estimatedIngredients] : [];
  const potentialAllergyMatches = findAllergenMatches(ingredients, allergies);

  const riskLevel = !detectedDish
    ? "UNIDENTIFIED"
    : !estimatedIngredients
      ? "NO_INGREDIENT_ESTIMATE"
      : potentialAllergyMatches.length > 0
        ? "POTENTIAL_ALLERGEN_MATCH"
        : "NO_POTENTIAL_MATCH";

  const recommendation = riskLevel === "UNIDENTIFIED"
    ? "No ingredient estimate or allergy comparison was made."
    : riskLevel === "NO_INGREDIENT_ESTIMATE"
      ? "A food category was identified, but this app has no ingredient estimate for it. No allergy comparison was possible."
      : riskLevel === "POTENTIAL_ALLERGEN_MATCH"
        ? "One or more saved allergens appear in the typical-ingredient estimate. This is not ingredient confirmation; verify the recipe and cross-contact with the food provider."
        : "No saved allergens matched this catalog estimate. Ingredients may be missing or different; this is not evidence that the food is safe.";

  return {
    analysisMode: "FOOD101_MODEL" as const,
    detectedDish,
    confidence,
    predictions: topPredictions,
    ingredients,
    ingredientEstimateSource: estimatedIngredients
      ? INGREDIENT_ESTIMATE_SOURCE
      : null,
    potentialAllergyMatches,
    riskLevel,
    recommendation,
  };
}
