import { z } from "zod";
import { findProduct } from "../../data/products.ts";
import type { Product } from "../../data/products.ts";
import { restoreCart } from "../cart/model.ts";
import type { CartLine } from "../cart/model.ts";

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const orderStatusSchema = z.enum(ORDER_STATUSES);

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending Confirmation",
  confirmed: "Confirmed",
  processing: "Processing",
  completed: "Completed",
  cancelled: "Cancelled",
};

export type OrderItemSnapshot = {
  productId: string;
  productName: string;
  size: string;
  color: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
};

export type OrderReceipt = {
  reference: string;
  status: OrderStatus;
  lines: CartLine[];
  items?: OrderItemSnapshot[];
  subtotal: number;
  discountCode: string;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  metaEventId: string;
};

/**
 * Recomputes product names, unit prices, and totals authoritatively from the
 * canonical catalog (live D1 lookup in production, static fallback in unit tests).
 */
export function buildOrderItems(
  lines: CartLine[],
  productMap?: Map<string, Product>,
): {
  validatedLines: CartLine[];
  items: OrderItemSnapshot[];
  subtotal: number;
} {
  const lookup = (id: string) =>
    productMap ? productMap.get(id) : findProduct(id);

  const catalogList = productMap ? [...productMap.values()] : undefined;
  const validatedLines = restoreCart(JSON.stringify(lines), catalogList);
  if (!validatedLines.length || validatedLines.length !== lines.length) {
    throw new Error("Add at least one valid in-stock jacket to your bag first.");
  }

  let subtotal = 0;
  const items: OrderItemSnapshot[] = validatedLines.map((line) => {
    const product = lookup(line.productId);
    if (!product || !product.inStock || line.qty > product.stockCount) {
      throw new Error("One of the selected items is out of stock.");
    }
    const lineTotal = product.price * line.qty;
    subtotal += lineTotal;
    return {
      productId: product.id,
      productName: product.name,
      size: line.size,
      color: line.color,
      qty: line.qty,
      unitPrice: product.price,
      lineTotal,
    };
  });

  return { validatedLines, items, subtotal };
}

export function generateOrderReference(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const token = Array.from(bytes, (b) =>
    b.toString(36).toUpperCase().padStart(2, "0"),
  )
    .join("")
    .slice(0, 6);
  return `RL-${token}`;
}
