export const DEMO_DISHES = [
  {
    detectedDish: "Chickpea and tahini grain bowl",
    ingredients: ["Chickpeas", "Quinoa", "Cucumber", "Tomato", "Tahini", "Lemon"],
    hiddenRisks: ["Packaged tahini and prepared grains may have unlisted cross-contact."],
    culturalContext: {
      country: "Demonstration sample",
      originRegion: "Mediterranean-inspired",
      traditionalContext: "A sample combination inspired by grain bowls and hummus-style flavors.",
      etiquetteNotes: "This description is sample content, not image recognition.",
    },
  },
  {
    detectedDish: "Vegetable pesto pasta",
    ingredients: ["Wheat pasta", "Basil pesto", "Parmesan", "Pine nuts", "Cherry tomatoes"],
    hiddenRisks: ["Prepared pesto may contain additional ingredients or be made around other allergens."],
    culturalContext: {
      country: "Demonstration sample",
      originRegion: "Italian-inspired",
      traditionalContext: "A sample pasta combination with basil pesto and vegetables.",
      etiquetteNotes: "This description is sample content, not image recognition.",
    },
  },
  {
    detectedDish: "Avocado vegetable sushi rolls",
    ingredients: ["Sushi rice", "Nori", "Avocado", "Cucumber", "Soy sauce"],
    hiddenRisks: ["Soy sauce may contain wheat; preparation surfaces may be shared."],
    culturalContext: {
      country: "Demonstration sample",
      originRegion: "Japanese-inspired",
      traditionalContext: "A sample vegetable sushi roll combination.",
      etiquetteNotes: "This description is sample content, not image recognition.",
    },
  },
  {
    detectedDish: "Apple walnut oatmeal",
    ingredients: ["Oats", "Apple", "Walnuts", "Cinnamon", "Milk"],
    hiddenRisks: ["Oats can have cross-contact with gluten-containing grains."],
    culturalContext: {
      country: "Demonstration sample",
      originRegion: "Breakfast bowl",
      traditionalContext: "A sample oatmeal combination with fruit and nuts.",
      etiquetteNotes: "This description is sample content, not image recognition.",
    },
  },
] as const;

export const DEMO_RECIPES = [
  {
    name: "Chickpea and lemon quinoa bowl",
    ingredients: ["Chickpeas", "Quinoa", "Cucumber", "Tomato", "Lemon", "Parsley"],
    instructions: "Warm the chickpeas and quinoa. Serve with chopped cucumber, tomato, parsley, and lemon dressing. Check every ingredient label and preparation surface.",
    prepTime: "20 min",
    dietaryTags: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
  },
  {
    name: "Garden vegetable pesto pasta",
    ingredients: ["Wheat pasta", "Basil pesto", "Parmesan", "Cherry tomatoes", "Spinach"],
    instructions: "Cook the pasta according to its package. Fold through pesto, tomatoes, and spinach, then finish with Parmesan. Verify pesto ingredients and allergen labels.",
    prepTime: "25 min",
    dietaryTags: ["vegetarian"],
  },
  {
    name: "Black bean and avocado tacos",
    ingredients: ["Corn tortillas", "Black beans", "Avocado", "Cabbage", "Lime", "Cilantro"],
    instructions: "Warm the beans and corn tortillas. Fill with sliced avocado and cabbage, then add lime and cilantro. Check labels and cross-contact before serving.",
    prepTime: "20 min",
    dietaryTags: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
  },
  {
    name: "Tofu and vegetable rice bowl",
    ingredients: ["Tofu", "Rice", "Broccoli", "Carrot", "Tamari", "Sesame oil"],
    instructions: "Cook the rice. Pan-sear cubed tofu, broccoli, and carrot; serve together with tamari. Confirm that tamari is gluten-free and check for soy and sesame allergens.",
    prepTime: "30 min",
    dietaryTags: ["vegan", "vegetarian", "dairy-free"],
  },
  {
    name: "Apple cinnamon oat bowl",
    ingredients: ["Oats", "Apple", "Cinnamon", "Oat milk", "Pumpkin seeds"],
    instructions: "Simmer oats with oat milk and cinnamon. Top with diced apple and pumpkin seeds. Use certified gluten-free oats if needed and check package labels.",
    prepTime: "15 min",
    dietaryTags: ["vegan", "vegetarian", "dairy-free", "nut-free"],
  },
  {
    name: "Roasted vegetable and quinoa plate",
    ingredients: ["Quinoa", "Zucchini", "Bell pepper", "Red onion", "Olive oil", "Lemon"],
    instructions: "Roast chopped vegetables with olive oil until tender. Serve over cooked quinoa with lemon. Verify seasonings and ingredients for your needs.",
    prepTime: "35 min",
    dietaryTags: ["vegan", "vegetarian", "gluten-free", "dairy-free", "nut-free"],
  },
] as const;
