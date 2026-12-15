import "dotenv/config";
import bcrypt from "bcryptjs";
import { createHash, randomBytes } from "node:crypto";
import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import { z } from "zod";
import { permissionsForRoles, type Permission, type RoleId } from "./auth.js";
import { pool } from "./db.js";
import {
  customerInputSchema,
  changePasswordSchema,
  farmerInputSchema,
  forgotPasswordRequestSchema,
  intakeInputSchema,
  loginSchema,
  orderInputSchema,
  productionInputSchema,
  qualityInspectionInputSchema,
  reportQuerySchema,
  userCreateSchema,
  userUpdateSchema,
  resolvePasswordResetSchema,
} from "./schemas.js";

const configSchema = z.object({
  API_PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  CORS_ORIGIN: z.string().url().default("http://localhost:5173"),
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
});
const config = configSchema.parse(process.env);
const app = express();
app.set("trust proxy", 1);

app.use(cors({ origin: config.CORS_ORIGIN, credentials: true }));
app.use(express.json({ limit: "1mb" }));

type AuthContext = {
  id: string;
  email: string;
  fullName: string;
  roles: RoleId[];
  permissions: Permission[];
  csrfToken: string;
  mustChangePassword: boolean;
};

type AuthenticatedRequest = express.Request & { auth?: AuthContext };
const sessionCookie = "avocado_session";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;
const dummyPasswordHash = bcrypt.hashSync("not-a-real-user-password", 12);
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many login attempts. Try again in 15 minutes." },
});
const forgotPasswordLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 6,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: "Too many requests. Please contact your factory administrator.",
  },
});

app.get("/api/health", async (_request, response) => {
  await pool.query("SELECT 1");
  response.json({ status: "ok" });
});

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

function cookieToken(request: express.Request) {
  const cookie = request.headers.cookie
    ?.split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${sessionCookie}=`));
  return cookie ? cookie.slice(sessionCookie.length + 1) : null;
}

function setSessionCookie(response: express.Response, token: string) {
  response.cookie(sessionCookie, token, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
    maxAge: sessionDurationMs,
  });
}

async function requireAuthentication(
  request: express.Request,
  response: express.Response,
  next: express.NextFunction,
) {
  const token = cookieToken(request);
  if (!token) {
    response.status(401).json({ error: "Authentication required." });
    return;
  }
  const result = await pool.query(
    `SELECT u.id, u.email, u.full_name AS "fullName",
            u.must_change_password AS "mustChangePassword",
            s.csrf_token AS "csrfToken",
            coalesce(array_agg(ur.role_id) FILTER (WHERE ur.role_id IS NOT NULL), '{}') AS roles
     FROM app_sessions s
     JOIN app_users u ON u.id = s.user_id AND u.active
     LEFT JOIN app_user_roles ur ON ur.user_id = u.id
     WHERE s.token_hash = $1 AND s.expires_at > now()
     GROUP BY u.id, s.csrf_token`,
    [hashToken(token)],
  );
  if (result.rowCount === 0) {
    response
      .status(401)
      .json({ error: "Your session has expired. Please sign in again." });
    return;
  }
  const row = result.rows[0];
  (request as AuthenticatedRequest).auth = {
    id: row.id,
    email: row.email,
    fullName: row.fullName,
    roles: row.roles,
    permissions: permissionsForRoles(row.roles),
    csrfToken: row.csrfToken,
    mustChangePassword: row.mustChangePassword,
  };
  next();
}

function authorize(permission: Permission) {
  return (
    request: express.Request,
    response: express.Response,
    next: express.NextFunction,
  ) => {
    const auth = (request as AuthenticatedRequest).auth;
    if (!auth?.permissions.includes(permission)) {
      response
        .status(403)
        .json({ error: "You do not have permission to perform this action." });
      return;
    }
    next();
  };
}

function requireCsrf(
  request: express.Request,
  response: express.Response,
  next: express.NextFunction,
) {
  const auth = (request as AuthenticatedRequest).auth;
  if (
    request.get("origin") !== config.CORS_ORIGIN ||
    request.get("x-csrf-token") !== auth?.csrfToken
  ) {
    response
      .status(403)
      .json({
        error: "Request verification failed. Refresh the page and try again.",
      });
    return;
  }
  next();
}

app.post("/api/auth/login", loginLimiter, async (request, response) => {
  const input = loginSchema.parse(request.body);
  const result = await pool.query(
    `SELECT id, email, full_name AS "fullName", password_hash AS "passwordHash",
            must_change_password AS "mustChangePassword"
     FROM app_users WHERE email = $1 AND active`,
    [input.email],
  );
  const user = result.rows[0];
  const validPassword = await bcrypt.compare(
    input.password,
    user?.passwordHash ?? dummyPasswordHash,
  );
  if (!user || !validPassword) {
    response.status(401).json({ error: "Email or password is incorrect." });
    return;
  }
  const token = randomBytes(32).toString("base64url");
  const csrfToken = randomBytes(32).toString("base64url");
  const roles = await pool.query(
    "SELECT role_id FROM app_user_roles WHERE user_id = $1 ORDER BY role_id",
    [user.id],
  );
  await pool.query("DELETE FROM app_sessions WHERE expires_at <= now()");
  await pool.query(
    `INSERT INTO app_sessions (token_hash, user_id, csrf_token, expires_at)
     VALUES ($1, $2, $3, now() + interval '7 days')`,
    [hashToken(token), user.id, csrfToken],
  );
  setSessionCookie(response, token);
  const roleIds = roles.rows.map((row) => row.role_id as RoleId);
  response.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      roles: roleIds,
      mustChangePassword: user.mustChangePassword,
    },
    permissions: permissionsForRoles(roleIds),
    csrfToken,
  });
});

app.post(
  "/api/auth/forgot-password",
  forgotPasswordLimiter,
  async (request, response) => {
    if (request.get("origin") !== config.CORS_ORIGIN) {
      response.status(403).json({ error: "Request verification failed." });
      return;
    }
    const input = forgotPasswordRequestSchema.parse(request.body);
    await pool.query(
      `INSERT INTO password_reset_requests (email, role_id)
     VALUES ($1, $2)
     ON CONFLICT (email, role_id) WHERE status = 'pending'
     DO UPDATE SET requested_at = now()`,
      [input.email, input.roleId],
    );
    response.status(202).json({
      message: "Your request has been sent to an Admin for review.",
    });
  },
);

app.use("/api", requireAuthentication);
app.use("/api", (request, response, next) => {
  const auth = (request as AuthenticatedRequest).auth!;
  const path = request.originalUrl.split("?")[0] ?? "";
  const allowedDuringPasswordChange = [
    "/api/auth/session",
    "/api/auth/change-password",
    "/api/auth/logout",
  ];
  if (auth.mustChangePassword && !allowedDuringPasswordChange.includes(path)) {
    response
      .status(403)
      .json({ error: "Change your temporary password before continuing." });
    return;
  }
  next();
});
app.use("/api", (request, response, next) => {
  if (["POST", "PUT", "PATCH", "DELETE"].includes(request.method)) {
    requireCsrf(request, response, next);
    return;
  }
  next();
});

app.get("/api/auth/session", (request, response) => {
  const auth = (request as AuthenticatedRequest).auth!;
  response.json({
    permissions: auth.permissions,
    csrfToken: auth.csrfToken,
    user: {
      id: auth.id,
      email: auth.email,
      fullName: auth.fullName,
      roles: auth.roles,
      mustChangePassword: auth.mustChangePassword,
    },
  });
});

app.post("/api/auth/logout", async (request, response) => {
  const token = cookieToken(request);
  if (token)
    await pool.query("DELETE FROM app_sessions WHERE token_hash = $1", [
      hashToken(token),
    ]);
  response.clearCookie(sessionCookie, {
    httpOnly: true,
    secure: config.NODE_ENV === "production",
    sameSite: "strict",
    path: "/api",
  });
  response.status(204).end();
});

app.post("/api/auth/change-password", async (request, response) => {
  const input = changePasswordSchema.parse(request.body);
  const auth = (request as AuthenticatedRequest).auth!;
  const token = cookieToken(request);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const updated = await client.query(
      `UPDATE app_users
       SET password_hash = $1, must_change_password = false, updated_at = now()
       WHERE id = $2 AND active`,
      [await bcrypt.hash(input.newPassword, 12), auth.id],
    );
    if (updated.rowCount === 0) {
      await client.query("ROLLBACK");
      response.status(401).json({ error: "Your account is no longer active." });
      return;
    }
    if (token) {
      await client.query(
        "DELETE FROM app_sessions WHERE user_id = $1 AND token_hash <> $2",
        [auth.id, hashToken(token)],
      );
    }
    await client.query("COMMIT");
    response.status(204).end();
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
});

app.get("/api/users", authorize("users:manage"), async (_request, response) => {
  const result = await pool.query(
    `SELECT u.id, u.email, u.full_name AS "fullName", u.active,
            coalesce(array_agg(ur.role_id) FILTER (WHERE ur.role_id IS NOT NULL), '{}') AS roles
     FROM app_users u
     LEFT JOIN app_user_roles ur ON ur.user_id = u.id
     GROUP BY u.id ORDER BY u.full_name`,
  );
  response.json(result.rows);
});

app.get(
  "/api/password-reset-requests",
  authorize("users:manage"),
  async (_request, response) => {
    const result = await pool.query(
      `SELECT id, email, role_id AS "roleId", requested_at AS "requestedAt"
     FROM password_reset_requests
     WHERE status = 'pending'
     ORDER BY requested_at ASC
     LIMIT 100`,
    );
    response.json(result.rows);
  },
);

app.post(
  "/api/password-reset-requests/:id/resolve",
  authorize("users:manage"),
  async (request, response) => {
    const input = resolvePasswordResetSchema.parse(request.body);
    const auth = (request as AuthenticatedRequest).auth!;
    const requestId = z.string().uuid().parse(request.params.id);
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const resetRequest = await client.query(
        `SELECT id, email, role_id, status FROM password_reset_requests
       WHERE id = $1 FOR UPDATE`,
        [requestId],
      );
      if (resetRequest.rowCount === 0) {
        await client.query("ROLLBACK");
        response
          .status(404)
          .json({ error: "Password reset request not found." });
        return;
      }
      if (resetRequest.rows[0].status !== "pending") {
        await client.query("ROLLBACK");
        response
          .status(409)
          .json({
            error: "This password reset request has already been resolved.",
          });
        return;
      }

      if (input.action === "reset") {
        const target = await client.query(
          `SELECT u.id FROM app_users u
         JOIN app_user_roles ur ON ur.user_id = u.id
         WHERE lower(u.email) = $1 AND ur.role_id = $2 AND u.active
         FOR UPDATE OF u`,
          [resetRequest.rows[0].email, resetRequest.rows[0].role_id],
        );
        if (target.rowCount === 0) {
          await client.query("ROLLBACK");
          response
            .status(404)
            .json({ error: "No active account matches that email and role." });
          return;
        }
        if (target.rows[0].id === auth.id) {
          await client.query("ROLLBACK");
          response
            .status(400)
            .json({ error: "Ask another Admin to reset your own password." });
          return;
        }
        await client.query(
          `UPDATE app_users
         SET password_hash = $1, must_change_password = true, updated_at = now()
         WHERE id = $2`,
          [await bcrypt.hash(input.temporaryPassword, 12), target.rows[0].id],
        );
        await client.query("DELETE FROM app_sessions WHERE user_id = $1", [
          target.rows[0].id,
        ]);
      }

      await client.query(
        `UPDATE password_reset_requests
       SET status = $1, resolved_at = now(), resolved_by = $2
       WHERE id = $3`,
        [
          input.action === "reset" ? "completed" : "dismissed",
          auth.id,
          requestId,
        ],
      );
      await client.query("COMMIT");
      response.status(204).end();
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
);

app.post("/api/users", authorize("users:manage"), async (request, response) => {
  const input = userCreateSchema.parse(request.body);
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const user = await client.query(
      `INSERT INTO app_users (email, full_name, password_hash, must_change_password)
       VALUES ($1, $2, $3, true)
       RETURNING id, email, full_name AS "fullName", active`,
      [input.email, input.fullName, await bcrypt.hash(input.password, 12)],
    );
    for (const role of new Set(input.roles)) {
      await client.query(
        "INSERT INTO app_user_roles (user_id, role_id) VALUES ($1, $2)",
        [user.rows[0].id, role],
      );
    }
    await client.query("COMMIT");
    response
      .status(201)
      .json({ ...user.rows[0], roles: [...new Set(input.roles)] });
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
});

app.patch(
  "/api/users/:id",
  authorize("users:manage"),
  async (request, response) => {
    const input = userUpdateSchema.parse(request.body);
    const auth = (request as AuthenticatedRequest).auth!;
    const userId = z.string().uuid().parse(request.params.id);
    if (auth.id === userId && !input.active) {
      response
        .status(400)
        .json({ error: "You cannot deactivate your own account." });
      return;
    }
    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query("SELECT pg_advisory_xact_lock(8347219)");
      const target = await client.query(
        `SELECT u.id, u.active, exists(
         SELECT 1 FROM app_user_roles WHERE user_id = u.id AND role_id = 'admin'
       ) AS is_admin FROM app_users u WHERE u.id = $1 FOR UPDATE`,
        [userId],
      );
      if (target.rowCount === 0) {
        await client.query("ROLLBACK");
        response.status(404).json({ error: "User not found." });
        return;
      }
      const roles = [...new Set(input.roles)];
      if (
        target.rows[0].is_admin &&
        (!input.active || !roles.includes("admin"))
      ) {
        const activeAdmins = await client.query(
          `SELECT count(*)::int AS count FROM app_users u
         JOIN app_user_roles ur ON ur.user_id = u.id AND ur.role_id = 'admin'
         WHERE u.active AND u.id <> $1`,
          [userId],
        );
        if (activeAdmins.rows[0].count < 1) {
          await client.query("ROLLBACK");
          response
            .status(409)
            .json({ error: "At least one active Admin account must remain." });
          return;
        }
      }
      await client.query(
        "UPDATE app_users SET active = $1, updated_at = now() WHERE id = $2",
        [input.active, userId],
      );
      await client.query("DELETE FROM app_user_roles WHERE user_id = $1", [
        userId,
      ]);
      for (const role of roles) {
        await client.query(
          "INSERT INTO app_user_roles (user_id, role_id) VALUES ($1, $2)",
          [userId, role],
        );
      }
      await client.query("COMMIT");
      if (!input.active)
        await pool.query("DELETE FROM app_sessions WHERE user_id = $1", [
          userId,
        ]);
      response.json({ id: userId, active: input.active, roles });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
);

app.get(
  "/api/farmers",
  authorize("farmers:read"),
  async (_request, response) => {
    const result = await pool.query(
      `SELECT id, farmer_code AS "farmerCode", full_name AS "fullName",
            phone, village, created_at AS "createdAt"
     FROM farmers ORDER BY full_name`,
    );
    response.json(result.rows);
  },
);

app.post(
  "/api/farmers",
  authorize("farmers:write"),
  async (request, response) => {
    const input = farmerInputSchema.parse(request.body);
    const result = await pool.query(
      `INSERT INTO farmers (full_name, phone, village)
     VALUES ($1, $2, $3)
     RETURNING id, farmer_code AS "farmerCode", full_name AS "fullName",
               phone, village, created_at AS "createdAt"`,
      [input.fullName, input.phone || null, input.village || null],
    );
    response.status(201).json(result.rows[0]);
  },
);

app.get(
  "/api/intakes",
  authorize("intakes:read"),
  async (_request, response) => {
    const result = await pool.query(
      `SELECT i.id, i.intake_code AS "intakeCode", i.received_at AS "receivedAt",
            i.variety, i.gross_weight_kg AS "grossWeightKg",
            i.tare_weight_kg AS "tareWeightKg", i.net_weight_kg AS "netWeightKg",
            i.rejected_weight_kg AS "rejectedWeightKg",
            i.accepted_weight_kg AS "acceptedWeightKg",
            i.dry_matter_percent AS "dryMatterPercent",
            i.price_per_kg AS "pricePerKg", i.total_amount AS "totalAmount",
            f.id AS "farmerId", f.full_name AS "farmerName",
            b.batch_code AS "batchCode"
     FROM fruit_intakes i
     JOIN farmers f ON f.id = i.farmer_id
     LEFT JOIN inventory_batches b ON b.id = i.batch_id
     ORDER BY i.received_at DESC
     LIMIT 100`,
    );
    response.json(result.rows);
  },
);

app.post(
  "/api/intakes",
  authorize("intakes:write"),
  async (request, response) => {
    const input = intakeInputSchema.parse(request.body);
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const batch = await client.query(
        `INSERT INTO inventory_batches (batch_code, item_name, quantity, unit, location)
       VALUES ('FRUIT-' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS') || '-' || substr(gen_random_uuid()::text, 1, 8),
               $1 || ' avocado fruit', $2, 'kg', 'Raw Fruit Store')
       RETURNING id, batch_code`,
        [
          input.variety,
          input.grossWeightKg - input.tareWeightKg - input.rejectedWeightKg,
        ],
      );
      const intake = await client.query(
        `INSERT INTO fruit_intakes
         (farmer_id, variety, gross_weight_kg, tare_weight_kg, rejected_weight_kg,
          dry_matter_percent, price_per_kg, batch_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, intake_code AS "intakeCode", received_at AS "receivedAt",
                 net_weight_kg AS "netWeightKg", accepted_weight_kg AS "acceptedWeightKg",
                 total_amount AS "totalAmount"`,
        [
          input.farmerId,
          input.variety,
          input.grossWeightKg,
          input.tareWeightKg,
          input.rejectedWeightKg,
          input.dryMatterPercent,
          input.pricePerKg,
          batch.rows[0].id,
        ],
      );
      await client.query("COMMIT");
      response.status(201).json({
        ...intake.rows[0],
        batchCode: batch.rows[0].batch_code,
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
);

app.get(
  "/api/inventory-batches",
  authorize("inventory:read"),
  async (_request, response) => {
    const result = await pool.query(
      `SELECT id, batch_code AS "batchCode", item_name AS "itemName",
            quantity, unit, location, stock_status AS "stockStatus"
     FROM inventory_batches
     ORDER BY created_at DESC`,
    );
    response.json(result.rows);
  },
);

app.get(
  "/api/production",
  authorize("production:read"),
  async (_request, response) => {
    const result = await pool.query(
      `SELECT pb.id, pb.batch_code AS "batchCode", pb.status,
            pb.started_at AS "startedAt", pb.completed_at AS "completedAt",
            pb.notes, ib.batch_code AS "inputBatchCode",
            pbi.quantity_used AS "inputQuantityKg",
            json_agg(jsonb_build_object(
              'batchCode', ob.batch_code,
              'itemName', ob.item_name,
              'quantity', pbo.quantity_produced,
              'unit', pbo.unit
            ) ORDER BY ob.item_name) AS outputs
     FROM production_batches pb
     JOIN production_batch_inputs pbi ON pbi.production_batch_id = pb.id
     JOIN inventory_batches ib ON ib.id = pbi.inventory_batch_id
     JOIN production_batch_outputs pbo ON pbo.production_batch_id = pb.id
     JOIN inventory_batches ob ON ob.id = pbo.inventory_batch_id
     GROUP BY pb.id, ib.batch_code, pbi.quantity_used
     ORDER BY pb.created_at DESC
     LIMIT 100`,
    );
    response.json(result.rows);
  },
);

app.post(
  "/api/production",
  authorize("production:write"),
  async (request, response) => {
    const input = productionInputSchema.parse(request.body);
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const rawBatch = await client.query(
        `SELECT id, batch_code, item_name, quantity, unit, stock_status
       FROM inventory_batches WHERE id = $1 FOR UPDATE`,
        [input.inputBatchId],
      );
      if (rawBatch.rowCount === 0) {
        await client.query("ROLLBACK");
        return response
          .status(404)
          .json({ error: "The selected avocado batch was not found." });
      }

      const batch = rawBatch.rows[0];
      if (!/avocado fruit/i.test(batch.item_name) || batch.unit !== "kg") {
        await client.query("ROLLBACK");
        return response
          .status(400)
          .json({
            error:
              "Production input must be an avocado fruit batch measured in kg.",
          });
      }
      if (batch.stock_status !== "available") {
        await client.query("ROLLBACK");
        return response
          .status(409)
          .json({
            error:
              "This batch is quarantined and cannot be used in production.",
          });
      }
      if (Number(batch.quantity) < input.inputQuantityKg) {
        await client.query("ROLLBACK");
        return response
          .status(409)
          .json({
            error: `Only ${batch.quantity} kg is available in this batch.`,
          });
      }

      const production = await client.query(
        `INSERT INTO production_batches (status, started_at, completed_at, notes)
       VALUES ('completed', now(), now(), $1)
       RETURNING id, batch_code AS "batchCode", status,
                 started_at AS "startedAt", completed_at AS "completedAt"`,
        [input.notes || null],
      );
      await client.query(
        `UPDATE inventory_batches SET quantity = quantity - $1 WHERE id = $2`,
        [input.inputQuantityKg, input.inputBatchId],
      );
      await client.query(
        `INSERT INTO production_batch_inputs
         (production_batch_id, inventory_batch_id, quantity_used, unit)
       VALUES ($1, $2, $3, 'kg')`,
        [production.rows[0].id, input.inputBatchId, input.inputQuantityKg],
      );

      const outputs = [
        {
          itemName: "Crude Avocado Oil",
          quantity: input.oilQuantityLitres,
          unit: "L",
          location: "Bulk Oil Tanks",
        },
        ...(input.pomaceQuantityKg > 0
          ? [
              {
                itemName: "Avocado Pomace",
                quantity: input.pomaceQuantityKg,
                unit: "kg",
                location: "By-products",
              },
            ]
          : []),
      ];
      const createdOutputs = [];
      for (const output of outputs) {
        const outputBatch = await client.query(
          `INSERT INTO inventory_batches (batch_code, item_name, quantity, unit, location)
         VALUES ('OUT-' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS') || '-' || substr(gen_random_uuid()::text, 1, 8),
                 $1, $2, $3, $4)
         RETURNING id, batch_code AS "batchCode", item_name AS "itemName",
                   quantity, unit, location`,
          [output.itemName, output.quantity, output.unit, output.location],
        );
        await client.query(
          `INSERT INTO production_batch_outputs
           (production_batch_id, inventory_batch_id, quantity_produced, unit)
         VALUES ($1, $2, $3, $4)`,
          [
            production.rows[0].id,
            outputBatch.rows[0].id,
            output.quantity,
            output.unit,
          ],
        );
        createdOutputs.push(outputBatch.rows[0]);
      }

      await client.query("COMMIT");
      response
        .status(201)
        .json({
          ...production.rows[0],
          inputBatchCode: batch.batch_code,
          outputs: createdOutputs,
        });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
);

app.get(
  "/api/quality-inspections",
  authorize("quality:read"),
  async (_request, response) => {
    const result = await pool.query(
      `SELECT qi.id, qi.inspected_at AS "inspectedAt",
            qi.inspector_name AS "inspectorName", qi.status,
            qi.measurements, qi.notes, ib.id AS "inventoryBatchId",
            ib.batch_code AS "batchCode", ib.item_name AS "itemName"
     FROM quality_inspections qi
     JOIN inventory_batches ib ON ib.id = qi.inventory_batch_id
     ORDER BY qi.inspected_at DESC
     LIMIT 100`,
    );
    response.json(result.rows);
  },
);

app.post(
  "/api/quality-inspections",
  authorize("quality:write"),
  async (request, response) => {
    const input = qualityInspectionInputSchema.parse(request.body);
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const result = await client.query(
        `INSERT INTO quality_inspections
         (inventory_batch_id, inspector_name, status, measurements, notes)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, inspected_at AS "inspectedAt",
                 inspector_name AS "inspectorName", status, measurements, notes`,
        [
          input.inventoryBatchId,
          input.inspectorName,
          input.status,
          JSON.stringify(input.measurements),
          input.notes || null,
        ],
      );
      if (input.status === "failed") {
        await client.query(
          "UPDATE inventory_batches SET stock_status = 'quarantined' WHERE id = $1",
          [input.inventoryBatchId],
        );
      } else if (input.status === "passed") {
        await client.query(
          "UPDATE inventory_batches SET stock_status = 'available' WHERE id = $1",
          [input.inventoryBatchId],
        );
      }
      await client.query("COMMIT");
      response.status(201).json(result.rows[0]);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
);

app.get(
  "/api/customers",
  authorize("customers:read"),
  async (_request, response) => {
    const result = await pool.query(
      `SELECT id, customer_name AS "customerName", phone, email,
            created_at AS "createdAt"
     FROM customers ORDER BY customer_name`,
    );
    response.json(result.rows);
  },
);

app.post(
  "/api/customers",
  authorize("customers:write"),
  async (request, response) => {
    const input = customerInputSchema.parse(request.body);
    const result = await pool.query(
      `INSERT INTO customers (customer_name, phone, email)
     VALUES ($1, $2, $3)
     RETURNING id, customer_name AS "customerName", phone, email,
               created_at AS "createdAt"`,
      [input.customerName, input.phone || null, input.email || null],
    );
    response.status(201).json(result.rows[0]);
  },
);

app.get("/api/orders", authorize("orders:read"), async (_request, response) => {
  const result = await pool.query(
    `SELECT so.id, so.order_code AS "orderCode", so.status,
            so.order_date AS "orderDate", so.notes,
            c.id AS "customerId", c.customer_name AS "customerName",
            coalesce(sum(soi.quantity * soi.unit_price), 0)::numeric AS "totalAmount",
            json_agg(jsonb_build_object(
              'itemName', soi.item_name,
              'quantity', soi.quantity,
              'unitPrice', soi.unit_price
            ) ORDER BY soi.item_name) AS items
     FROM sales_orders so
     JOIN customers c ON c.id = so.customer_id
     LEFT JOIN sales_order_items soi ON soi.sales_order_id = so.id
     GROUP BY so.id, c.id
     ORDER BY so.created_at DESC
     LIMIT 100`,
  );
  response.json(result.rows);
});

app.get(
  "/api/reports",
  authorize("dashboard:read"),
  async (request, response) => {
    const parsed = reportQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return response.status(400).json({
        error: "The report date range is invalid.",
        details: parsed.error.issues,
      });
    }

    const { from, to } = parsed.data;
    const result = await pool.query(
      `WITH report_days AS (
       SELECT generate_series($1::date, $2::date, interval '1 day')::date AS day
     ),
     intake_daily AS (
       SELECT received_at::date AS day,
              count(*)::int AS deliveries,
              coalesce(sum(accepted_weight_kg), 0)::numeric AS accepted_kg,
              coalesce(sum(rejected_weight_kg), 0)::numeric AS rejected_kg,
              coalesce(sum(total_amount), 0)::numeric AS purchase_value_rwf
       FROM fruit_intakes
       WHERE received_at >= $1::date
         AND received_at < $2::date + interval '1 day'
       GROUP BY received_at::date
     ),
     production_input_daily AS (
       SELECT pb.completed_at::date AS day,
              count(DISTINCT pb.id)::int AS completed_runs,
              coalesce(sum(pbi.quantity_used), 0)::numeric AS fruit_processed_kg
       FROM production_batches pb
       JOIN production_batch_inputs pbi ON pbi.production_batch_id = pb.id
       WHERE pb.status = 'completed'
         AND pb.completed_at >= $1::date
         AND pb.completed_at < $2::date + interval '1 day'
       GROUP BY pb.completed_at::date
     ),
     production_oil_daily AS (
       SELECT pb.completed_at::date AS day,
              coalesce(sum(pbo.quantity_produced), 0)::numeric AS oil_produced_litres
       FROM production_batches pb
       JOIN production_batch_outputs pbo ON pbo.production_batch_id = pb.id
       JOIN inventory_batches ib ON ib.id = pbo.inventory_batch_id
       WHERE pb.status = 'completed'
         AND pb.completed_at >= $1::date
         AND pb.completed_at < $2::date + interval '1 day'
         AND pbo.unit = 'L'
         AND ib.item_name ILIKE '%oil%'
       GROUP BY pb.completed_at::date
     ),
     quality_daily AS (
       SELECT inspected_at::date AS day,
              count(*)::int AS inspections,
              count(*) FILTER (WHERE status = 'passed')::int AS passed,
              count(*) FILTER (WHERE status = 'failed')::int AS failed,
              count(*) FILTER (WHERE status = 'pending')::int AS pending
       FROM quality_inspections
       WHERE inspected_at >= $1::date
         AND inspected_at < $2::date + interval '1 day'
       GROUP BY inspected_at::date
     ),
     order_values AS (
       SELECT so.id, so.order_date, so.status,
              coalesce(sum(soi.quantity * soi.unit_price), 0)::numeric AS total_amount
       FROM sales_orders so
       LEFT JOIN sales_order_items soi ON soi.sales_order_id = so.id
       WHERE so.order_date BETWEEN $1::date AND $2::date
       GROUP BY so.id
     ),
     order_daily AS (
       SELECT order_date AS day,
              count(*)::int AS orders,
              count(*) FILTER (WHERE status IN ('draft', 'confirmed'))::int AS open_orders,
              coalesce(sum(total_amount) FILTER (WHERE status IN ('draft', 'confirmed')), 0)::numeric
                AS open_order_value_rwf
       FROM order_values
       GROUP BY order_date
     ),
     daily AS (
       SELECT d.day,
              coalesce(i.deliveries, 0)::int AS intake_deliveries,
              coalesce(i.accepted_kg, 0)::numeric AS accepted_kg,
              coalesce(i.rejected_kg, 0)::numeric AS rejected_kg,
              coalesce(i.purchase_value_rwf, 0)::numeric AS purchase_value_rwf,
              coalesce(p.completed_runs, 0)::int AS completed_runs,
              coalesce(p.fruit_processed_kg, 0)::numeric AS fruit_processed_kg,
              coalesce(oil.oil_produced_litres, 0)::numeric AS oil_produced_litres,
              coalesce(q.inspections, 0)::int AS inspections,
              coalesce(q.passed, 0)::int AS passed_inspections,
              coalesce(q.failed, 0)::int AS failed_inspections,
              coalesce(q.pending, 0)::int AS pending_inspections,
              coalesce(ord.orders, 0)::int AS orders,
              coalesce(ord.open_orders, 0)::int AS open_orders,
              coalesce(ord.open_order_value_rwf, 0)::numeric AS open_order_value_rwf
       FROM report_days d
       LEFT JOIN intake_daily i ON i.day = d.day
       LEFT JOIN production_input_daily p ON p.day = d.day
       LEFT JOIN production_oil_daily oil ON oil.day = d.day
       LEFT JOIN quality_daily q ON q.day = d.day
       LEFT JOIN order_daily ord ON ord.day = d.day
     )
     SELECT
       json_build_object(
         'intakes', json_build_object(
           'deliveries', coalesce(sum(intake_deliveries), 0),
           'acceptedKg', coalesce(sum(accepted_kg), 0)::text,
           'rejectedKg', coalesce(sum(rejected_kg), 0)::text,
           'purchaseValueRwf', coalesce(sum(purchase_value_rwf), 0)::text
         ),
         'production', json_build_object(
           'completedRuns', coalesce(sum(completed_runs), 0),
           'fruitProcessedKg', coalesce(sum(fruit_processed_kg), 0)::text,
           'oilProducedLitres', coalesce(sum(oil_produced_litres), 0)::text
         ),
         'quality', json_build_object(
           'inspections', coalesce(sum(inspections), 0),
           'passed', coalesce(sum(passed_inspections), 0),
           'failed', coalesce(sum(failed_inspections), 0),
           'pending', coalesce(sum(pending_inspections), 0)
         ),
         'orders', json_build_object(
           'orders', coalesce(sum(orders), 0),
           'openOrders', coalesce(sum(open_orders), 0),
           'openOrderValueRwf', coalesce(sum(open_order_value_rwf), 0)::text
         )
       ) AS totals,
       coalesce(json_agg(json_build_object(
         'date', day,
         'intakes', json_build_object(
           'deliveries', intake_deliveries,
           'acceptedKg', accepted_kg::text,
           'rejectedKg', rejected_kg::text,
           'purchaseValueRwf', purchase_value_rwf::text
         ),
         'production', json_build_object(
           'completedRuns', completed_runs,
           'fruitProcessedKg', fruit_processed_kg::text,
           'oilProducedLitres', oil_produced_litres::text
         ),
         'quality', json_build_object(
           'inspections', inspections,
           'passed', passed_inspections,
           'failed', failed_inspections,
           'pending', pending_inspections
         ),
         'orders', json_build_object(
           'orders', orders,
           'openOrders', open_orders,
           'openOrderValueRwf', open_order_value_rwf::text
         )
       ) ORDER BY day), '[]'::json) AS daily
     FROM daily`,
      [from, to],
    );

    const auth = (request as AuthenticatedRequest).auth!;
    const canReadIntakes = auth.permissions.includes("intakes:read");
    const canReadProduction = auth.permissions.includes("production:read");
    const canReadQuality = auth.permissions.includes("quality:read");
    const canReadOrders = auth.permissions.includes("orders:read");
    const report = result.rows[0];
    const visibleCategories = {
      intakes: canReadIntakes,
      production: canReadProduction,
      quality: canReadQuality,
      orders: canReadOrders,
    };
    response.json({
      from,
      to,
      totals: Object.fromEntries(
        Object.entries(visibleCategories).map(([category, visible]) => [
          category,
          visible ? report.totals[category] : null,
        ]),
      ),
      daily: report.daily.map((day: Record<string, unknown>) => ({
        date: day.date,
        ...Object.fromEntries(
          Object.entries(visibleCategories).map(([category, visible]) => [
            category,
            visible ? day[category] : null,
          ]),
        ),
      })),
    });
  },
);

app.post(
  "/api/orders",
  authorize("orders:write"),
  async (request, response) => {
    const input = orderInputSchema.parse(request.body);
    const client = await pool.connect();

    try {
      await client.query("BEGIN");
      const order = await client.query(
        `INSERT INTO sales_orders (order_code, customer_id, notes)
       VALUES ('ORD-' || to_char(clock_timestamp(), 'YYYYMMDDHH24MISSMS') || '-' || substr(gen_random_uuid()::text, 1, 8),
               $1, $2)
       RETURNING id, order_code AS "orderCode", status,
                 order_date AS "orderDate"`,
        [input.customerId, input.notes || null],
      );
      await client.query(
        `INSERT INTO sales_order_items (sales_order_id, item_name, quantity, unit_price)
       VALUES ($1, $2, $3, $4)`,
        [order.rows[0].id, input.itemName, input.quantity, input.unitPrice],
      );
      await client.query("COMMIT");
      response.status(201).json({
        ...order.rows[0],
        totalAmount: input.quantity * input.unitPrice,
      });
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    } finally {
      client.release();
    }
  },
);

app.get(
  "/api/dashboard",
  authorize("dashboard:read"),
  async (_request, response) => {
    const result = await pool.query(
      `WITH trend_days AS (
       SELECT generate_series(
         current_date - interval '6 days',
         current_date,
         interval '1 day'
       )::date AS day
     ),
     intake_trend AS (
       SELECT received_at::date AS day, sum(accepted_weight_kg)::numeric AS quantity
       FROM fruit_intakes
       WHERE received_at >= current_date - interval '6 days'
       GROUP BY received_at::date
     ),
     oil_trend AS (
       SELECT pb.completed_at::date AS day, sum(pbo.quantity_produced)::numeric AS quantity
       FROM production_batches pb
       JOIN production_batch_outputs pbo ON pbo.production_batch_id = pb.id
       JOIN inventory_batches ib ON ib.id = pbo.inventory_batch_id
       WHERE pb.status = 'completed'
         AND pb.completed_at >= current_date - interval '6 days'
         AND pbo.unit = 'L'
         AND ib.item_name ILIKE '%oil%'
       GROUP BY pb.completed_at::date
     ),
     activity AS (
       SELECT i.id, 'intake'::text AS type, i.intake_code AS code,
              f.full_name AS title, i.variety || ' avocado received' AS detail,
              i.received_at AS occurred_at
       FROM fruit_intakes i
       JOIN farmers f ON f.id = i.farmer_id
       UNION ALL
       SELECT pb.id, 'production', pb.batch_code, 'Production run',
              string_agg(ib.item_name, ', ' ORDER BY ib.item_name),
              pb.completed_at
       FROM production_batches pb
       JOIN production_batch_outputs pbo ON pbo.production_batch_id = pb.id
       JOIN inventory_batches ib ON ib.id = pbo.inventory_batch_id
       WHERE pb.status = 'completed'
       GROUP BY pb.id
       UNION ALL
       SELECT qi.id, 'quality', ib.batch_code, 'Quality inspection',
              initcap(qi.status) || ' · ' || ib.item_name, qi.inspected_at
       FROM quality_inspections qi
       JOIN inventory_batches ib ON ib.id = qi.inventory_batch_id
       UNION ALL
       SELECT so.id, 'order', so.order_code, c.customer_name,
              'Customer order · ' || initcap(so.status), so.created_at
       FROM sales_orders so
       JOIN customers c ON c.id = so.customer_id
     )
     SELECT
       (SELECT count(*)::int FROM farmers WHERE active) AS "farmerCount",
       (SELECT count(*)::int FROM fruit_intakes
        WHERE received_at >= now() - interval '7 days') AS "intakesLast7Days",
       (SELECT coalesce(sum(accepted_weight_kg), 0)::numeric FROM fruit_intakes
        WHERE received_at >= now() - interval '7 days') AS "acceptedFruitKgLast7Days",
       (SELECT count(*)::int FROM production_batches
        WHERE status = 'completed' AND completed_at >= now() - interval '7 days') AS "productionRunsLast7Days",
       (SELECT coalesce(sum(pbo.quantity_produced), 0)::numeric
        FROM production_batches pb
        JOIN production_batch_outputs pbo ON pbo.production_batch_id = pb.id
        JOIN inventory_batches ib ON ib.id = pbo.inventory_batch_id
        WHERE pb.status = 'completed'
          AND pb.completed_at >= now() - interval '7 days'
          AND pbo.unit = 'L' AND ib.item_name ILIKE '%oil%') AS "oilProducedLitresLast7Days",
       (SELECT coalesce(sum(quantity), 0)::numeric FROM inventory_batches
        WHERE unit = 'L' AND item_name ILIKE '%oil%'
          AND stock_status = 'available') AS "availableOilLitres",
       (SELECT count(*)::int FROM sales_orders
        WHERE status IN ('draft', 'confirmed')) AS "openOrders",
       (SELECT count(*)::int FROM inventory_batches
        WHERE stock_status = 'quarantined') AS "quarantinedBatches",
       (SELECT count(*)::int FROM quality_inspections
        WHERE status = 'pending') AS "pendingInspections",
       (SELECT coalesce(json_agg(json_build_object(
          'date', td.day,
          'acceptedFruitKg', coalesce(it.quantity, 0),
          'oilProducedLitres', coalesce(ot.quantity, 0)
        ) ORDER BY td.day), '[]'::json)
        FROM trend_days td
        LEFT JOIN intake_trend it ON it.day = td.day
        LEFT JOIN oil_trend ot ON ot.day = td.day) AS "weeklyTrend",
       (SELECT coalesce(json_agg(json_build_object(
          'batchCode', ranked.batch_code,
          'itemName', ranked.item_name,
          'quantity', ranked.quantity,
          'unit', ranked.unit,
          'location', ranked.location,
          'stockStatus', ranked.stock_status
        ) ORDER BY ranked.created_at DESC), '[]'::json)
        FROM (
          SELECT batch_code, item_name, quantity, unit, location, stock_status, created_at
          FROM inventory_batches
          WHERE quantity > 0
          ORDER BY created_at DESC
          LIMIT 6
        ) ranked) AS "recentBatches",
       (SELECT coalesce(json_agg(json_build_object(
          'id', recent.id,
          'type', recent.type,
          'code', recent.code,
          'title', recent.title,
          'detail', recent.detail,
          'occurredAt', recent.occurred_at
        ) ORDER BY recent.occurred_at DESC), '[]'::json)
        FROM (SELECT * FROM activity ORDER BY occurred_at DESC LIMIT 8) recent) AS "recentActivity"`,
    );
    response.json(result.rows[0]);
  },
);

app.use(
  (
    error: unknown,
    _request: express.Request,
    response: express.Response,
    _next: express.NextFunction,
  ) => {
    if (error instanceof z.ZodError) {
      response
        .status(400)
        .json({ error: "Invalid request", details: error.issues });
      return;
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23503"
    ) {
      response
        .status(400)
        .json({ error: "A selected related record does not exist." });
      return;
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23514"
    ) {
      response
        .status(400)
        .json({
          error: "The submitted values do not satisfy a database constraint.",
        });
      return;
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      response
        .status(409)
        .json({ error: "A record with the same unique value already exists." });
      return;
    }
    console.error("API request failed:", error);
    response
      .status(500)
      .json({ error: "An unexpected server error occurred." });
  },
);

const server = app.listen(config.API_PORT, () => {
  console.info(`Avocado factory API listening on port ${config.API_PORT}.`);
});

async function shutdown() {
  server.close();
  await pool.end();
}

process.on("SIGINT", () => void shutdown());
process.on("SIGTERM", () => void shutdown());
