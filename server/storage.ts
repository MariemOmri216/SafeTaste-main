import { db } from "./db";
import { profiles, scanHistory, recipes, type InsertProfile, type InsertScanHistory, type InsertRecipe } from "@shared/schema";
import { and, eq, desc } from "drizzle-orm";

export interface IStorage {
  getProfile(userId: string): Promise<typeof profiles.$inferSelect | undefined>;
  upsertProfile(userId: string, profile: Partial<InsertProfile>): Promise<typeof profiles.$inferSelect>;
  
  getScanHistory(userId: string): Promise<(typeof scanHistory.$inferSelect)[]>;
  getScanHistoryItem(userId: string, scanId: number): Promise<typeof scanHistory.$inferSelect | undefined>;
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
    return db.select().from(scanHistory).where(eq(scanHistory.userId, userId)).orderBy(desc(scanHistory.scannedAt));
  }

  async getScanHistoryItem(userId: string, scanId: number) {
    const [scan] = await db
      .select()
      .from(scanHistory)
      .where(and(eq(scanHistory.userId, userId), eq(scanHistory.id, scanId)));
    return scan;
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
