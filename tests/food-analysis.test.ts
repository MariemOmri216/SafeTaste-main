import assert from "node:assert/strict";
import { test } from "node:test";
import { analyzeFoodPredictions } from "../server/food-analysis";

test("low-confidence predictions stay unidentified and produce no ingredient estimate", () => {
  const result = analyzeFoodPredictions(
    [{ label: "pizza", score: 0.21 }],
    ["wheat"],
  );

  assert.equal(result.detectedDish, null);
  assert.equal(result.confidence, 0.21);
  assert.deepEqual(result.ingredients, []);
  assert.deepEqual(result.potentialAllergyMatches, []);
  assert.equal(result.riskLevel, "UNIDENTIFIED");
  assert.equal(result.recommendation, "No ingredient estimate or allergy comparison was made.");
});

test("unmapped food labels do not invent ingredients or suggest no allergy match", () => {
  const result = analyzeFoodPredictions(
    [{ label: "unknown_dish", score: 0.96 }],
    ["wheat"],
  );

  assert.equal(result.detectedDish, "Unknown Dish");
  assert.deepEqual(result.ingredients, []);
  assert.equal(result.ingredientEstimateSource, null);
  assert.equal(result.riskLevel, "NO_INGREDIENT_ESTIMATE");
  assert.match(result.recommendation, /no allergy comparison was possible/i);
});

test("ingredient estimates produce potential matches and preserve top predictions", () => {
  const result = analyzeFoodPredictions(
    [
      { label: "pizza", score: 0.92 },
      { label: "hamburger", score: 0.04 },
    ],
    ["wheat"],
  );

  assert.equal(result.detectedDish, "Pizza");
  assert.equal(result.riskLevel, "POTENTIAL_ALLERGEN_MATCH");
  assert.deepEqual(result.potentialAllergyMatches, ["wheat"]);
  assert.deepEqual(result.predictions.map(({ label }) => label), ["Pizza", "Hamburger"]);
  assert.match(result.ingredientEstimateSource ?? "", /recipe catalog/);
});
