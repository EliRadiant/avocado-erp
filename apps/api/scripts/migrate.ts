import { config as loadEnv } from "dotenv";
import { readdir, readFile } from "node:fs/promises";
import pg from "pg";

loadEnv({ path: "../../.env" });

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set before running migrations.");
}

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

try {
  await pool.query(
    `CREATE TABLE IF NOT EXISTS schema_migrations (
       name text PRIMARY KEY,
       applied_at timestamptz NOT NULL DEFAULT now()
     )`,
  );
  const migrationDirectory = new URL("../migrations/", import.meta.url);
  const migrationFiles = (await readdir(migrationDirectory))
    .filter((file) => /^\d+_.+\.sql$/.test(file))
    .sort();

  for (const migrationFile of migrationFiles) {
    const migrationName = migrationFile.replace(/\.sql$/, "");
    const existing = await pool.query(
      "SELECT 1 FROM schema_migrations WHERE name = $1",
      [migrationName],
    );
    if (existing.rowCount !== 0) {
      console.info(`Migration ${migrationName} is already applied.`);
      continue;
    }

    const migrationSql = await readFile(new URL(migrationFile, migrationDirectory), "utf8");
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(migrationSql);
      await client.query("INSERT INTO schema_migrations (name) VALUES ($1)", [migrationName]);
      await client.query("COMMIT");
      console.info(`Applied migration ${migrationName}.`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  }
} finally {
  await pool.end();
}
