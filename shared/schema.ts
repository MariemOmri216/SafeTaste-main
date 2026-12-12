import { pgTable, serial, text, integer, timestamp, jsonb, varchar, index, uniqueIndex, boolean, customType, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { users } from "./models/auth";

export * from "./models/auth";
export * from "./models/chat";

export const profiles = pgTable("profiles", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  allergies: jsonb("allergies").notNull().$type<string[]>(),
  dietaryRestrictions: jsonb("dietary_restrictions").notNull().$type<string[]>(),
  medicalConditions: jsonb("medical_conditions").notNull().$type<string[]>(),
  severityLevel: text("severity_level").notNull().default("medium"),
  languagePreference: text("language_preference").notNull().default("en"),
}, (table) => [uniqueIndex("profiles_user_id_unique").on(table.userId)]);

const bytea = customType<{ data: Buffer; driverData: Buffer }>({
  dataType: () => "bytea",
});

export type CulturalContext = {
  country?: string;
  originRegion?: string;
  traditionalContext?: string;
  etiquetteNotes?: string;
};

export type FoodPrediction = {
  label: string;
  score: number;
};

export const scanHistory = pgTable("scan_history", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  imageUrl: text("image_url").notNull(),
  imageData: bytea("image_data"),
  isSimulated: boolean("is_simulated").notNull().default(false),
  detectedDish: text("detected_dish"),
  confidence: real("confidence"),
  topPredictions: jsonb("top_predictions").$type<FoodPrediction[]>(),
  ingredients: jsonb("ingredients").$type<string[]>(),
  ingredientEstimateSource: text("ingredient_estimate_source"),
  riskLevel: text("risk_level"),
  detectedAllergens: jsonb("detected_allergens").$type<string[]>(),
  hiddenRisks: jsonb("hidden_risks").$type<string[]>(),
  recommendation: text("recommendation"),
  culturalContext: jsonb("cultural_context").$type<CulturalContext | null>(),
  scannedAt: timestamp("scanned_at").defaultNow(),
}, (table) => [index("scan_history_user_id_idx").on(table.userId)]);

export const recipes = pgTable("recipes", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  ingredients: jsonb("ingredients").notNull().$type<string[]>(),
  instructions: text("instructions").notNull(),
  prepTime: text("prep_time"),
  sustainabilityScore: integer("sustainability_score"),
  carbonImpactSaved: text("carbon_impact_saved"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => [index("recipes_user_id_idx").on(table.userId)]);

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
