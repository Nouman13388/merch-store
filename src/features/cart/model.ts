import { z } from "zod";
import { findProduct, products as staticProducts } from "../../data/products.ts";
import type { Product } from "../../data/products.ts";

export const cartKey = "redline-cart";
export const maxCartLines = 50;

export const rawLineSchema = z
  .object({
    productId: z.string().max(60),
    size: z.string().max(20),
    color: z.string().max(40),
    qty: z.number().int().min(1).max(99),
  })
  .strict();

export type CartLine = z.infer<typeof rawLineSchema>;

export function isValidLineForCatalog(
  line: CartLine,
  catalog: readonly Product[] = staticProducts,
): boolean {
  const product = catalog.find((p) => p.id === line.productId);
  return (
    !!product &&
    product.inStock &&
    line.qty <= product.stockCount &&
    product.sizes.includes(line.size) &&
    product.colors.includes(line.color)
  );
}

export const lineSchema = rawLineSchema.refine(
  (line) => isValidLineForCatalog(line),
  "Unknown or out-of-stock product option",
);

export const lineKey = (line: Pick<CartLine, "productId" | "size" | "color">) =>
  `${line.productId}:${line.size}:${line.color}`;

export function restoreCart(
  raw: string | null,
  catalog: readonly Product[] = staticProducts,
): CartLine[] {
  if (!raw || raw.length > 16000) return [];
  try {
    const json: unknown = JSON.parse(raw);
    if (!Array.isArray(json) || json.length > maxCartLines) return [];
    const parsed = z.array(rawLineSchema).max(maxCartLines).safeParse(json);
    if (!parsed.success) return [];
    if (!parsed.data.every((line) => isValidLineForCatalog(line, catalog))) {
      return [];
    }
    const keys = parsed.data.map(lineKey);
    return new Set(keys).size === keys.length ? parsed.data : [];
  } catch {
    return [];
  }
}

export type CartAction =
  | { type: "add"; line: CartLine; catalog?: readonly Product[] }
  | { type: "set"; key: string; qty: number; catalog?: readonly Product[] }
  | { type: "remove"; key: string }
  | { type: "restore"; lines: CartLine[]; catalog?: readonly Product[] }
  | { type: "clear" };

export function cartReducer(state: CartLine[], action: CartAction): CartLine[] {
  switch (action.type) {
    case "clear":
      return [];
    case "restore":
      return restoreCart(JSON.stringify(action.lines), action.catalog);
    case "remove":
      return state.filter((line) => lineKey(line) !== action.key);
    case "set": {
      const catalog = action.catalog ?? staticProducts;
      return state.map((line) => {
        if (lineKey(line) !== action.key) return line;
        const maxQty =
          catalog.find((p) => p.id === line.productId)?.stockCount ?? 0;
        if (
          !Number.isInteger(action.qty) ||
          action.qty < 1 ||
          action.qty > maxQty
        )
          return line;
        return { ...line, qty: action.qty };
      });
    }
    case "add": {
      const catalog = action.catalog ?? staticProducts;
      const parsed = rawLineSchema.safeParse(action.line);
      if (!parsed.success || !isValidLineForCatalog(parsed.data, catalog)) {
        return state;
      }
      const maxQty =
        catalog.find((p) => p.id === parsed.data.productId)?.stockCount ?? 0;
      const key = lineKey(parsed.data);
      if (state.some((line) => lineKey(line) === key))
        return state.map((line) =>
          lineKey(line) === key
            ? { ...line, qty: Math.min(maxQty, line.qty + parsed.data.qty) }
            : line,
        );
      return state.length < maxCartLines ? [...state, parsed.data] : state;
    }
  }
}

export const cartSubtotal = (
  lines: CartLine[],
  catalog?: readonly Product[],
) =>
  lines.reduce((total, line) => {
    const product = catalog
      ? catalog.find((p) => p.id === line.productId)
      : findProduct(line.productId);
    return total + (product?.price || 0) * line.qty;
  }, 0);
