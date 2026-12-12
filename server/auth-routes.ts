import type { Express, Request, Response } from "express";
import { rateLimit } from "express-rate-limit";
import { api } from "@shared/routes";
import { authStorage, DuplicateEmailError } from "./auth-storage";
import { isAuthenticated, sessionCookieName } from "./auth";
import { hashPassword, verifyPassword } from "./auth/passwords";

const registrationLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many registration attempts. Please try again later." },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many login attempts. Please try again later." },
});

function regenerateSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

function saveSession(req: Request): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.save((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
  });
}

function respondWithValidationError(res: Response, error: {
  issues: Array<{ message: string; path: PropertyKey[] }>;
}) {
  const issue = error.issues[0];
  return res.status(400).json({
    message: issue?.message ?? "Invalid authentication details.",
    field: issue?.path.join("."),
  });
}

export function registerAuthRoutes(app: Express): void {
  app.post(api.auth.register.path, registrationLimiter, async (req, res) => {
    const parsed = api.auth.register.input.safeParse(req.body);
    if (!parsed.success) {
      return respondWithValidationError(res, parsed.error);
    }

    try {
      const email = parsed.data.email.toLowerCase();
      const passwordHash = await hashPassword(parsed.data.password);
      const user = await authStorage.createUserWithPassword({
        email,
        firstName: parsed.data.firstName,
        lastName: parsed.data.lastName,
        passwordHash,
      });

      await regenerateSession(req);
      req.session.userId = user.id;
      await saveSession(req);
      return res.status(201).json(user);
    } catch (error) {
      if (error instanceof DuplicateEmailError) {
        return res.status(409).json({ message: error.message, field: "email" });
      }
      console.error(
        `Unable to register account (${error instanceof Error ? error.name : "UnknownError"}).`,
      );
      return res.status(500).json({ message: "Unable to create account." });
    }
  });

  app.post(api.auth.login.path, loginLimiter, async (req, res) => {
    const parsed = api.auth.login.input.safeParse(req.body);
    if (!parsed.success) {
      return respondWithValidationError(res, parsed.error);
    }

    try {
      const account = await authStorage.findUserWithPassword(
        parsed.data.email.toLowerCase(),
      );
      if (!account) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      const verification = await verifyPassword(
        parsed.data.password,
        account.passwordHash,
      );
      if (!verification.valid) {
        return res.status(401).json({ message: "Invalid email or password." });
      }

      if (verification.needsRehash) {
        const upgradedHash = await hashPassword(parsed.data.password);
        await authStorage.updatePasswordHash(account.user.id, upgradedHash);
      }

      await regenerateSession(req);
      req.session.userId = account.user.id;
      await saveSession(req);
      return res.json(account.user);
    } catch (error) {
      console.error(
        `Unable to authenticate account (${error instanceof Error ? error.name : "UnknownError"}).`,
      );
      return res.status(500).json({ message: "Unable to sign in." });
    }
  });

  app.post(api.auth.logout.path, (req, res, next) => {
    req.session.destroy((error) => {
      if (error) {
        return next(error);
      }
      res.clearCookie(sessionCookieName, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
      });
      return res.status(204).end();
    });
  });

  app.get(api.auth.user.path, isAuthenticated, async (req, res) => {
    try {
      const user = await authStorage.getUserById(req.session.userId!);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }
      return res.json(user);
    } catch (error) {
      console.error(
        `Unable to fetch authenticated user (${error instanceof Error ? error.name : "UnknownError"}).`,
      );
      return res.status(500).json({ message: "Unable to fetch account." });
    }
  });
}
