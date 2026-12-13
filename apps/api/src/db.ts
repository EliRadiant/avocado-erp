import { config as loadEnv } from "dotenv";
import pg from "pg";

loadEnv({ path: "../../.env" });

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL must be set before starting the API.");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
