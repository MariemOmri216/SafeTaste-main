import type { Express, Request, Response, NextFunction } from "express";
import passport from "passport";
import { api } from "@shared/routes";
import { authStorage } from "./storage";
import { hashPassword } from "./passwords";
import { isAuthenticated, isLocalDevelopment } from "./replitAuth";

// Register auth-specific routes
export function registerAuthRoutes(app: Express): void {
  if (isLocalDevelopment) {
    app.post(api.auth.register.path, async (req: Request, res: Response, next: NextFunction) => {
      const parsed = api.auth.register.input.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.issues[0]?.message ?? "Invalid registration details.",
          field: parsed.error.issues[0]?.path.join("."),
        });
      }

      try {
        const account = await authStorage.createLocalAccount({
          ...parsed.data,
          email: parsed.data.email.toLowerCase(),
          passwordHash: await hashPassword(parsed.data.password),
        });

        req.login(account, (error) => {
          if (error) {
            return next(error);
          }
          return res.status(201).json(account);
        });
      } catch (error) {
        if (error instanceof Error && error.message === "EMAIL_IN_USE") {
          return res.status(409).json({
            message: "An account with this email already exists.",
            field: "email",
          });
        }
        return next(error);
      }
    });

    app.post(api.auth.login.path, (req: Request, res: Response, next: NextFunction) => {
      const parsed = api.auth.login.input.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({
          message: parsed.error.issues[0]?.message ?? "Enter a valid email and password.",
          field: parsed.error.issues[0]?.path.join("."),
        });
      }

      req.body.email = parsed.data.email.trim().toLowerCase();
      return passport.authenticate("local", (error: Error | null, user: Express.User | false) => {
        if (error) {
          return next(error);
        }
        if (!user) {
          return res.status(401).json({ message: "Email or password is incorrect." });
        }

        return req.login(user, (loginError) => {
          if (loginError) {
            return next(loginError);
          }
          const userId = (user as Express.User & { id: string }).id;
          return authStorage.getUser(userId)
            .then((account) => res.json(account))
            .catch(next);
        });
      })(req, res, next);
    });

    app.get("/api/logout", (req: Request, res: Response, next: NextFunction) => {
      req.logout((error) => {
        if (error) {
          return next(error);
        }
        res.clearCookie("connect.sid");
        return res.redirect("/landing");
      });
    });
  }

  // Get current authenticated user
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await authStorage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "Account not found." });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });
}
