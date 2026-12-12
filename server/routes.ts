import express, { type Express } from "express";
import type { Server } from "http";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join, resolve } from "node:path";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { DEMO_RECIPES } from "@shared/demo-data";
import { getRecipeOverlap, recipeMatchesPreferences } from "./demo-data";
import { analyzeFoodPredictions } from "./food-analysis";
import { classifyFoodImage, type FoodPrediction } from "./food-classifier";
import { isAuthenticated } from "./auth";
import { registerAuthRoutes } from "./auth-routes";
import { registerChatRoutes } from "./replit_integrations/chat/routes";
import { registerImageRoutes } from "./replit_integrations/image/routes";
import { registerAudioRoutes } from "./replit_integrations/audio/routes";

const scanImageDirectory = resolve(
  process.env.SCAN_IMAGE_DIR ?? join(process.cwd(), ".local-db", "scan-images"),
);
const MAX_SCAN_IMAGE_BYTES = 12 * 1024 * 1024;

function decodeScanImage(base64: string) {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
    return null;
  }
  const buffer = Buffer.from(base64, "base64");
  if (buffer.length === 0 || buffer.length > MAX_SCAN_IMAGE_BYTES) {
    return null;
  }

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { buffer, extension: "jpg", contentType: "image/jpeg" };
  }
  if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return { buffer, extension: "png", contentType: "image/png" };
  }
  if (buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP") {
    return { buffer, extension: "webp", contentType: "image/webp" };
  }
  return null;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
  runFoodClassifier: (imageBytes: Buffer) => Promise<FoodPrediction[]> = classifyFoodImage,
): Promise<Server> {
  // Register integration routes
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerAudioRoutes(app);

  app.get(api.profile.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.session.userId!;
    const profile = await storage.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  });

  app.post(api.profile.update.path, isAuthenticated, async (req: any, res) => {
    const userId = req.session.userId!;
    try {
      const input = api.profile.update.input.parse(req.body);
      const profile = await storage.upsertProfile(userId, input);
      res.json(profile);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.post(api.scan.analyze.path, isAuthenticated, async (req: any, res) => {
    const userId = req.session.userId!;
    const parsedInput = api.scan.analyze.input.safeParse(req.body);
    if (!parsedInput.success) {
      return res.status(400).json({ message: parsedInput.error.issues[0]?.message ?? "Invalid image data." });
    }

    const image = decodeScanImage(parsedInput.data.imageBase64);
    if (!image) {
      return res.status(400).json({ message: "Upload a valid JPEG, PNG, or WebP image smaller than 12 MB." });
    }

    let predictions: FoodPrediction[];
    try {
      predictions = await runFoodClassifier(image.buffer);
    } catch (error) {
      console.error("Food image classification failed:", error);
      return res.status(503).json({
        message: "Food classification is temporarily unavailable. Please try again later.",
      });
    }

    const profile = await storage.getProfile(userId);
    const analysis = analyzeFoodPredictions(predictions, profile?.allergies ?? []);
    const result = api.scan.analyze.responses[200].parse({
      detectedDish: analysis.detectedDish,
      confidence: analysis.detectedDish ? analysis.confidence : null,
      ingredients: analysis.ingredients,
      ingredientEstimateSource: analysis.ingredientEstimateSource,
      potentialAllergyMatches: analysis.potentialAllergyMatches,
      riskLevel: analysis.riskLevel,
      recommendation: analysis.recommendation,
    });
    const imageFileName = `${randomUUID()}.${image.extension}`;
    try {
      await storage.createScanHistory({
        userId,
        imageUrl: imageFileName,
        imageData: image.buffer,
        isSimulated: false,
        detectedDish: result.detectedDish,
        confidence: analysis.confidence,
        topPredictions: analysis.predictions,
        ingredients: result.ingredients,
        ingredientEstimateSource: result.ingredientEstimateSource,
        riskLevel: result.riskLevel,
        detectedAllergens: result.potentialAllergyMatches,
        recommendation: result.recommendation,
      });
    } catch (error) {
      console.error("Unable to save scan history:", error);
      return res.status(500).json({ message: "Analysis completed, but the scan could not be saved to history." });
    }

    res.json(result);
  });

  app.get(api.scan.history.path, isAuthenticated, async (req: any, res) => {
    const userId = req.session.userId!;
    const history = await storage.getScanHistory(userId);
    res.json(history);
  });

  app.get("/api/scan/history/:id/image", isAuthenticated, async (req: any, res) => {
    const scanId = Number(req.params.id);
    if (!Number.isSafeInteger(scanId) || scanId <= 0) {
      return res.status(400).json({ message: "Invalid scan ID." });
    }

    const scan = await storage.getScanImage(req.session.userId!, scanId);
    if (!scan || !/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(scan.imageUrl)) {
      return res.status(404).json({ message: "Scan photo not found." });
    }

    const extension = scan.imageUrl.slice(scan.imageUrl.lastIndexOf(".") + 1).toLowerCase();
    const contentType = extension === "jpg"
      ? "image/jpeg"
      : extension === "png"
        ? "image/png"
        : "image/webp";
    if (scan.imageData) {
      res.setHeader("Content-Type", contentType);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "private, no-store");
      return res.send(scan.imageData);
    }

    try {
      const imageBuffer = await readFile(join(scanImageDirectory, scan.imageUrl));
      res.setHeader("Content-Type", contentType);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "private, no-store");
      return res.send(imageBuffer);
    } catch (error) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT") {
        return res.status(404).json({ message: "Scan photo is no longer available." });
      }
      throw error;
    }
  });

  app.get(api.recipes.list.path, isAuthenticated, async (req: any, res) => {
    const userId = req.session.userId!;
    const recipes = await storage.getRecipes(userId);
    res.json(recipes);
  });

  app.post(api.recipes.generate.path, isAuthenticated, async (req: any, res) => {
    const userId = req.session.userId!;
    try {
      const input = api.recipes.generate.input.safeParse(req.body);
      if (!input.success) {
        return res.status(400).json({
          message: input.error.issues[0]?.message ?? "Invalid recipe ingredients.",
        });
      }

      const profile = await storage.getProfile(userId);
      const allergies = profile?.allergies ?? [];
      const dietaryRestrictions = profile?.dietaryRestrictions ?? [];

      const candidates = DEMO_RECIPES
        .filter((recipe) => recipeMatchesPreferences(
          recipe,
          allergies,
          dietaryRestrictions,
        ))
        .map((recipe) => ({
          recipe,
          overlap: getRecipeOverlap(recipe, input.data.ingredients),
        }))
        .sort((left, right) => right.overlap - left.overlap)
        .slice(0, 3);

      const savedRecipes = [];
      const existingRecipes = await storage.getRecipes(userId);
      for (const { recipe } of candidates) {
        const existing = existingRecipes.find(
          (saved) => saved.name.toLowerCase() === recipe.name.toLowerCase(),
        );
        if (existing) {
          savedRecipes.push(existing);
          continue;
        }

        const saved = await storage.createRecipe({
          userId,
          name: recipe.name,
          ingredients: [...recipe.ingredients],
          instructions: recipe.instructions,
          prepTime: recipe.prepTime,
          sustainabilityScore: null,
          carbonImpactSaved: null,
        });
        savedRecipes.push(saved);
      }

      res.json(savedRecipes);
    } catch (error) {
      console.error("Unable to save demonstration recipes:", error);
      res.status(500).json({ message: "Recipe suggestions could not be saved." });
    }
  });

  return httpServer;
}
