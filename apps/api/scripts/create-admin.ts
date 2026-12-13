import { config as loadEnv } from "dotenv";
import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import bcrypt from "bcryptjs";
import { userCreateSchema } from "../src/schemas.js";

loadEnv({ path: "../../.env" });

async function readHidden(prompt: string) {
  if (!stdin.isTTY || typeof stdin.setRawMode !== "function") {
    throw new Error("Run this command in an interactive terminal so the password can be entered securely.");
  }
  stdout.write(prompt);
  stdin.setRawMode(true);
  stdin.resume();
  return new Promise<string>((resolve, reject) => {
    const bytes: number[] = [];
    const cleanup = () => {
      stdin.setRawMode(false);
      stdin.pause();
      stdin.removeListener("data", onData);
    };
    const onData = (chunk: Buffer) => {
      for (const byte of chunk) {
        if (byte === 3) {
          cleanup();
          stdout.write("\n");
          reject(new Error("Admin setup cancelled."));
          return;
        }
        if (byte === 13 || byte === 10) {
          cleanup();
          stdout.write("\n");
          resolve(Buffer.from(bytes).toString("utf8"));
          return;
        }
        if (byte === 127 || byte === 8) {
          let removed = bytes.pop();
          while (removed !== undefined && (removed & 0xc0) === 0x80) removed = bytes.pop();
        } else if (byte >= 32) {
          bytes.push(byte);
        }
      }
    };
    stdin.on("data", onData);
  });
}

const prompt = createInterface({ input: stdin, output: stdout });
try {
  const email = (await prompt.question("Admin email: ")).trim().toLowerCase();
  const fullName = (await prompt.question("Admin full name: ")).trim();
  prompt.close();
  const password = await readHidden("Admin password (minimum 12 characters): ");
  const input = userCreateSchema.parse({ email, fullName, password, roles: ["admin"] });
  const { pool } = await import("../src/db.js");
  try {
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(8347219)");
      const users = await client.query("SELECT count(*)::int AS count FROM app_users");
      if (users.rows[0].count !== 0) {
        throw new Error("An account already exists. Create additional users from the Admin screen.");
      }
      const created = await client.query(
        `INSERT INTO app_users (email, full_name, password_hash)
         VALUES ($1, $2, $3) RETURNING id`,
        [input.email, input.fullName, await bcrypt.hash(input.password, 12)],
      );
      await client.query(
        "INSERT INTO app_user_roles (user_id, role_id) VALUES ($1, 'admin')",
        [created.rows[0].id],
      );
      await client.query("COMMIT");
      console.info(`Created first Admin account for ${input.email}.`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  } finally {
    await pool.end();
  }
} finally {
  prompt.close();
}
