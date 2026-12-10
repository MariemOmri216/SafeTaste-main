import { localCredentials, users, type User, type UpsertUser } from "@shared/models/auth";
import { db } from "../../db";
import { eq } from "drizzle-orm";

// Interface for auth storage operations
// (IMPORTANT) These user operations are mandatory for Replit Auth.
export interface IAuthStorage {
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getLocalAccountByEmail(email: string): Promise<(User & { passwordHash: string }) | undefined>;
  createLocalAccount(data: {
    email: string;
    firstName: string;
    lastName: string;
    passwordHash: string;
  }): Promise<User>;
}

class AuthStorage implements IAuthStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getLocalAccountByEmail(email: string) {
    const [account] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
        passwordHash: localCredentials.passwordHash,
      })
      .from(users)
      .innerJoin(localCredentials, eq(localCredentials.userId, users.id))
      .where(eq(users.email, email));
    return account;
  }

  async createLocalAccount(data: {
    email: string;
    firstName: string;
    lastName: string;
    passwordHash: string;
  }): Promise<User> {
    return db.transaction(async (tx) => {
      const [existingEmail] = await tx
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, data.email));
      if (existingEmail) {
        throw new Error("EMAIL_IN_USE");
      }

      const [existingLocalAccount] = await tx
        .select({ userId: localCredentials.userId })
        .from(localCredentials)
        .limit(1);
      const [legacyUser] = existingLocalAccount
        ? []
        : await tx.select({ id: users.id }).from(users).where(eq(users.id, "local-dev-user"));
      const userValues: UpsertUser = {
        ...(existingLocalAccount ? {} : { id: legacyUser?.id ?? "local-dev-user" }),
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        profileImageUrl: null,
      };

      const [user] = await tx
        .insert(users)
        .values(userValues)
        .onConflictDoUpdate({
          target: users.id,
          set: {
            email: data.email,
            firstName: data.firstName,
            lastName: data.lastName,
            profileImageUrl: null,
            updatedAt: new Date(),
          },
        })
        .returning();

      await tx.insert(localCredentials).values({
        userId: user.id,
        passwordHash: data.passwordHash,
      });
      return user;
    });
  }
}

export const authStorage = new AuthStorage();
