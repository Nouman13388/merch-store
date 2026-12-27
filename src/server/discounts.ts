import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import {
  discountInputSchema,
  evaluateDiscount,
} from "../features/checkout/discountModel";
import type {
  DiscountRule,
  DiscountValidationResult,
} from "../features/checkout/discountModel";
import { requireAdmin } from "./auth";
import { getEnv } from "./env";
import type { AppEnv } from "./env";
import { enforceRateLimit, getClientIp, isAllowedOrigin } from "./security";

type DiscountRow = {
  id: string;
  code: string;
  type: "percent" | "fixed";
  value: number;
  min_order: number;
  max_uses: number | null;
  uses_count: number;
  active: number;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export type AdminDiscount = DiscountRule & {
  createdAt: string;
  updatedAt: string;
};

function rowToDiscount(row: DiscountRow): AdminDiscount {
  return {
    id: row.id,
    code: row.code,
    type: row.type,
    value: Number(row.value),
    minOrder: Number(row.min_order) || 0,
    maxUses: row.max_uses === null ? null : Number(row.max_uses),
    usesCount: Number(row.uses_count) || 0,
    active: Boolean(row.active),
    expiresAt: row.expires_at,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function findDiscountByCode(
  env: AppEnv,
  rawCode: string,
): Promise<AdminDiscount | null> {
  const code = rawCode.trim().toUpperCase();
  if (!code || !env.DB) return null;
  const row = await env.DB.prepare(
    `SELECT * FROM discounts WHERE code = ?1 LIMIT 1`,
  )
    .bind(code)
    .first<DiscountRow>();
  return row ? rowToDiscount(row) : null;
}

// ---------- Public Storefront Promo Validation ----------

const validatePromoSchema = z.object({
  code: z.string().trim().min(1).max(32),
  subtotal: z.coerce.number().int().min(0).max(10000000),
});

export const validateDiscountCodeFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => validatePromoSchema.parse(raw))
  .handler(async ({ data }): Promise<DiscountValidationResult> => {
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) {
      return { valid: false, message: "Invalid request origin." };
    }
    const ip = getClientIp(request);
    const allowed = await enforceRateLimit(env.CHECKOUT_LIMITER, `promo:${ip}`);
    if (!allowed) {
      return { valid: false, message: "Too many attempts. Try again shortly." };
    }
    const rule = await findDiscountByCode(env, data.code);
    return evaluateDiscount(rule, data.subtotal);
  });

// ---------- Admin Discount Management ----------

export const listAdminDiscountsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminDiscount[]> => {
    await requireAdmin();
    const env = getEnv();
    const res = await env.DB.prepare(
      `SELECT * FROM discounts ORDER BY created_at DESC`,
    ).all<DiscountRow>();
    return (res.results ?? []).map(rowToDiscount);
  },
);

export const createAdminDiscountFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => discountInputSchema.parse(raw))
  .handler(async ({ data }): Promise<AdminDiscount> => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) throw new Error("Invalid request origin.");

    const id = `disc-${crypto.randomUUID().slice(0, 8)}`;
    const now = new Date().toISOString();

    try {
      await env.DB.prepare(
        `INSERT INTO discounts
          (id, code, type, value, min_order, max_uses, uses_count, active, expires_at, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, 0, ?7, ?8, ?9, ?9)`,
      )
        .bind(
          id,
          data.code,
          data.type,
          data.value,
          data.minOrder,
          data.maxUses,
          data.active ? 1 : 0,
          data.expiresAt,
          now,
        )
        .run();
    } catch {
      throw new Error(`Discount code "${data.code}" already exists.`);
    }

    const row = await env.DB.prepare(`SELECT * FROM discounts WHERE id = ?1`)
      .bind(id)
      .first<DiscountRow>();
    if (!row) throw new Error("Could not save discount.");
    return rowToDiscount(row);
  });

const toggleSchema = z.object({
  id: z.string().trim().min(1).max(60),
  active: z.boolean(),
});

export const toggleAdminDiscountFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => toggleSchema.parse(raw))
  .handler(async ({ data }) => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) throw new Error("Invalid request origin.");
    await env.DB.prepare(
      `UPDATE discounts SET active = ?1, updated_at = ?2 WHERE id = ?3`,
    )
      .bind(data.active ? 1 : 0, new Date().toISOString(), data.id)
      .run();
    return { id: data.id, active: data.active };
  });

const deleteSchema = z.object({ id: z.string().trim().min(1).max(60) });

export const deleteAdminDiscountFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => deleteSchema.parse(raw))
  .handler(async ({ data }) => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) throw new Error("Invalid request origin.");
    await env.DB.prepare(`DELETE FROM discounts WHERE id = ?1`).bind(data.id).run();
    return { deleted: true, id: data.id };
  });
