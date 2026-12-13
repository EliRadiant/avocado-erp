import assert from "node:assert/strict";
import test from "node:test";
import {
  intakeInputSchema,
  orderInputSchema,
  productionInputSchema,
  qualityInspectionInputSchema,
  reportQuerySchema,
} from "./schemas.js";

const validIntake = {
  farmerId: "78ec9ac1-4efb-411e-9907-4e16a2a546fc",
  variety: "Hass",
  grossWeightKg: 1000,
  tareWeightKg: 100,
  rejectedWeightKg: 50,
  dryMatterPercent: 24,
  pricePerKg: 800,
};

test("intake input accepts a delivery with valid net and rejected weights", () => {
  const parsed = intakeInputSchema.parse(validIntake);
  assert.equal(parsed.grossWeightKg - parsed.tareWeightKg - parsed.rejectedWeightKg, 850);
});

test("intake input rejects tare weight greater than gross weight", () => {
  const parsed = intakeInputSchema.safeParse({ ...validIntake, tareWeightKg: 1001 });
  assert.equal(parsed.success, false);
});

test("intake input rejects rejected weight greater than net weight", () => {
  const parsed = intakeInputSchema.safeParse({ ...validIntake, rejectedWeightKg: 901 });
  assert.equal(parsed.success, false);
});

test("production input requires positive fruit and oil quantities", () => {
  const parsed = productionInputSchema.safeParse({
    inputBatchId: "78ec9ac1-4efb-411e-9907-4e16a2a546fc",
    inputQuantityKg: 0,
    oilQuantityLitres: 10,
  });
  assert.equal(parsed.success, false);
});

test("quality inspection rejects unsupported result statuses", () => {
  const parsed = qualityInspectionInputSchema.safeParse({
    inventoryBatchId: "78ec9ac1-4efb-411e-9907-4e16a2a546fc",
    inspectorName: "Lab technician",
    status: "released",
    measurements: {},
  });
  assert.equal(parsed.success, false);
});

test("quality inspection rejects percentage measurements above 100", () => {
  const parsed = qualityInspectionInputSchema.safeParse({
    inventoryBatchId: "78ec9ac1-4efb-411e-9907-4e16a2a546fc",
    inspectorName: "Lab technician",
    status: "passed",
    measurements: { dryMatterPercent: 101 },
  });
  assert.equal(parsed.success, false);
});

test("order registration requires a positive quantity", () => {
  const parsed = orderInputSchema.safeParse({
    customerId: "78ec9ac1-4efb-411e-9907-4e16a2a546fc",
    itemName: "Avocado oil 500 ml",
    quantity: 0,
    unitPrice: 3500,
  });
  assert.equal(parsed.success, false);
});

test("report query accepts a valid date range up to 366 days", () => {
  const parsed = reportQuerySchema.safeParse({ from: "2025-01-01", to: "2026-01-01" });
  assert.equal(parsed.success, true);
});

test("report query rejects invalid, reversed, or overly long date ranges", () => {
  assert.equal(reportQuerySchema.safeParse({ from: "2025-02-29", to: "2025-03-01" }).success, false);
  assert.equal(reportQuerySchema.safeParse({ from: "2025-02-02", to: "2025-02-01" }).success, false);
  assert.equal(reportQuerySchema.safeParse({ from: "2024-01-01", to: "2025-01-02" }).success, false);
});
