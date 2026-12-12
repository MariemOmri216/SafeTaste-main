import { z } from 'zod';
import { insertProfileSchema, profiles, scanHistory, recipes, users } from './schema';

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
  auth: {
    user: {
      method: 'GET' as const,
      path: '/api/auth/user' as const,
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        401: errorSchemas.unauthorized,
      },
    },
    login: {
      method: 'POST' as const,
      path: '/api/auth/login' as const,
      input: z.object({
        email: z.string().trim().email().max(254),
        password: z.string().min(1).max(128),
      }),
      responses: {
        200: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    register: {
      method: 'POST' as const,
      path: '/api/auth/register' as const,
      input: z.object({
        email: z.string().trim().email().max(254),
        password: z.string().min(12).max(128),
        firstName: z.string().trim().min(1).max(60),
        lastName: z.string().trim().min(1).max(60),
      }).refine(
        ({ password }) => new TextEncoder().encode(password).length <= 72,
        { message: "Password must be at most 72 UTF-8 bytes.", path: ["password"] },
      ),
      responses: {
        201: z.custom<typeof users.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.validation,
      },
    },
    logout: {
      method: 'POST' as const,
      path: '/api/auth/logout' as const,
    },
  },
  scan: {
    analyze: {
      method: 'POST' as const,
      path: '/api/scan/analyze' as const,
      input: z.object({ imageBase64: z.string().min(1).max(16_777_216) }),
      responses: {
        200: z.object({
          analysisMode: z.literal("SIMULATED"),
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
      input: z.object({ ingredients: z.array(z.string().trim().min(1).max(100)).min(1).max(50) }),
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
