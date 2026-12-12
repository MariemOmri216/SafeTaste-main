import type { Express, RequestHandler } from "express";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { randomBytes } from "node:crypto";
import { pool } from "./db";

declare module "express-session" {
  interface SessionData {
    userId?: string;
  }
}

export const sessionCookieName = "safetaste.sid";

export function setupAuth(app: Express): void {
  const isProduction = process.env.NODE_ENV === "production";
  const configuredSecret = process.env.SESSION_SECRET;

  if (isProduction && (!configuredSecret || configuredSecret.length < 32)) {
    throw new Error("SESSION_SECRET must contain at least 32 characters in production.");
  }

  if (isProduction) {
    app.set("trust proxy", 1);
  }

  const PgSessionStore = connectPg(session);
  const sessionStore = new PgSessionStore({
    pool,
    tableName: "sessions",
    createTableIfMissing: true,
    ttl: 7 * 24 * 60 * 60,
  });

  app.use(
    session({
      name: sessionCookieName,
      secret: configuredSecret || randomBytes(32).toString("hex"),
      store: sessionStore,
      resave: false,
      saveUninitialized: false,
      proxy: isProduction,
      cookie: {
        httpOnly: true,
        secure: isProduction,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60 * 1000,
      },
    }),
  );
}

export const isAuthenticated: RequestHandler = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
};
