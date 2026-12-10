import express, { type Express } from "express";
import type { Server } from "http";
import { mkdir, readFile, unlink, writeFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { join, resolve } from "node:path";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { getAIConfigurationError, getOpenAIClient } from "./ai";
import { isAuthenticated } from "./replit_integrations/auth/replitAuth";
import { registerAuthRoutes } from "./replit_integrations/auth/routes";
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
  app: Express
): Promise<Server> {
  // Register integration routes
  registerAuthRoutes(app);
  registerChatRoutes(app);
  registerImageRoutes(app);
  registerAudioRoutes(app);

  app.get(api.profile.get.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json(profile);
  });

  app.post(api.profile.update.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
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
    const userId = req.user.claims.sub;
    const parsedInput = api.scan.analyze.input.safeParse(req.body);
    if (!parsedInput.success) {
      return res.status(400).json({ message: parsedInput.error.issues[0]?.message ?? "Invalid image data." });
    }

    const image = decodeScanImage(parsedInput.data.imageBase64);
    if (!image) {
      return res.status(400).json({ message: "Upload a valid JPEG, PNG, or WebP image smaller than 12 MB." });
    }

    let result: z.infer<typeof api.scan.analyze.responses[200]>;
    try {
      const profile = await storage.getProfile(userId);
      const allergies = profile?.allergies || [];
      const dietary = profile?.dietaryRestrictions || [];
      const response = await getOpenAIClient().chat.completions.create({
        model: "gpt-5.2",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are an AI Food Intelligence platform. Analyze the food image. The user has the following allergies: ${allergies.join(', ')} and dietary restrictions: ${dietary.join(', ')}. Return a JSON object EXACTLY matching this schema: 
            { "detectedDish": "Name of dish", "ingredients": ["ing1", "ing2"], "riskLevel": "SAFE" | "CAUTION" | "DANGER", "detectedAllergens": ["allergen1"], "hiddenRisks": ["hidden risk 1"], "recommendation": "Text recommendation", "culturalContext": { "country": "Country", "originRegion": "Region", "traditionalContext": "Text", "etiquetteNotes": "Text" } }
            Risk level must be DANGER if any allergen is detected, CAUTION if there are hidden risks, SAFE otherwise.`
          },
          {
            role: "user",
            content: [
              { type: "image_url", image_url: { url: `data:${image.contentType};base64,${parsedInput.data.imageBase64}` } }
            ]
          }
        ]
      });
      
      result = api.scan.analyze.responses[200].parse(
        JSON.parse(response.choices[0].message?.content || "{}"),
      );
    } catch (err) {
      console.error(err);
      const configurationError = getAIConfigurationError(err);
      if (configurationError) {
        return res.status(503).json({ message: configurationError });
      }
      return res.status(500).json({ message: "Analysis failed. Please try again." });
    }

    const imageFileName = `${randomUUID()}.${image.extension}`;
    const imagePath = join(scanImageDirectory, imageFileName);
    let imageWritten = false;
    try {
      await mkdir(scanImageDirectory, { recursive: true });
      await writeFile(imagePath, image.buffer, { flag: "wx", mode: 0o600 });
      imageWritten = true;
      await storage.createScanHistory({
        userId,
        imageUrl: imageFileName,
        detectedDish: result.detectedDish,
        ingredients: result.ingredients,
        riskLevel: result.riskLevel,
        detectedAllergens: result.detectedAllergens,
        hiddenRisks: result.hiddenRisks,
        recommendation: result.recommendation,
        culturalContext: result.culturalContext
      });
    } catch (error) {
      if (imageWritten) {
        try {
          await unlink(imagePath);
        } catch (cleanupError) {
          console.error("Unable to remove an unlinked scan image:", cleanupError);
        }
      }
      console.error("Unable to save scan history:", error);
      return res.status(500).json({ message: "Analysis completed, but the scan could not be saved to history." });
    }

    res.json(result);
  });

  app.get(api.scan.history.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const history = await storage.getScanHistory(userId);
    res.json(history);
  });

  app.get("/api/scan/history/:id/image", isAuthenticated, async (req: any, res) => {
    const scanId = Number(req.params.id);
    if (!Number.isSafeInteger(scanId) || scanId <= 0) {
      return res.status(400).json({ message: "Invalid scan ID." });
    }

    const scan = await storage.getScanHistoryItem(req.user.claims.sub, scanId);
    if (!scan || !/^[0-9a-f-]{36}\.(jpg|png|webp)$/i.test(scan.imageUrl)) {
      return res.status(404).json({ message: "Scan photo not found." });
    }

    const extension = scan.imageUrl.slice(scan.imageUrl.lastIndexOf(".") + 1).toLowerCase();
    const contentType = extension === "jpg"
      ? "image/jpeg"
      : extension === "png"
        ? "image/png"
        : "image/webp";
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
    const userId = req.user.claims.sub;
    const recipes = await storage.getRecipes(userId);
    res.json(recipes);
  });

  app.post(api.recipes.generate.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.recipes.generate.input.parse(req.body);
      const profile = await storage.getProfile(userId);
      const allergies = profile?.allergies ?? [];
      const dietaryRestrictions = profile?.dietaryRestrictions ?? [];
      
      const response = await getOpenAIClient().chat.completions.create({
        model: "gpt-5.2",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Generate up to 3 recipe ideas from the available ingredients to prevent food waste. Respect the user's saved allergies and dietary restrictions: never intentionally include a listed allergen or an ingredient that conflicts with a restriction. If there are not enough suitable options, return fewer recipes. Do not claim a recipe is guaranteed safe; ingredient labels and cross-contact must still be checked. Return JSON: { "recipes": [{ "name": "Name", "ingredients": ["ing1"], "instructions": "steps...", "prepTime": "15 mins", "sustainabilityScore": 85, "carbonImpactSaved": "1.2 kg CO2" }] }`
          },
          {
            role: "user",
            content: `Available ingredients: ${input.ingredients.join(", ")}\nSaved allergies: ${allergies.join(", ") || "none listed"}\nDietary restrictions and preferences: ${dietaryRestrictions.join(", ") || "none listed"}`
          }
        ]
      });
      
      const result = JSON.parse(response.choices[0].message?.content || "{}");
      const generatedRecipes = (Array.isArray(result.recipes) ? result.recipes : [])
        .filter((recipe: any) =>
          recipe &&
          typeof recipe.name === "string" &&
          Array.isArray(recipe.ingredients) &&
          recipe.ingredients.every((ingredient: unknown) => typeof ingredient === "string") &&
          typeof recipe.instructions === "string" &&
          !allergies.some((allergen) =>
            recipe.ingredients.some((ingredient: string) =>
              ingredient.toLowerCase().includes(allergen.trim().toLowerCase()),
            ),
          ),
        );
      
      const savedRecipes = [];
      for (const recipe of generatedRecipes) {
        const saved = await storage.createRecipe({
          userId,
          name: recipe.name,
          ingredients: recipe.ingredients,
          instructions: recipe.instructions,
          prepTime: recipe.prepTime,
          sustainabilityScore: recipe.sustainabilityScore,
          carbonImpactSaved: recipe.carbonImpactSaved
        });
        savedRecipes.push(saved);
      }
      
      res.json(savedRecipes);
    } catch (err) {
      console.error(err);
      const configurationError = getAIConfigurationError(err);
      if (configurationError) {
        return res.status(503).json({ message: configurationError });
      }
      res.status(500).json({ message: "Recipe generation failed" });
    }
  });

  return httpServer;
}
