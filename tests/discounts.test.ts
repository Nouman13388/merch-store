import test from "node:test";
import assert from "node:assert/strict";
import {
  discountInputSchema,
  discountPercentOff,
  evaluateDiscount,
  type DiscountRule,
} from "../src/features/checkout/discountModel.ts";
import { buildOrderItems } from "../src/features/checkout/orderModel.ts";

const baseRule: DiscountRule = {
  id: "disc-1",
  code: "REDLINE15",
  type: "percent",
  value: 15,
  minOrder: 5000,
  maxUses: 100,
  usesCount: 10,
  active: true,
  expiresAt: "2027-01-31",
};

test("discountInputSchema normalizes codes and enforces bounds", () => {
  const ok = discountInputSchema.safeParse({
    code: " redline15 ",
    type: "percent",
    value: 15,
    minOrder: 5000,
    maxUses: "",
    active: true,
    expiresAt: "",
  });
  assert.equal(ok.success, true);
  if (ok.success) {
    assert.equal(ok.data.code, "REDLINE15");
    assert.equal(ok.data.maxUses, null);
    assert.equal(ok.data.expiresAt, null);
  }

  assert.equal(
    discountInputSchema.safeParse({
      code: "BAD CODE!",
      type: "percent",
      value: 10,
    }).success,
    false,
  );
  assert.equal(
    discountInputSchema.safeParse({
      code: "HUGE",
      type: "percent",
      value: 95,
    }).success,
    false,
  );
});

test("evaluateDiscount calculates percentage, fixed caps, expiry, min order, and usage limits", () => {
  const now = Date.parse("2027-01-31T15:00:00.000Z");

  const pct = evaluateDiscount(baseRule, 10000, now);
  assert.equal(pct.valid, true);
  if (pct.valid) {
    assert.equal(pct.discountAmount, 1500);
    assert.equal(pct.finalTotal, 8500);
    assert.equal(pct.label, "15% off");
  }

  // Fixed discount caps at subtotal (never negative)
  const fixed = evaluateDiscount(
    { ...baseRule, type: "fixed", value: 8000, minOrder: 0 },
    6500,
    now,
  );
  assert.equal(fixed.valid, true);
  if (fixed.valid) {
    assert.equal(fixed.discountAmount, 6500);
    assert.equal(fixed.finalTotal, 0);
  }

  // Min order failure
  assert.equal(evaluateDiscount(baseRule, 4000, now).valid, false);
  // Inactive failure
  assert.equal(evaluateDiscount({ ...baseRule, active: false }, 10000, now).valid, false);
  // Usage limit reached
  assert.equal(evaluateDiscount({ ...baseRule, usesCount: 100 }, 10000, now).valid, false);
  // Expired after end of expiry day
  assert.equal(
    evaluateDiscount(baseRule, 10000, Date.parse("2027-02-01T00:00:01.000Z")).valid,
    false,
  );
});

test("discountPercentOff returns clean percentage savings", () => {
  assert.equal(discountPercentOff(6500, 8000), 19);
  assert.equal(discountPercentOff(6500, 6500), null);
  assert.equal(discountPercentOff(6500, null), null);
});

test("buildOrderItems supports dynamic D1 productMap with custom sale prices", () => {
  const customMap = new Map([
    [
      "custom-jacket",
      {
        id: "custom-jacket",
        slug: "custom-jacket",
        name: "Custom Track Jacket",
        subtitle: "Limited drop",
        category: "Racing" as const,
        price: 5500,
        compareAtPrice: 7000,
        stockCount: 12,
        colors: ["Black"],
        colorTags: ["Black"],
        sizes: ["M", "L"],
        inStock: true,
        badges: [],
        images: [{ src: "/images/r1.webp", alt: "Custom", width: 900, height: 1125 }],
        details: "Custom D1 jacket",
        features: ["Full-grain leather"],
      },
    ],
  ]);

  const built = buildOrderItems(
    [{ productId: "custom-jacket", color: "Black", size: "M", qty: 2 }],
    customMap,
  );
  assert.equal(built.subtotal, 11000);
  assert.equal(built.items[0].unitPrice, 5500);
  assert.equal(built.items[0].productName, "Custom Track Jacket");
});
