import { z } from "zod";

export const discountTypeSchema = z.enum(["percent", "fixed"]);
export type DiscountType = z.infer<typeof discountTypeSchema>;

export type DiscountRule = {
  id: string;
  code: string;
  type: DiscountType;
  value: number;
  minOrder: number;
  maxUses: number | null;
  usesCount: number;
  active: boolean;
  expiresAt: string | null;
};

export const discountInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(2, "Code must be at least 2 characters")
      .max(32, "Code is too long")
      .regex(/^[A-Z0-9_-]+$/, "Use only letters, numbers, hyphens, or underscores"),
    type: discountTypeSchema,
    value: z.coerce.number().int().min(1, "Value must be at least 1"),
    minOrder: z.coerce.number().int().min(0).max(500000).default(0),
    maxUses: z
      .union([z.coerce.number().int().min(1).max(1000000), z.literal(""), z.null()])
      .optional()
      .transform((v) => (v === "" || v === undefined ? null : v)),
    active: z.boolean().default(true),
    expiresAt: z
      .string()
      .trim()
      .optional()
      .nullable()
      .transform((v) => (v ? v : null)),
  })
  .strict()
  .refine((d) => (d.type === "percent" ? d.value <= 90 : d.value <= 500000), {
    message: "Percentage discount cannot exceed 90%",
    path: ["value"],
  });

export type DiscountValidationResult =
  | {
      valid: true;
      code: string;
      type: DiscountType;
      value: number;
      discountAmount: number;
      finalTotal: number;
      label: string;
    }
  | {
      valid: false;
      message: string;
    };

export function evaluateDiscount(
  rule: DiscountRule | null,
  subtotal: number,
  nowMs = Date.now(),
): DiscountValidationResult {
  if (!rule || !rule.active) {
    return { valid: false, message: "Discount code is invalid or inactive." };
  }
  if (rule.expiresAt) {
    const normalized = /^\d{4}-\d{2}-\d{2}$/.test(rule.expiresAt)
      ? `${rule.expiresAt}T23:59:59.999Z`
      : rule.expiresAt;
    const exp = Date.parse(normalized);
    if (!Number.isNaN(exp) && exp < nowMs) {
      return { valid: false, message: "This discount code has expired." };
    }
  }
  if (rule.maxUses !== null && rule.usesCount >= rule.maxUses) {
    return { valid: false, message: "This discount code has reached its usage limit." };
  }
  if (subtotal < rule.minOrder) {
    return {
      valid: false,
      message: `Minimum order of Rs. ${rule.minOrder.toLocaleString("en-US")} required for ${rule.code}.`,
    };
  }

  const rawDiscount =
    rule.type === "percent"
      ? Math.round((subtotal * rule.value) / 100)
      : rule.value;
  const discountAmount = Math.max(0, Math.min(subtotal, rawDiscount));
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const label =
    rule.type === "percent"
      ? `${rule.value}% off`
      : `Rs. ${rule.value.toLocaleString("en-US")} off`;

  return {
    valid: true,
    code: rule.code,
    type: rule.type,
    value: rule.value,
    discountAmount,
    finalTotal,
    label,
  };
}

export function discountPercentOff(
  price: number,
  compareAtPrice?: number | null,
): number | null {
  if (!compareAtPrice || compareAtPrice <= price) return null;
  const pct = Math.round(((compareAtPrice - price) / compareAtPrice) * 100);
  return pct >= 1 ? pct : null;
}
