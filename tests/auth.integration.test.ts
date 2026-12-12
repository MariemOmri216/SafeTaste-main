import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer as createHttpServer, type Server } from "node:http";
import { createServer as createNetServer } from "node:net";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomBytes, scryptSync } from "node:crypto";
import { after, before, test } from "node:test";
import express from "express";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

let databaseDirectory: string | undefined;
let database: PGlite | undefined;
let databaseServer: PGLiteSocketServer | undefined;
let httpServer: Server | undefined;
let databasePool: { end(): Promise<void>; query(sql: string, values?: unknown[]): Promise<{ rows: Array<Record<string, unknown>> }> } | undefined;
let baseUrl: string;

async function unusedPort(): Promise<number> {
  const server = createNetServer();
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(0, "127.0.0.1", resolve);
  });
  const address = server.address();
  if (!address || typeof address === "string") {
    throw new Error("Unable to allocate a test port.");
  }
  await new Promise<void>((resolve, reject) => {
    server.close((error) => error ? reject(error) : resolve());
  });
  return address.port;
}

function pushSchema(): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      ["node_modules/drizzle-kit/bin.cjs", "push", "--force"],
      { cwd: process.cwd(), env: process.env, stdio: "pipe" },
    );
    let output = "";
    child.stdout.on("data", (chunk: Buffer) => { output += chunk.toString(); });
    child.stderr.on("data", (chunk: Buffer) => { output += chunk.toString(); });
    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Drizzle schema push failed (${code}):\n${output}`));
      }
    });
  });
}

before(async () => {
  databaseDirectory = await mkdtemp(join(tmpdir(), "safetaste-auth-test-"));
  database = new PGlite(databaseDirectory);
  await database.waitReady;

  const postgresPort = await unusedPort();
  databaseServer = new PGLiteSocketServer({
    db: database,
    host: "127.0.0.1",
    port: postgresPort,
    maxConnections: 10,
  });
  await databaseServer.start();

  process.env.DATABASE_URL = `postgresql://postgres:postgres@127.0.0.1:${postgresPort}/postgres`;
  process.env.SESSION_SECRET = "test-session-secret-long-enough-for-production";
  process.env.NODE_ENV = "production";

  await pushSchema();

  const [{ setupAuth }, { registerRoutes }, dbModule] = await Promise.all([
    import("../server/auth"),
    import("../server/routes"),
    import("../server/db"),
  ]);
  databasePool = dbModule.pool;

  const app = express();
  app.use(express.json());
  setupAuth(app);
  httpServer = createHttpServer(app);
  await registerRoutes(httpServer, app);
  await new Promise<void>((resolve, reject) => {
    httpServer!.once("error", reject);
    httpServer!.listen(0, "127.0.0.1", resolve);
  });
  const address = httpServer.address();
  if (!address || typeof address === "string") {
    throw new Error("Unable to start the authentication test server.");
  }
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (httpServer?.listening) {
    await new Promise<void>((resolve, reject) => {
      httpServer!.close((error) => error ? reject(error) : resolve());
    });
  }
  await databasePool?.end();
  await databaseServer?.stop();
  await database?.close();
  if (databaseDirectory) {
    await rm(databaseDirectory, { recursive: true, force: true });
  }
});

function cookieFrom(response: Response): string {
  const setCookie = response.headers.get("set-cookie");
  assert.ok(setCookie, "Expected a session cookie.");
  return setCookie.split(";", 1)[0];
}

async function request(
  path: string,
  options: { method?: string; body?: unknown; cookie?: string } = {},
): Promise<Response> {
  const headers: Record<string, string> = {
    "x-forwarded-proto": "https",
  };
  if (options.body !== undefined) {
    headers["content-type"] = "application/json";
  }
  if (options.cookie) {
    headers.cookie = options.cookie;
  }
  return fetch(`${baseUrl}${path}`, {
    method: options.method ?? (options.body === undefined ? "GET" : "POST"),
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  });
}

test("registration, login, logout, session security, and per-user access", async () => {
  const unauthorized = await request("/api/profile");
  assert.equal(unauthorized.status, 401);
  const unauthorizedImage = await request("/api/generate-image", {
    method: "POST",
    body: { prompt: "not invoked without authentication" },
  });
  assert.equal(unauthorizedImage.status, 401);

  const invalidRegistration = await request("/api/auth/register", {
    body: {
      firstName: "No",
      email: "invalid@example.com",
      password: "long-enough-password",
    },
  });
  assert.equal(invalidRegistration.status, 400);

  const registration = await request("/api/auth/register", {
    body: {
      firstName: "Alice",
      lastName: "Example",
      email: "Alice@example.com",
      password: "correct-horse-battery",
    },
  });
  assert.equal(registration.status, 201);
  const alice = await registration.json() as { id: string; email: string };
  assert.equal(alice.email, "alice@example.com");
  assert.ok(alice.id);
  assert.equal("passwordHash" in alice, false);
  const aliceCookie = cookieFrom(registration);
  const registrationCookie = registration.headers.get("set-cookie") ?? "";
  assert.match(registrationCookie, /HttpOnly/i);
  assert.match(registrationCookie, /SameSite=Lax/i);
  assert.match(registrationCookie, /Secure/i);

  const passwordRows = await databasePool!.query(
    "SELECT password_hash FROM local_credentials WHERE user_id = $1",
    [alice.id],
  );
  assert.match(String(passwordRows.rows[0]?.password_hash), /^\$2[aby]\$/);

  const duplicate = await request("/api/auth/register", {
    body: {
      firstName: "Another",
      lastName: "Person",
      email: "ALICE@example.com",
      password: "another-correct-password",
    },
  });
  assert.equal(duplicate.status, 409);

  const legacyPassword = "legacy-password-that-was-scrypt";
  const legacySalt = randomBytes(16);
  const legacyHash = `scrypt$${legacySalt.toString("hex")}$${scryptSync(
    legacyPassword,
    legacySalt,
    64,
  ).toString("hex")}`;
  await databasePool!.query(
    "INSERT INTO users (id, email, first_name, last_name) VALUES ($1, $2, $3, $4)",
    ["legacy-scrypt-user", "legacy@example.com", "Legacy", "User"],
  );
  await databasePool!.query(
    "INSERT INTO local_credentials (user_id, password_hash) VALUES ($1, $2)",
    ["legacy-scrypt-user", legacyHash],
  );
  const legacyLogin = await request("/api/auth/login", {
    body: { email: "legacy@example.com", password: legacyPassword },
  });
  assert.equal(legacyLogin.status, 200);
  const upgradedHash = await databasePool!.query(
    "SELECT password_hash FROM local_credentials WHERE user_id = $1",
    ["legacy-scrypt-user"],
  );
  assert.match(String(upgradedHash.rows[0]?.password_hash), /^\$2[aby]\$/);

  const profileUpdate = await request("/api/profile", {
    method: "POST",
    cookie: aliceCookie,
    body: {
      allergies: ["peanuts"],
      dietaryRestrictions: [],
      medicalConditions: [],
    },
  });
  assert.equal(profileUpdate.status, 200);
  const aliceProfile = await profileUpdate.json() as { userId: string; allergies: string[] };
  assert.equal(aliceProfile.userId, alice.id);
  assert.deepEqual(aliceProfile.allergies, ["peanuts"]);

  const bobRegistration = await request("/api/auth/register", {
    body: {
      firstName: "Bob",
      lastName: "Example",
      email: "bob@example.com",
      password: "another-correct-password",
    },
  });
  assert.equal(bobRegistration.status, 201);
  const bob = await bobRegistration.json() as { id: string };
  const bobCookie = cookieFrom(bobRegistration);
  assert.notEqual(bob.id, alice.id);

  const bobConversationResponse = await request("/api/conversations", {
    cookie: bobCookie,
    body: { title: "Bob's chat" },
  });
  assert.equal(bobConversationResponse.status, 201);
  const bobConversation = await bobConversationResponse.json() as { id: number };
  const bobConversations = await request("/api/conversations", { cookie: bobCookie });
  assert.equal((await bobConversations.json() as Array<{ id: number }>).length, 1);
  const aliceConversationAccess = await request(
    `/api/conversations/${bobConversation.id}`,
    { cookie: aliceCookie },
  );
  assert.equal(aliceConversationAccess.status, 404);

  const otherUserProfile = await request("/api/profile", { cookie: bobCookie });
  assert.equal(otherUserProfile.status, 404);
  const bobHistory = await request("/api/scan/history", { cookie: bobCookie });
  assert.equal(bobHistory.status, 200);
  assert.deepEqual(await bobHistory.json(), []);

  const logout = await request("/api/auth/logout", {
    method: "POST",
    cookie: bobCookie,
  });
  assert.equal(logout.status, 204);
  assert.match(logout.headers.get("set-cookie") ?? "", /Expires=Thu, 01 Jan 1970/i);
  const afterLogout = await request("/api/auth/user", { cookie: bobCookie });
  assert.equal(afterLogout.status, 401);

  const badLogin = await request("/api/auth/login", {
    body: { email: "alice@example.com", password: "not-the-password" },
  });
  assert.equal(badLogin.status, 401);
  assert.equal((await badLogin.json() as { message: string }).message, "Invalid email or password.");

  const login = await request("/api/auth/login", {
    body: { email: " ALICE@example.com ", password: "correct-horse-battery" },
  });
  assert.equal(login.status, 200);
  const loginCookie = cookieFrom(login);
  const currentUser = await request("/api/auth/user", { cookie: loginCookie });
  assert.equal(currentUser.status, 200);
  const currentUserBody = await currentUser.json() as { id: string };
  assert.equal(currentUserBody.id, alice.id);
  assert.equal("passwordHash" in currentUserBody, false);

  let rateLimited = false;
  for (let attempt = 0; attempt < 12 && !rateLimited; attempt += 1) {
    const response = await request("/api/auth/login", {
      body: { email: "alice@example.com", password: "wrong-password" },
    });
    rateLimited = response.status === 429;
  }
  assert.equal(rateLimited, true);
});
