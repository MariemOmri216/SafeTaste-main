import { spawn } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const env: NodeJS.ProcessEnv = {
  ...process.env,
  NODE_ENV: "development",
};

function runNodeScript(script: string, args: string[] = [], childEnv = env): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [script, ...args],
      { env: childEnv, stdio: "inherit" },
    );

    child.once("error", reject);
    child.once("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${script} exited with code ${code ?? "unknown"}`));
      }
    });
  });
}

async function runServer(): Promise<void> {
  const app = spawn(
    process.execPath,
    ["node_modules/tsx/dist/cli.mjs", "server/index.ts"],
    { env, stdio: "inherit" },
  );

  await new Promise<void>((resolve, reject) => {
    app.once("error", reject);
    app.once("exit", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`SafeTaste server exited with code ${code ?? "unknown"}`));
      }
    });
  });
}

if (process.env.DATABASE_URL) {
  await runServer();
} else {
  const database = new PGlite("./.local-db");
  await database.waitReady;

  const databaseServer = new PGLiteSocketServer({
    db: database,
    host: "127.0.0.1",
    port: 5432,
    maxConnections: 10,
  });

  try {
    await databaseServer.start();
    env.DATABASE_URL = "postgresql://postgres:postgres@127.0.0.1:5432/postgres";
    await runNodeScript("node_modules/drizzle-kit/bin.cjs", ["push", "--force"]);
    await runServer();
  } finally {
    await databaseServer.stop();
    await database.close();
  }
}
