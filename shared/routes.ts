import { z } from 'zod';
import { insertProfileSchema, profiles, scanHistory, recipes } from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

export const api = {
  profile: {
    get: {
      method: 'GET' as const,
      path: '/api/profile' as const,
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'POST' as const,
      path: '/api/profile' as const,
      input: insertProfileSchema.omit({ userId: true }).partial(),
      responses: {
        200: z.custom<typeof profiles.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  scan: {
    analyze: {
      method: 'POST' as const,
      path: '/api/scan/analyze' as const,
      input: z.object({ imageBase64: z.string() }),
      responses: {
        200: z.object({
          detectedDish: z.string(),
          ingredients: z.array(z.string()),
          riskLevel: z.enum(['SAFE', 'CAUTION', 'DANGER']),
          detectedAllergens: z.array(z.string()),
          hiddenRisks: z.array(z.string()),
          recommendation: z.string(),
          culturalContext: z.object({
            country: z.string().optional(),
            originRegion: z.string().optional(),
            traditionalContext: z.string().optional(),
            etiquetteNotes: z.string().optional(),
          }).optional(),
        }),
      }
    },
    history: {
      method: 'GET' as const,
      path: '/api/scan/history' as const,
      responses: {
        200: z.array(z.custom<typeof scanHistory.$inferSelect>()),
      }
    }
  },
  recipes: {
    generate: {
      method: 'POST' as const,
      path: '/api/recipes/generate' as const,
      input: z.object({ ingredients: z.array(z.string()) }),
      responses: {
        200: z.array(z.custom<typeof recipes.$inferSelect>()),
      }
    },
    list: {
      method: 'GET' as const,
      path: '/api/recipes' as const,
      responses: {
        200: z.array(z.custom<typeof recipes.$inferSelect>()),
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
