import { pgTable, serial, text, integer, boolean, timestamp, jsonb, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
export * from "./models/chat";

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(), // maps to users.id
  allergies: jsonb("allergies").notNull().$type<string[]>(),
  dietaryRestrictions: jsonb("dietary_restrictions").notNull().$type<string[]>(),
  medicalConditions: jsonb("medical_conditions").notNull().$type<string[]>(),
  severityLevel: text("severity_level").notNull().default("medium"),
  languagePreference: text("language_preference").notNull().default("en"),
});

export type CulturalContext = {
  country?: string;
  originRegion?: string;
  traditionalContext?: string;
  etiquetteNotes?: string;
};

export const scanHistory = pgTable("scan_history", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  imageUrl: text("image_url").notNull(),
  detectedDish: text("detected_dish"),
  ingredients: jsonb("ingredients").$type<string[]>(),
  riskLevel: text("risk_level"),
  detectedAllergens: jsonb("detected_allergens").$type<string[]>(),
  hiddenRisks: jsonb("hidden_risks").$type<string[]>(),
  recommendation: text("recommendation"),
  culturalContext: jsonb("cultural_context").$type<CulturalContext | null>(),
  scannedAt: timestamp("scanned_at").defaultNow(),
});

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  name: text("name").notNull(),
  ingredients: jsonb("ingredients").notNull().$type<string[]>(),
  instructions: text("instructions").notNull(),
  prepTime: text("prep_time"),
  sustainabilityScore: integer("sustainability_score"),
  carbonImpactSaved: text("carbon_impact_saved"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertProfileSchema = createInsertSchema(profiles).omit({ id: true });
export const insertScanHistorySchema = createInsertSchema(scanHistory, {
  culturalContext: z.custom<CulturalContext | null>().optional(),
}).omit({ id: true, scannedAt: true });
export const insertRecipeSchema = createInsertSchema(recipes).omit({ id: true, createdAt: true });

export type Profile = typeof profiles.$inferSelect;
export type InsertProfile = z.infer<typeof insertProfileSchema>;

export type ScanHistory = typeof scanHistory.$inferSelect;
export type InsertScanHistory = z.infer<typeof insertScanHistorySchema>;

export type Recipe = typeof recipes.$inferSelect;
export type InsertRecipe = z.infer<typeof insertRecipeSchema>;
