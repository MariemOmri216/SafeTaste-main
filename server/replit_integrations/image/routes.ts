import type { Express, Request, Response } from "express";
import { z } from "zod";
import { isAuthenticated } from "../../auth";

const DEMO_IMAGES = [
  "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=1024&h=1024&fit=crop&auto=format&q=85",
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1024&h=1024&fit=crop&auto=format&q=85",
  "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=1024&h=1024&fit=crop&auto=format&q=85",
];

export function registerImageRoutes(app: Express): void {
  app.post("/api/generate-image", isAuthenticated, async (req: Request, res: Response) => {
    const parsed = z.object({ prompt: z.string().trim().min(1).max(500) }).safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "A valid prompt is required." });
    }

    const imageIndex = [...parsed.data.prompt].reduce(
      (sum, character) => (sum + character.charCodeAt(0)) % DEMO_IMAGES.length,
      0,
    );
    return res.json({
      url: DEMO_IMAGES[imageIndex],
      demonstration: true,
      message: "This is a stock demonstration image, not AI-generated content.",
    });
  });
}

