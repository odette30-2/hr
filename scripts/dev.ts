import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "fs";
import { join } from "path";
import { spawn, type ChildProcess } from "child_process";

const DB_NAME = "grh";
const DB_USER = "grh";
const DB_PASS = "grh";
const DB_PORT = 5432;
const DATA_DIR = join(process.cwd(), ".pg-data");

const pg = new EmbeddedPostgres({
  databaseDir: DATA_DIR,
  user: DB_USER,
  password: DB_PASS,
  port: DB_PORT,
  persistent: true,
  initdbFlags: ["--locale=C", "--encoding=UTF8"],
});

let nextProc: ChildProcess | null = null;

function runCommand(cmd: string, args: string[]): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn(cmd, args, { stdio: "inherit", shell: true });
    child.on("close", (code) => resolve(code ?? 1));
    child.on("error", reject);
  });
}

async function cleanup() {
  console.log("\nShutting down...");
  if (nextProc && !nextProc.killed) {
    nextProc.kill("SIGTERM");
  }
  try {
    await pg.stop();
  } catch {}
  process.exit(0);
}

async function main() {
  process.on("SIGINT", cleanup);
  process.on("SIGTERM", cleanup);

  // 1. Start PostgreSQL
  console.log("[dev] Starting embedded PostgreSQL...");
  const isInitialized = existsSync(join(DATA_DIR, "PG_VERSION"));
  if (!isInitialized) {
    console.log("[dev] Initialising database cluster...");
    await pg.initialise();
  }
  await pg.start();
  try {
    await pg.createDatabase(DB_NAME);
  } catch {}
  console.log(`[dev] PostgreSQL ready on port ${DB_PORT}.\n`);

  // 2. Run migrations (safe to call repeatedly — skips if already applied)
  console.log("[dev] Applying migrations...");
  const migrateExit = await runCommand("npx", ["prisma", "migrate", "deploy"]);
  if (migrateExit !== 0) {
    console.warn("[dev] Migration returned non-zero — first run? Trying prisma db push...");
    await runCommand("npx", ["prisma", "db", "push"]);
  }
  console.log("[dev] Database schema up to date.\n");

  // 3. Start Next.js dev server
  console.log("[dev] Starting Next.js...\n");
  nextProc = spawn("npx", ["next", "dev"], { stdio: "inherit", shell: true });
  nextProc.on("close", async (code) => {
    console.log(`[dev] Next.js exited with code ${code}`);
    await cleanup();
  });
}

main().catch(async (err) => {
  console.error("[dev] Fatal:", err);
  await cleanup();
});
