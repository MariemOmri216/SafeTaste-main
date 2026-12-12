import type { Express, Request, Response } from "express";
import { getAIConfigurationError, getOpenAIClient } from "../../ai";
import { isAuthenticated } from "../../auth";

export function registerImageRoutes(app: Express): void {
  app.post("/api/generate-image", isAuthenticated, async (req: Request, res: Response) => {
    try {
      const { prompt, size = "1024x1024" } = req.body;

      if (!prompt) {
        return res.status(400).json({ error: "Prompt is required" });
      }

      const response = await getOpenAIClient().images.generate({
        model: "gpt-image-1",
        prompt,
        n: 1,
        size: size as "1024x1024" | "512x512" | "256x256",
      });

      const imageData = response.data?.[0];
      if (!imageData) {
        return res.status(502).json({ error: "AI provider returned no image" });
      }
      res.json({
        url: imageData.url,
        b64_json: imageData.b64_json,
      });
    } catch (error) {
      console.error("Error generating image:", error);
      const configurationError = getAIConfigurationError(error);
      if (configurationError) {
        return res.status(503).json({ error: configurationError });
      }
      res.status(500).json({ error: "Failed to generate image" });
    }
  });
}

