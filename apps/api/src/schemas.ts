import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  password: z.string().min(1).max(72).refine((password) => Buffer.byteLength(password, "utf8") <= 72),
});

const passwordSchema = z.string().min(12).max(72)
  .refine((password) => Buffer.byteLength(password, "utf8") <= 72);
const roleIdSchema = z.enum(["admin", "production_manager", "finance", "operations_manager"]);

export const forgotPasswordRequestSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  roleId: roleIdSchema,
});

export const changePasswordSchema = z.object({
  newPassword: passwordSchema,
});

export const resolvePasswordResetSchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("reset"), temporaryPassword: passwordSchema }),
  z.object({ action: z.literal("dismiss") }),
]);

export const userCreateSchema = z.object({
  email: z.string().trim().email().max(254).transform((email) => email.toLowerCase()),
  fullName: z.string().trim().min(1).max(160),
  password: passwordSchema,
  roles: z.array(roleIdSchema).min(1).max(4),
});

export const userUpdateSchema = z.object({
  active: z.boolean(),
  roles: z.array(roleIdSchema).min(1).max(4),
});

export const farmerInputSchema = z.object({
  fullName: z.string().trim().min(1).max(160),
  phone: z.string().trim().max(40).optional().default(""),
  village: z.string().trim().max(120).optional().default(""),
});

export const intakeInputSchema = z.object({
  farmerId: z.string().uuid(),
  variety: z.string().trim().min(1).max(80),
  grossWeightKg: z.number().positive().max(99_999_999_999.999),
  tareWeightKg: z.number().nonnegative().max(99_999_999_999.999),
  rejectedWeightKg: z.number().nonnegative().max(99_999_999_999.999).default(0),
  dryMatterPercent: z.number().min(0).max(100).nullable().default(null),
  pricePerKg: z.number().nonnegative().max(999_999_999_999.99).default(0),
}).refine(
  (intake) => intake.grossWeightKg >= intake.tareWeightKg,
  { message: "Gross weight must be greater than or equal to tare weight.", path: ["grossWeightKg"] },
).refine(
  (intake) => intake.rejectedWeightKg <= intake.grossWeightKg - intake.tareWeightKg,
  { message: "Rejected weight cannot exceed net weight.", path: ["rejectedWeightKg"] },
).refine(
  (intake) => (intake.grossWeightKg - intake.tareWeightKg - intake.rejectedWeightKg) * intake.pricePerKg <= 999_999_999_999.99,
  { message: "The intake amount exceeds the supported maximum.", path: ["pricePerKg"] },
);

export const productionInputSchema = z.object({
  inputBatchId: z.string().uuid(),
  inputQuantityKg: z.number().positive().max(99_999_999_999.999),
  oilQuantityLitres: z.number().positive().max(99_999_999_999.999),
  pomaceQuantityKg: z.number().nonnegative().max(99_999_999_999.999).default(0),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const qualityInspectionInputSchema = z.object({
  inventoryBatchId: z.string().uuid(),
  inspectorName: z.string().trim().min(1).max(160),
  status: z.enum(["pending", "passed", "failed"]),
  measurements: z.record(z.string(), z.union([z.string().max(200), z.number().finite().nonnegative()]))
    .superRefine((measurements, context) => {
      for (const [name, value] of Object.entries(measurements)) {
        if (name.endsWith("Percent") && typeof value === "number" && value > 100) {
          context.addIssue({
            code: "custom",
            path: [name],
            message: "Percentage measurements cannot exceed 100.",
          });
        }
      }
    }),
  notes: z.string().trim().max(1000).optional().default(""),
});

export const customerInputSchema = z.object({
  customerName: z.string().trim().min(1).max(160),
  phone: z.string().trim().max(40).optional().default(""),
  email: z.email().max(254).or(z.literal("")).optional().default(""),
});

export const orderInputSchema = z.object({
  customerId: z.string().uuid(),
  itemName: z.string().trim().min(1).max(160),
  quantity: z.number().positive().max(99_999_999_999.999),
  unitPrice: z.number().nonnegative().max(999_999_999_999.99),
  notes: z.string().trim().max(1000).optional().default(""),
}).refine(
  (order) => order.quantity * order.unitPrice <= 999_999_999_999.99,
  { message: "The order amount exceeds the supported maximum.", path: ["unitPrice"] },
);

const reportDateSchema = z.string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format.")
  .refine((value) => {
    const timestamp = Date.parse(`${value}T00:00:00.000Z`);
    return Number.isFinite(timestamp) && new Date(timestamp).toISOString().slice(0, 10) === value;
  }, "Date must be a valid calendar date.");

export const reportQuerySchema = z.object({
  from: reportDateSchema,
  to: reportDateSchema,
}).refine(
  ({ from, to }) => from <= to,
  { message: "Start date must be on or before end date.", path: ["to"] },
).refine(
  ({ from, to }) => (Date.parse(`${to}T00:00:00.000Z`) - Date.parse(`${from}T00:00:00.000Z`)) / 86_400_000 <= 365,
  { message: "Date range cannot exceed 366 days.", path: ["to"] },
);
