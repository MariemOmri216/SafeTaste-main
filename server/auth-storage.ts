import { eq, sql } from "drizzle-orm";
import { userCredentials, users, type User } from "@shared/models/auth";
import { db } from "./db";

const publicUserColumns = {
  id: users.id,
  email: users.email,
  firstName: users.firstName,
  lastName: users.lastName,
  profileImageUrl: users.profileImageUrl,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

export type PublicUser = Pick<
  User,
  "id" | "email" | "firstName" | "lastName" | "profileImageUrl" | "createdAt" | "updatedAt"
>;

export class DuplicateEmailError extends Error {
  constructor() {
    super("An account with this email already exists.");
    this.name = "DuplicateEmailError";
  }
}

function isEmailConstraintError(error: unknown): boolean {
  if (typeof error !== "object" || error === null) {
    return false;
  }
  const candidate = error as { code?: unknown; constraint?: unknown; cause?: unknown };
  if (
    candidate.code === "23505" &&
    typeof candidate.constraint === "string" &&
    candidate.constraint.includes("email")
  ) {
    return true;
  }
  return candidate.cause !== error && isEmailConstraintError(candidate.cause);
}

export const authStorage = {
  async getUserById(id: string): Promise<PublicUser | undefined> {
    const [user] = await db
      .select(publicUserColumns)
      .from(users)
      .where(eq(users.id, id));
    return user;
  },

  async findUserWithPassword(email: string) {
    const [account] = await db
      .select({
        ...publicUserColumns,
        passwordHash: userCredentials.passwordHash,
      })
      .from(users)
      .innerJoin(userCredentials, eq(userCredentials.userId, users.id))
      .where(sql`lower(${users.email}) = ${email}`);

    if (!account) {
      return undefined;
    }

    const { passwordHash, ...user } = account;
    return { user, passwordHash };
  },

  async createUserWithPassword(data: {
    email: string;
    firstName: string;
    lastName: string;
    passwordHash: string;
  }): Promise<PublicUser> {
    try {
      return await db.transaction(async (tx) => {
        const [existingEmail] = await tx
          .select({ id: users.id })
          .from(users)
          .where(sql`lower(${users.email}) = ${data.email}`)
          .limit(1);
        if (existingEmail) {
          throw new DuplicateEmailError();
        }

        const [anyCredentials] = await tx
          .select({ userId: userCredentials.userId })
          .from(userCredentials)
          .limit(1);

        let user: PublicUser | undefined;
        if (!anyCredentials) {
          const [legacyUser] = await tx
            .select({ id: users.id })
            .from(users)
            .where(eq(users.id, "local-dev-user"))
            .for("update");

          if (legacyUser) {
            const [existingCredentials] = await tx
              .select({ userId: userCredentials.userId })
              .from(userCredentials)
              .where(eq(userCredentials.userId, legacyUser.id))
              .limit(1);

            if (!existingCredentials) {
              const [updatedUser] = await tx
                .update(users)
                .set({
                  email: data.email,
                  firstName: data.firstName,
                  lastName: data.lastName,
                  profileImageUrl: null,
                  updatedAt: new Date(),
                })
                .where(eq(users.id, legacyUser.id))
                .returning(publicUserColumns);
              user = updatedUser;
            }
          }
        }

        if (!user) {
          const [createdUser] = await tx
            .insert(users)
            .values({
              email: data.email,
              firstName: data.firstName,
              lastName: data.lastName,
              profileImageUrl: null,
            })
            .returning(publicUserColumns);
          user = createdUser;
        }

        await tx.insert(userCredentials).values({
          userId: user.id,
          passwordHash: data.passwordHash,
        });

        return user;
      });
    } catch (error) {
      if (error instanceof DuplicateEmailError || isEmailConstraintError(error)) {
        throw new DuplicateEmailError();
      }
      throw error;
    }
  },

  async updatePasswordHash(userId: string, passwordHash: string): Promise<void> {
    await db
      .update(userCredentials)
      .set({ passwordHash })
      .where(eq(userCredentials.userId, userId));
  },
};
