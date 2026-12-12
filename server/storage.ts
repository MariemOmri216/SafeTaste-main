import { db } from "./db";
import { profiles, scanHistory, recipes, type InsertProfile, type InsertScanHistory, type InsertRecipe } from "@shared/schema";
import { and, eq, desc } from "drizzle-orm";

type ScanHistorySummary = Omit<typeof scanHistory.$inferSelect, "imageData" | "topPredictions">;

export interface IStorage {
  getProfile(userId: string): Promise<typeof profiles.$inferSelect | undefined>;
  upsertProfile(userId: string, profile: Partial<InsertProfile>): Promise<typeof profiles.$inferSelect>;
  
  getScanHistory(userId: string): Promise<ScanHistorySummary[]>;
  getScanHistoryItem(userId: string, scanId: number): Promise<ScanHistorySummary | undefined>;
  createScanHistory(scan: InsertScanHistory): Promise<typeof scanHistory.$inferSelect>;
  
  getRecipes(userId: string): Promise<(typeof recipes.$inferSelect)[]>;
  createRecipe(recipe: InsertRecipe): Promise<typeof recipes.$inferSelect>;
}

export class DatabaseStorage implements IStorage {
  async getProfile(userId: string) {
    const [profile] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    return profile;
  }

  async upsertProfile(userId: string, data: Partial<InsertProfile>) {
    const [existing] = await db.select().from(profiles).where(eq(profiles.userId, userId));
    if (existing) {
      const [updated] = await db.update(profiles)
        .set({ ...data })
        .where(eq(profiles.userId, userId))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(profiles).values({
        userId,
        allergies: data.allergies || [],
        dietaryRestrictions: data.dietaryRestrictions || [],
        medicalConditions: data.medicalConditions || [],
        severityLevel: data.severityLevel || "medium",
        languagePreference: data.languagePreference || "en",
      }).returning();
      return created;
    }
  }

  async getScanHistory(userId: string) {
    return db
      .select({
        id: scanHistory.id,
        userId: scanHistory.userId,
        imageUrl: scanHistory.imageUrl,
        isSimulated: scanHistory.isSimulated,
        detectedDish: scanHistory.detectedDish,
        confidence: scanHistory.confidence,
        ingredients: scanHistory.ingredients,
        ingredientEstimateSource: scanHistory.ingredientEstimateSource,
        riskLevel: scanHistory.riskLevel,
        detectedAllergens: scanHistory.detectedAllergens,
        hiddenRisks: scanHistory.hiddenRisks,
        recommendation: scanHistory.recommendation,
        culturalContext: scanHistory.culturalContext,
        scannedAt: scanHistory.scannedAt,
      })
      .from(scanHistory)
      .where(eq(scanHistory.userId, userId))
      .orderBy(desc(scanHistory.scannedAt));
  }

  async getScanHistoryItem(userId: string, scanId: number) {
    const [scan] = await db
      .select({
        id: scanHistory.id,
        userId: scanHistory.userId,
        imageUrl: scanHistory.imageUrl,
        isSimulated: scanHistory.isSimulated,
        detectedDish: scanHistory.detectedDish,
        confidence: scanHistory.confidence,
        ingredients: scanHistory.ingredients,
        ingredientEstimateSource: scanHistory.ingredientEstimateSource,
        riskLevel: scanHistory.riskLevel,
        detectedAllergens: scanHistory.detectedAllergens,
        hiddenRisks: scanHistory.hiddenRisks,
        recommendation: scanHistory.recommendation,
        culturalContext: scanHistory.culturalContext,
        scannedAt: scanHistory.scannedAt,
      })
      .from(scanHistory)
      .where(and(eq(scanHistory.userId, userId), eq(scanHistory.id, scanId)));
    return scan;
  }

  async getScanImage(userId: string, scanId: number) {
    const [image] = await db
      .select({
        imageUrl: scanHistory.imageUrl,
        imageData: scanHistory.imageData,
      })
      .from(scanHistory)
      .where(and(eq(scanHistory.userId, userId), eq(scanHistory.id, scanId)));
    return image;
  }

  async createScanHistory(scan: InsertScanHistory) {
    const [created] = await db.insert(scanHistory).values(scan).returning();
    return created;
  }

  async getRecipes(userId: string) {
    return db.select().from(recipes).where(eq(recipes.userId, userId)).orderBy(desc(recipes.createdAt));
  }

  async createRecipe(recipe: InsertRecipe) {
    const [created] = await db.insert(recipes).values(recipe).returning();
    return created;
  }
}

export const storage = new DatabaseStorage();
