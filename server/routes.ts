import express, { type Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { getAIConfigurationError, getOpenAIClient } from "./ai";
import { isAuthenticated } from "./replit_integrations/auth/replitAuth";
import { registerAuthRoutes } from "./replit_integrations/auth/routes";
import { registerChatRoutes } from "./replit_integrations/chat/routes";
import { registerImageRoutes } from "./replit_integrations/image/routes";
import { registerAudioRoutes } from "./replit_integrations/audio/routes";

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

  // Increase body size limit for base64 images is already handled globally or via specific middleware
  app.post(api.scan.analyze.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const profile = await storage.getProfile(userId);
    const allergies = profile?.allergies || [];
    const dietary = profile?.dietaryRestrictions || [];
    
    try {
      const input = api.scan.analyze.input.parse(req.body);
      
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
              { type: "image_url", image_url: { url: `data:image/jpeg;base64,${input.imageBase64}` } }
            ]
          }
        ]
      });
      
      const result = JSON.parse(response.choices[0].message?.content || "{}");
      
      await storage.createScanHistory({
        userId,
        imageUrl: "scanned_image_placeholder", // Do not save full base64 in DB
        detectedDish: result.detectedDish,
        ingredients: result.ingredients,
        riskLevel: result.riskLevel,
        detectedAllergens: result.detectedAllergens,
        hiddenRisks: result.hiddenRisks,
        recommendation: result.recommendation,
        culturalContext: result.culturalContext
      });

      res.json(result);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      console.error(err);
      const configurationError = getAIConfigurationError(err);
      if (configurationError) {
        return res.status(503).json({ message: configurationError });
      }
      res.status(500).json({ message: "Analysis failed" });
    }
  });

  app.get(api.scan.history.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const history = await storage.getScanHistory(userId);
    res.json(history);
  });

  app.post(api.recipes.generate.path, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    try {
      const input = api.recipes.generate.input.parse(req.body);
      
      const response = await getOpenAIClient().chat.completions.create({
        model: "gpt-5.2",
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `Generate 3 recipe objects from these ingredients to prevent food waste. Return JSON: { "recipes": [{ "name": "Name", "ingredients": ["ing1"], "instructions": "steps...", "prepTime": "15 mins", "sustainabilityScore": 85, "carbonImpactSaved": "1.2 kg CO2" }] }`
          },
          {
            role: "user",
            content: `Ingredients: ${input.ingredients.join(', ')}`
          }
        ]
      });
      
      const result = JSON.parse(response.choices[0].message?.content || "{}");
      const generatedRecipes = result.recipes || [];
      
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
