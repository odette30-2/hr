import EmbeddedPostgres from "embedded-postgres";
import { existsSync } from "fs";
import { join } from "path";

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

async function main() {
  console.log("Starting embedded PostgreSQL...");

  const isInitialized = existsSync(join(DATA_DIR, "PG_VERSION"));
  if (!isInitialized) {
    console.log("Initialising database cluster...");
    await pg.initialise();
  } else {
    console.log("Using existing database cluster.");
  }

  await pg.start();

  try {
    await pg.createDatabase(DB_NAME);
    console.log(`Database "${DB_NAME}" created.`);
  } catch {
    // Database already exists — that's fine
    console.log(`Database "${DB_NAME}" already exists.`);
  }

  console.log(`\nPostgreSQL running on port ${DB_PORT}.`);
  console.log(`Connection: postgresql://${DB_USER}:${DB_PASS}@localhost:${DB_PORT}/${DB_NAME}?schema=public`);
  console.log("Press Ctrl+C to stop.\n");

  process.on("SIGINT", async () => {
    console.log("\nStopping PostgreSQL...");
    await pg.stop();
    process.exit(0);
  });

  await new Promise(() => {});
}

main().catch(async (err) => {
  console.error("Failed to start PostgreSQL:", err);
  try { await pg.stop(); } catch {}
  process.exit(1);
});
