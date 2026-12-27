import { z } from "zod";
import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { activeSeedProducts, products as seedProducts } from "../data/products";
import type { Product, ProductImage } from "../data/products";
import { requireAdmin } from "./auth";
import { getEnv } from "./env";
import type { AppEnv } from "./env";
import { isAllowedOrigin } from "./security";

export type ProductStatus = "active" | "draft" | "archived";

export type AdminProduct = Product & {
  status: ProductStatus;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
};

type ProductRow = {
  id: string;
  slug: string;
  name: string;
  category: string;
  price: number;
  compare_at_price: number | null;
  stock_count: number;
  status: ProductStatus;
  color: string;
  color_tags: string;
  sizes: string;
  images: string;
  subtitle: string;
  details: string;
  features: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

function safeJsonArray<T>(raw: string, fallback: T[]): T[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function rowToProduct(row: ProductRow): AdminProduct {
  const stockCount = Math.max(0, Number(row.stock_count) || 0);
  const price = Math.max(0, Number(row.price) || 0);
  const compareAtPrice =
    row.compare_at_price !== null && Number(row.compare_at_price) > 0
      ? Number(row.compare_at_price)
      : undefined;
  const colors = [row.color || "Black"];
  const colorTags = safeJsonArray<string>(row.color_tags, colors);
  const sizes = safeJsonArray<string>(row.sizes, ["S", "M", "L", "XL"]);
  const images = safeJsonArray<ProductImage>(row.images, []);
  const features = safeJsonArray<string>(row.features, []);
  const inStock = stockCount > 0;
  const pct =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : 0;
  const badges = !inStock
    ? ["Out of stock"]
    : pct >= 5
      ? [`-${pct}%`]
      : [];

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category as Product["category"],
    price,
    compareAtPrice,
    inStock,
    stockCount,
    colors,
    colorTags: colorTags.length ? colorTags : colors,
    sizes: sizes.length ? sizes : ["S", "M", "L", "XL"],
    images,
    badges,
    subtitle: row.subtitle,
    details: row.details,
    features,
    status: row.status,
    sortOrder: Number(row.sort_order) || 0,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

let productsSeededInIsolate = false;

/**
 * Seeds the D1 `products` table from static `src/data/products.ts` on first boot
 * if empty, ensuring zero-downtime migration from static catalog to D1.
 */
export async function ensureProductsSeeded(env: AppEnv): Promise<void> {
  if (!env.DB || productsSeededInIsolate) return;
  const countRow = await env.DB.prepare(
    `SELECT COUNT(*) as cnt FROM products`,
  ).first<{ cnt: number }>();
  if (countRow && Number(countRow.cnt) > 0) {
    productsSeededInIsolate = true;
    return;
  }

  const now = new Date().toISOString();
  const statements = seedProducts.map((p, index) =>
    env.DB.prepare(
      `INSERT OR IGNORE INTO products
        (id, slug, name, category, price, compare_at_price, stock_count, status, color, color_tags, sizes, images, subtitle, details, features, sort_order, created_at, updated_at)
       VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?17)`,
    ).bind(
      p.id,
      p.slug,
      p.name,
      p.category,
      p.price,
      p.compareAtPrice ?? null,
      p.stockCount,
      p.defaultStatus ?? "active",
      p.colors[0] || "Black",
      JSON.stringify(p.colorTags),
      JSON.stringify(p.sizes),
      JSON.stringify(p.images),
      p.subtitle,
      p.details,
      JSON.stringify(p.features),
      index,
      now,
    ),
  );
  if (statements.length) {
    await env.DB.batch(statements);
  }
  productsSeededInIsolate = true;
}

export async function getActiveProductsFromDb(env: AppEnv): Promise<Product[]> {
  try {
    if (!env.DB) return activeSeedProducts;
    await ensureProductsSeeded(env);
    const res = await env.DB.prepare(
      `SELECT * FROM products WHERE status = 'active' ORDER BY sort_order ASC, created_at DESC`,
    ).all<ProductRow>();
    const list = (res.results ?? []).map(rowToProduct);
    return list.length ? list : activeSeedProducts;
  } catch (error) {
    console.error("D1 products load fallback", {
      error: error instanceof Error ? error.message : "unknown",
    });
    return activeSeedProducts;
  }
}

export async function getProductBySlugFromDb(
  env: AppEnv,
  slug: string,
): Promise<Product | null> {
  try {
    if (!env.DB) return activeSeedProducts.find((p) => p.slug === slug) ?? null;
    await ensureProductsSeeded(env);
    const row = await env.DB.prepare(
      `SELECT * FROM products WHERE slug = ?1 AND status = 'active' LIMIT 1`,
    )
      .bind(slug)
      .first<ProductRow>();
    return row ? rowToProduct(row) : null;
  } catch {
    return activeSeedProducts.find((p) => p.slug === slug) ?? null;
  }
}

export async function getProductMapByIds(
  env: AppEnv,
  ids: string[],
): Promise<Map<string, Product>> {
  const unique = [...new Set(ids)];
  const map = new Map<string, Product>();
  if (!unique.length) return map;
  if (!env.DB) {
    for (const p of seedProducts) {
      if (unique.includes(p.id)) map.set(p.id, p);
    }
    return map;
  }
  await ensureProductsSeeded(env);
  const placeholders = unique.map((_, i) => `?${i + 1}`).join(",");
  const res = await env.DB.prepare(
    `SELECT * FROM products WHERE id IN (${placeholders}) AND status = 'active'`,
  )
    .bind(...unique)
    .all<ProductRow>();
  for (const row of res.results ?? []) {
    const p = rowToProduct(row);
    map.set(p.id, p);
  }
  return map;
}

// ---------- Public Storefront Server Functions ----------

export const listStoreProductsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<Product[]> => {
    return getActiveProductsFromDb(getEnv());
  },
);

const slugSchema = z.object({ slug: z.string().trim().min(1).max(120) });

export const getStoreProductBySlugFn = createServerFn({ method: "GET" })
  .validator((raw: unknown) => slugSchema.parse(raw))
  .handler(async ({ data }): Promise<{ product: Product | null; related: Product[] }> => {
    const env = getEnv();
    const product = await getProductBySlugFromDb(env, data.slug);
    if (!product) return { product: null, related: [] };
    const all = await getActiveProductsFromDb(env);
    const related = all.filter((p) => p.id !== product.id).slice(0, 4);
    return { product, related };
  });

// ---------- Admin Product Management Server Functions ----------

const imageSchema = z.object({
  src: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .refine(
      (s) => s.startsWith("/images/") || /^https:\/\/[^\s]+$/i.test(s),
      "Image must be a /images/ asset or https:// URL",
    ),
  alt: z.string().trim().min(1).max(200),
  width: z.coerce.number().int().min(100).max(4000).default(960),
  height: z.coerce.number().int().min(100).max(4000).default(1200),
});

export const adminProductInputSchema = z
  .object({
    id: z.string().trim().max(60).optional(),
    name: z.string().trim().min(2, "Product name is required").max(120),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .min(2, "Slug is required")
      .max(120)
      .regex(/^[a-z0-9-]+$/, "Slug may only contain lowercase letters, numbers, and hyphens"),
    category: z.enum(["Clean Leather", "Racing"]),
    price: z.coerce.number().int().min(1, "Price must be positive").max(500000),
    compareAtPrice: z
      .union([z.coerce.number().int().min(0).max(500000), z.literal(""), z.null()])
      .optional()
      .transform((v) => (v === "" || v === undefined || v === 0 ? null : v)),
    stockCount: z.coerce.number().int().min(0, "Stock cannot be negative").max(100000),
    status: z.enum(["active", "draft", "archived"]).default("active"),
    color: z.string().trim().min(1).max(40),
    colorTags: z.array(z.string().trim().min(1).max(40)).min(1).max(10),
    sizes: z.array(z.string().trim().min(1).max(16)).min(1).max(12),
    images: z.array(imageSchema).min(1, "Select at least one image").max(10),
    subtitle: z.string().trim().max(200).default(""),
    details: z.string().trim().min(5, "Description is required").max(2000),
    features: z.array(z.string().trim().min(1).max(200)).max(15).default([]),
    sortOrder: z.coerce.number().int().min(0).max(10000).default(100),
  })
  .strict();

export type AdminProductInput = z.infer<typeof adminProductInputSchema>;

export const listAdminProductsFn = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminProduct[]> => {
    await requireAdmin();
    const env = getEnv();
    await ensureProductsSeeded(env);
    const res = await env.DB.prepare(
      `SELECT * FROM products ORDER BY sort_order ASC, created_at DESC`,
    ).all<ProductRow>();
    return (res.results ?? []).map(rowToProduct);
  },
);

const idSchema = z.object({ id: z.string().trim().min(1).max(60) });

export const getAdminProductFn = createServerFn({ method: "GET" })
  .validator((raw: unknown) => idSchema.parse(raw))
  .handler(async ({ data }): Promise<AdminProduct | null> => {
    await requireAdmin();
    const env = getEnv();
    await ensureProductsSeeded(env);
    const row = await env.DB.prepare(
      `SELECT * FROM products WHERE id = ?1 LIMIT 1`,
    )
      .bind(data.id)
      .first<ProductRow>();
    return row ? rowToProduct(row) : null;
  });

export const saveAdminProductFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => adminProductInputSchema.parse(raw))
  .handler(async ({ data }): Promise<AdminProduct> => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) throw new Error("Invalid request origin.");
    await ensureProductsSeeded(env);

    const now = new Date().toISOString();
    const isEdit = Boolean(data.id);
    const id =
      data.id ||
      `rl-${data.slug.slice(0, 24)}-${crypto.randomUUID().slice(0, 4)}`;

    if (isEdit) {
      await env.DB.prepare(
        `UPDATE products
         SET slug=?1, name=?2, category=?3, price=?4, compare_at_price=?5, stock_count=?6,
             status=?7, color=?8, color_tags=?9, sizes=?10, images=?11, subtitle=?12,
             details=?13, features=?14, sort_order=?15, updated_at=?16
         WHERE id=?17`,
      )
        .bind(
          data.slug,
          data.name,
          data.category,
          data.price,
          data.compareAtPrice,
          data.stockCount,
          data.status,
          data.color,
          JSON.stringify(data.colorTags),
          JSON.stringify(data.sizes),
          JSON.stringify(data.images),
          data.subtitle,
          data.details,
          JSON.stringify(data.features),
          data.sortOrder,
          now,
          id,
        )
        .run();
    } else {
      await env.DB.prepare(
        `INSERT INTO products
          (id, slug, name, category, price, compare_at_price, stock_count, status, color, color_tags, sizes, images, subtitle, details, features, sort_order, created_at, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, ?16, ?17, ?17)`,
      )
        .bind(
          id,
          data.slug,
          data.name,
          data.category,
          data.price,
          data.compareAtPrice,
          data.stockCount,
          data.status,
          data.color,
          JSON.stringify(data.colorTags),
          JSON.stringify(data.sizes),
          JSON.stringify(data.images),
          data.subtitle,
          data.details,
          JSON.stringify(data.features),
          data.sortOrder,
          now,
        )
        .run();
    }

    const row = await env.DB.prepare(`SELECT * FROM products WHERE id = ?1 LIMIT 1`)
      .bind(id)
      .first<ProductRow>();
    if (!row) throw new Error("Failed to save product.");
    return rowToProduct(row);
  });

export const deleteAdminProductFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => idSchema.parse(raw))
  .handler(async ({ data }): Promise<{ deleted: true; id: string }> => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) throw new Error("Invalid request origin.");
    await env.DB.prepare(`DELETE FROM products WHERE id = ?1`).bind(data.id).run();
    return { deleted: true, id: data.id };
  });

const bulkSaleSchema = z.object({
  category: z.enum(["All", "Clean Leather", "Racing"]),
  percentOff: z.coerce.number().int().min(0).max(80),
});

/**
 * Applies a % sale across all active products in a category (using compare_at_price
 * as the original base price), or restores original prices when percentOff = 0.
 */
export const applyBulkSaleFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => bulkSaleSchema.parse(raw))
  .handler(async ({ data }): Promise<{ updated: number }> => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) throw new Error("Invalid request origin.");
    await ensureProductsSeeded(env);

    const query =
      data.category === "All"
        ? env.DB.prepare(`SELECT id, price, compare_at_price FROM products`)
        : env.DB.prepare(
            `SELECT id, price, compare_at_price FROM products WHERE category = ?1`,
          ).bind(data.category);

    const rows = (
      await query.all<{ id: string; price: number; compare_at_price: number | null }>()
    ).results ?? [];

    const now = new Date().toISOString();
    const stmts = rows.map((row) => {
      const basePrice =
        row.compare_at_price && row.compare_at_price > row.price
          ? Number(row.compare_at_price)
          : Number(row.price);
      if (data.percentOff === 0) {
        return env.DB.prepare(
          `UPDATE products SET price = ?1, compare_at_price = NULL, updated_at = ?2 WHERE id = ?3`,
        ).bind(basePrice, now, row.id);
      }
      const salePrice = Math.max(
        1,
        Math.round((basePrice * (100 - data.percentOff)) / 100),
      );
      return env.DB.prepare(
        `UPDATE products SET price = ?1, compare_at_price = ?2, updated_at = ?3 WHERE id = ?4`,
      ).bind(salePrice, basePrice, now, row.id);
    });

    if (stmts.length) await env.DB.batch(stmts);
    return { updated: stmts.length };
  });

const bulkIdsSchema = z
  .array(z.string().trim().min(1).max(60))
  .min(1, "Select at least one product")
  .max(100, "Maximum 100 products per bulk action");

export const bulkProductsActionSchema = z.discriminatedUnion("action", [
  z
    .object({
      action: z.literal("set_status"),
      ids: bulkIdsSchema,
      status: z.enum(["active", "draft", "archived"]),
    })
    .strict(),
  z
    .object({
      action: z.literal("set_stock"),
      ids: bulkIdsSchema,
      stockCount: z.coerce.number().int().min(0).max(100000),
    })
    .strict(),
  z
    .object({
      action: z.literal("apply_sale"),
      ids: bulkIdsSchema,
      percentOff: z.coerce.number().int().min(0).max(80),
    })
    .strict(),
  z
    .object({
      action: z.literal("delete"),
      ids: bulkIdsSchema,
    })
    .strict(),
]);

export type BulkProductsAction = z.infer<typeof bulkProductsActionSchema>;

/**
 * Performs atomic batched bulk updates or deletions on admin-selected products.
 */
export const bulkUpdateAdminProductsFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => bulkProductsActionSchema.parse(raw))
  .handler(async ({ data }): Promise<{ updated: number }> => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) throw new Error("Invalid request origin.");
    await ensureProductsSeeded(env);

    const uniqueIds = [...new Set(data.ids)];
    const now = new Date().toISOString();

    if (data.action === "set_status") {
      const stmts = uniqueIds.map((id) =>
        env.DB.prepare(
          `UPDATE products SET status = ?1, updated_at = ?2 WHERE id = ?3`,
        ).bind(data.status, now, id),
      );
      await env.DB.batch(stmts);
      return { updated: uniqueIds.length };
    }

    if (data.action === "set_stock") {
      const stmts = uniqueIds.map((id) =>
        env.DB.prepare(
          `UPDATE products SET stock_count = ?1, updated_at = ?2 WHERE id = ?3`,
        ).bind(data.stockCount, now, id),
      );
      await env.DB.batch(stmts);
      return { updated: uniqueIds.length };
    }

    if (data.action === "delete") {
      const stmts = uniqueIds.map((id) =>
        env.DB.prepare(`DELETE FROM products WHERE id = ?1`).bind(id),
      );
      await env.DB.batch(stmts);
      return { updated: uniqueIds.length };
    }

    // apply_sale: fetch selected rows to preserve original compare_at_price as base
    const placeholders = uniqueIds.map((_, i) => `?${i + 1}`).join(",");
    const rows = (
      await env.DB.prepare(
        `SELECT id, price, compare_at_price FROM products WHERE id IN (${placeholders})`,
      )
        .bind(...uniqueIds)
        .all<{ id: string; price: number; compare_at_price: number | null }>()
    ).results ?? [];

    const stmts = rows.map((row) => {
      const basePrice =
        row.compare_at_price && row.compare_at_price > row.price
          ? Number(row.compare_at_price)
          : Number(row.price);
      if (data.percentOff === 0) {
        return env.DB.prepare(
          `UPDATE products SET price = ?1, compare_at_price = NULL, updated_at = ?2 WHERE id = ?3`,
        ).bind(basePrice, now, row.id);
      }
      const salePrice = Math.max(
        1,
        Math.round((basePrice * (100 - data.percentOff)) / 100),
      );
      return env.DB.prepare(
        `UPDATE products SET price = ?1, compare_at_price = ?2, updated_at = ?3 WHERE id = ?4`,
      ).bind(salePrice, basePrice, now, row.id);
    });

    if (stmts.length) await env.DB.batch(stmts);
    return { updated: stmts.length };
  });
