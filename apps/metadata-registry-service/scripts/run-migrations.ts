import { readdir } from "node:fs/promises";
import { join, basename } from "node:path";
import { readFile } from "node:fs/promises";
import { Pool } from "pg";

async function run(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    throw new Error("DATABASE_URL environment variable is required to run migrations");
  }

  const migrationsDir = join(new URL("..", import.meta.url).pathname, "migrations");
  const files = (await readdir(migrationsDir)).filter((file) => file.endsWith(".sql")).sort();

  const pool = new Pool({ connectionString: databaseUrl });
  const client = await pool.connect();

  try {
    await client.query("BEGIN");
    await client.query(
      `CREATE TABLE IF NOT EXISTS metadata_migrations (
        id SERIAL PRIMARY KEY,
        version TEXT NOT NULL UNIQUE,
        applied_at TIMESTAMPTZ DEFAULT NOW() NOT NULL
      )`
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }

  for (const file of files) {
    const version = basename(file, ".sql");
    const alreadyApplied = await client.query("SELECT 1 FROM metadata_migrations WHERE version = $1", [version]);
    if (alreadyApplied.rowCount && alreadyApplied.rowCount > 0) {
      continue;
    }

    const sql = await readFile(join(migrationsDir, file), "utf-8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO metadata_migrations (version) VALUES ($1)", [version]);
      await client.query("COMMIT");
      // eslint-disable-next-line no-console
      console.log(`Applied migration ${version}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }

  await client.release();
  await pool.end();
}

run().catch((error) => {
  // eslint-disable-next-line no-console
  console.error("Migration failed", error);
  process.exit(1);
});
