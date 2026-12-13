import assert from "node:assert/strict";
import test from "node:test";
import { permissionsForRoles } from "./auth.js";
import {
  changePasswordSchema,
  forgotPasswordRequestSchema,
  loginSchema,
  resolvePasswordResetSchema,
  userCreateSchema,
  userUpdateSchema,
} from "./schemas.js";

test("role permissions aggregate without duplicates for multi-role users", () => {
  const permissions = permissionsForRoles(["production_manager", "operations_manager"]);
  assert.ok(permissions.includes("production:write"));
  assert.ok(permissions.includes("intakes:write"));
  assert.equal(permissions.filter((permission) => permission === "dashboard:read").length, 1);
  assert.ok(!permissions.includes("users:manage"));
});

test("finance can read operational modules but cannot write", () => {
  const permissions = permissionsForRoles(["finance"]);
  assert.ok(permissions.includes("orders:read"));
  assert.ok(!permissions.includes("orders:write"));
});

test("login normalizes email and rejects an empty password", () => {
  assert.equal(loginSchema.parse({ email: " USER@example.com ", password: "pass" }).email, "user@example.com");
  assert.equal(loginSchema.safeParse({ email: "user@example.com", password: "" }).success, false);
});

test("user creation requires strong passwords and at least one valid role", () => {
  const valid = { email: "new@example.com", fullName: "Factory User", password: "long-enough-password", roles: ["finance"] };
  assert.equal(userCreateSchema.safeParse(valid).success, true);
  assert.equal(userCreateSchema.safeParse({ ...valid, password: "short" }).success, false);
  assert.equal(userCreateSchema.safeParse({ ...valid, password: "a".repeat(73) }).success, false);
  assert.equal(userCreateSchema.safeParse({ ...valid, password: "é".repeat(37) }).success, false);
  assert.equal(userCreateSchema.safeParse({ ...valid, roles: [] }).success, false);
});

test("user updates require at least one role", () => {
  assert.equal(userUpdateSchema.safeParse({ active: true, roles: [] }).success, false);
});

test("password reset requests normalize email and require a recognized role", () => {
  const parsed = forgotPasswordRequestSchema.parse({ email: " USER@example.com ", roleId: "finance" });
  assert.equal(parsed.email, "user@example.com");
  assert.equal(forgotPasswordRequestSchema.safeParse({ email: "user@example.com", roleId: "owner" }).success, false);
});

test("password reset resolution requires a strong temporary password or a dismiss action", () => {
  assert.equal(resolvePasswordResetSchema.safeParse({
    action: "reset",
    temporaryPassword: "temporary-password-123",
  }).success, true);
  assert.equal(resolvePasswordResetSchema.safeParse({
    action: "reset",
    temporaryPassword: "short",
  }).success, false);
  assert.equal(resolvePasswordResetSchema.safeParse({ action: "dismiss" }).success, true);
});

test("password changes reject overlong UTF-8 passwords", () => {
  assert.equal(changePasswordSchema.safeParse({ newPassword: "é".repeat(37) }).success, false);
});
