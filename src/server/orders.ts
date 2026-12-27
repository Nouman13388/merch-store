import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { currencyCode } from "../data/site";
import { lineSchema } from "../features/cart/model";
import { checkoutSchema } from "../features/checkout/schema";
import {
  buildOrderItems,
  generateOrderReference,
  ORDER_STATUSES,
  orderStatusSchema,
} from "../features/checkout/orderModel";
import type {
  OrderItemSnapshot,
  OrderReceipt,
  OrderStatus,
} from "../features/checkout/orderModel";
import { getAdminSession, requireAdmin } from "./auth";
import { getEnv } from "./env";
import { sendMetaConfirmedPurchase } from "./metaCapi";
import { notifyOrderCreated } from "./notifications";
import {
  enforceRateLimit,
  getClientIp,
  isAllowedOrigin,
  safeCsvCell,
} from "./security";

const createOrderInputSchema = z
  .object({
    values: checkoutSchema,
    lines: z.array(lineSchema).min(1).max(50),
    note: z.string().trim().max(500).default(""),
    metaEventId: z.string().trim().max(80).default(""),
  })
  .strict();

export type AdminOrderRow = {
  id: string;
  status: OrderStatus;
  customer_name: string;
  phone: string;
  email: string;
  city: string;
  address: string;
  note: string;
  subtotal: number;
  currency: string;
  meta_event_id: string;
  meta_fbp?: string;
  meta_fbc?: string;
  meta_source_url?: string;
  client_ip?: string;
  client_ua?: string;
  meta_purchase_sent: number;
  created_at: string;
  updated_at: string;
  item_count?: number;
};

export type AdminOrderDetail = {
  order: AdminOrderRow;
  items: OrderItemSnapshot[];
};

export const createOrderFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => createOrderInputSchema.parse(raw))
  .handler(async ({ data }): Promise<OrderReceipt> => {
    const env = getEnv();
    const request = getRequest();

    if (!isAllowedOrigin(request, env)) {
      throw new Error("Invalid request origin.");
    }

    const ip = getClientIp(request);
    const allowed = await enforceRateLimit(env.CHECKOUT_LIMITER, `checkout:${ip}`);
    if (!allowed) {
      throw new Error(
        "Too many order attempts. Please wait a minute and try again.",
      );
    }

    const { validatedLines, items, subtotal } = buildOrderItems(data.lines);
    const reference = generateOrderReference();
    const now = new Date().toISOString();
    const metaEventId = data.metaEventId || `cod-${reference}`;
    const metaFbp = (getCookie("_fbp") || "").slice(0, 120);
    const metaFbc = (getCookie("_fbc") || "").slice(0, 200);
    const metaSourceUrl = (request.headers.get("Referer") || "").slice(0, 300);
    const clientUa = (request.headers.get("User-Agent") || "").slice(0, 300);

    const statements: D1PreparedStatement[] = [
      env.DB.prepare(
        `INSERT INTO orders
          (id, status, customer_name, phone, email, city, address, note, subtotal, currency, meta_event_id, meta_fbp, meta_fbc, meta_source_url, client_ip, client_ua, meta_purchase_sent, created_at, updated_at)
         VALUES (?1, 'pending', ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12, ?13, ?14, ?15, 0, ?16, ?16)`,
      ).bind(
        reference,
        data.values.fullName,
        data.values.phone,
        data.values.email,
        data.values.city,
        data.values.address,
        data.note,
        subtotal,
        currencyCode,
        metaEventId,
        metaFbp,
        metaFbc,
        metaSourceUrl,
        ip.slice(0, 64),
        clientUa,
        now,
      ),
      ...items.map((item) =>
        env.DB.prepare(
          `INSERT INTO order_items
            (order_id, product_id, product_name, size, color, qty, unit_price, line_total)
           VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8)`,
        ).bind(
          reference,
          item.productId,
          item.productName,
          item.size,
          item.color,
          item.qty,
          item.unitPrice,
          item.lineTotal,
        ),
      ),
    ];

    try {
      await env.DB.batch(statements);
    } catch (error) {
      console.error("Failed to save order to D1", {
        reference,
        error: error instanceof Error ? error.message : "unknown",
      });
      throw new Error("Unable to record your order right now. Please try again.");
    }

    // Non-blocking email notification after D1 persistence succeeds.
    try {
      await notifyOrderCreated(env, {
        id: reference,
        status: "pending",
        customerName: data.values.fullName,
        phone: data.values.phone,
        email: data.values.email,
        city: data.values.city,
        address: data.values.address,
        note: data.note,
        subtotal,
        items,
        createdAt: now,
      });
    } catch (error) {
      console.error("Order notification error", {
        reference,
        error: error instanceof Error ? error.message : "unknown",
      });
    }

    return {
      reference,
      status: "pending",
      lines: validatedLines,
      total: subtotal,
      metaEventId,
    };
  });

export const getAdminSessionFn = createServerFn({ method: "GET" }).handler(
  async () => {
    const admin = await getAdminSession();
    return { admin };
  },
);

const listFilterSchema = z.object({
  status: z.enum(["all", ...ORDER_STATUSES]).catch("all"),
});

export const listAdminOrdersFn = createServerFn({ method: "GET" })
  .validator((raw: unknown) => listFilterSchema.parse(raw ?? {}))
  .handler(async ({ data }) => {
    await requireAdmin();
    const env = getEnv();

    const countsResult = await env.DB.prepare(
      `SELECT status, COUNT(*) as count, COALESCE(SUM(subtotal), 0) as total
       FROM orders GROUP BY status`,
    ).all<{ status: OrderStatus; count: number; total: number }>();

    const counts: Record<OrderStatus, number> = {
      pending: 0,
      confirmed: 0,
      processing: 0,
      completed: 0,
      cancelled: 0,
    };
    let totalOrders = 0;
    let confirmedRevenue = 0;

    for (const row of countsResult.results ?? []) {
      if (row.status in counts) {
        counts[row.status] = Number(row.count);
        totalOrders += Number(row.count);
        if (
          row.status === "confirmed" ||
          row.status === "processing" ||
          row.status === "completed"
        ) {
          confirmedRevenue += Number(row.total);
        }
      }
    }

    const ordersQuery =
      data.status === "all"
        ? env.DB.prepare(
            `SELECT o.*, COALESCE((SELECT SUM(qty) FROM order_items oi WHERE oi.order_id = o.id), 0) as item_count
             FROM orders o
             ORDER BY o.created_at DESC
             LIMIT 200`,
          )
        : env.DB.prepare(
            `SELECT o.*, COALESCE((SELECT SUM(qty) FROM order_items oi WHERE oi.order_id = o.id), 0) as item_count
             FROM orders o
             WHERE o.status = ?1
             ORDER BY o.created_at DESC
             LIMIT 200`,
          ).bind(data.status);

    const ordersResult = await ordersQuery.all<AdminOrderRow>();

    return {
      counts,
      totalOrders,
      confirmedRevenue,
      orders: ordersResult.results ?? [],
    };
  });

const orderIdSchema = z.object({
  id: z.string().trim().min(3).max(40),
});

export const getAdminOrderFn = createServerFn({ method: "GET" })
  .validator((raw: unknown) => orderIdSchema.parse(raw))
  .handler(async ({ data }): Promise<AdminOrderDetail | null> => {
    await requireAdmin();
    const env = getEnv();

    const order = await env.DB.prepare(
      `SELECT * FROM orders WHERE id = ?1 LIMIT 1`,
    )
      .bind(data.id)
      .first<AdminOrderRow>();

    if (!order) return null;

    const itemsRes = await env.DB.prepare(
      `SELECT product_id, product_name, size, color, qty, unit_price, line_total
       FROM order_items WHERE order_id = ?1 ORDER BY id ASC`,
    )
      .bind(data.id)
      .all<{
        product_id: string;
        product_name: string;
        size: string;
        color: string;
        qty: number;
        unit_price: number;
        line_total: number;
      }>();

    const items: OrderItemSnapshot[] = (itemsRes.results ?? []).map((row) => ({
      productId: row.product_id,
      productName: row.product_name,
      size: row.size,
      color: row.color,
      qty: Number(row.qty),
      unitPrice: Number(row.unit_price),
      lineTotal: Number(row.line_total),
    }));

    return { order, items };
  });

const updateStatusSchema = z.object({
  id: z.string().trim().min(3).max(40),
  status: orderStatusSchema,
});

export const updateAdminOrderStatusFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => updateStatusSchema.parse(raw))
  .handler(async ({ data }) => {
    await requireAdmin();
    const env = getEnv();
    const request = getRequest();
    if (!isAllowedOrigin(request, env)) {
      throw new Error("Invalid request origin.");
    }

    const existing = await env.DB.prepare(
      `SELECT * FROM orders WHERE id = ?1 LIMIT 1`,
    )
      .bind(data.id)
      .first<AdminOrderRow>();

    if (!existing) {
      throw new Error("Order not found.");
    }

    const now = new Date().toISOString();
    await env.DB.prepare(
      `UPDATE orders SET status = ?1, updated_at = ?2 WHERE id = ?3`,
    )
      .bind(data.status, now, data.id)
      .run();

    // Fire server-side Meta CAPI Purchase ONCE when admin confirms a COD order.
    let metaPurchaseSent = Boolean(existing.meta_purchase_sent);
    if (data.status === "confirmed" && !existing.meta_purchase_sent) {
      const itemsRes = await env.DB.prepare(
        `SELECT product_id, product_name, size, color, qty, unit_price, line_total
         FROM order_items WHERE order_id = ?1`,
      )
        .bind(data.id)
        .all<{
          product_id: string;
          product_name: string;
          size: string;
          color: string;
          qty: number;
          unit_price: number;
          line_total: number;
        }>();

      const items: OrderItemSnapshot[] = (itemsRes.results ?? []).map((r) => ({
        productId: r.product_id,
        productName: r.product_name,
        size: r.size,
        color: r.color,
        qty: Number(r.qty),
        unitPrice: Number(r.unit_price),
        lineTotal: Number(r.line_total),
      }));

      const sent = await sendMetaConfirmedPurchase(env, {
        id: existing.id,
        metaEventId: existing.meta_event_id,
        metaFbp: existing.meta_fbp,
        metaFbc: existing.meta_fbc,
        metaSourceUrl: existing.meta_source_url,
        clientIp: existing.client_ip,
        clientUa: existing.client_ua,
        phone: existing.phone,
        email: existing.email,
        city: existing.city,
        subtotal: Number(existing.subtotal),
        items,
      });

      if (sent) {
        metaPurchaseSent = true;
        await env.DB.prepare(
          `UPDATE orders SET meta_purchase_sent = 1 WHERE id = ?1`,
        )
          .bind(data.id)
          .run();
      }
    }

    return {
      id: data.id,
      status: data.status,
      updatedAt: now,
      metaPurchaseSent,
    };
  });

export const exportAdminOrdersCsvFn = createServerFn({ method: "GET" })
  .validator((raw: unknown) => listFilterSchema.parse(raw ?? {}))
  .handler(async ({ data }): Promise<{ csv: string; filename: string }> => {
    await requireAdmin();
    const env = getEnv();

    const query =
      data.status === "all"
        ? env.DB.prepare(
            `SELECT o.id, o.status, o.customer_name, o.phone, o.email, o.city, o.address, o.note, o.subtotal, o.created_at,
                    GROUP_CONCAT(oi.product_name || ' (' || oi.color || '/' || oi.size || ' x' || oi.qty || ')', '; ') as items_summary
             FROM orders o
             LEFT JOIN order_items oi ON oi.order_id = o.id
             GROUP BY o.id
             ORDER BY o.created_at DESC
             LIMIT 1000`,
          )
        : env.DB.prepare(
            `SELECT o.id, o.status, o.customer_name, o.phone, o.email, o.city, o.address, o.note, o.subtotal, o.created_at,
                    GROUP_CONCAT(oi.product_name || ' (' || oi.color || '/' || oi.size || ' x' || oi.qty || ')', '; ') as items_summary
             FROM orders o
             LEFT JOIN order_items oi ON oi.order_id = o.id
             WHERE o.status = ?1
             GROUP BY o.id
             ORDER BY o.created_at DESC
             LIMIT 1000`,
          ).bind(data.status);

    const rows = (
      await query.all<{
        id: string;
        status: string;
        customer_name: string;
        phone: string;
        email: string;
        city: string;
        address: string;
        note: string;
        subtotal: number;
        created_at: string;
        items_summary: string | null;
      }>()
    ).results ?? [];

    const header = [
      "Order ID",
      "Status",
      "Date",
      "Customer",
      "Phone",
      "Email",
      "City",
      "Address",
      "Items",
      "Subtotal (PKR)",
      "Note",
    ];
    const lines = [
      header.map(safeCsvCell).join(","),
      ...rows.map((r) =>
        [
          r.id,
          r.status,
          r.created_at,
          r.customer_name,
          r.phone,
          r.email,
          r.city,
          r.address,
          r.items_summary ?? "",
          r.subtotal,
          r.note,
        ]
          .map(safeCsvCell)
          .join(","),
      ),
    ];

    const dateTag = new Date().toISOString().slice(0, 10);
    return {
      csv: lines.join("\r\n"),
      filename: `redline-orders-${data.status}-${dateTag}.csv`,
    };
  });
