import { createServerFn } from "@tanstack/react-start";
import { getCookie, getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { calculateDeliveryFee, currencyCode } from "../data/site";
import { attributionSchema, emptyAttribution } from "../lib/attribution";
import { rawLineSchema } from "../features/cart/model";
import { evaluateDiscount } from "../features/checkout/discountModel";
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
import { ensureProductsSeeded, getProductMapByIds } from "./catalog";
import { findDiscountByCode } from "./discounts";
import { getEnv } from "./env";
import {
  getPurchaseTriggerStage,
  sendMetaCodLead,
  sendMetaConfirmedPurchase,
  sendMetaOrderConfirmed,
} from "./metaCapi";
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
    lines: z.array(rawLineSchema).min(1).max(50),
    note: z.string().trim().max(500).default(""),
    discountCode: z.string().trim().max(32).default(""),
    metaEventId: z.string().trim().max(80).default(""),
    idempotencyKey: z.string().trim().max(80).default(""),
    attribution: attributionSchema.optional().default(emptyAttribution),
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
  discount_code: string;
  discount_amount: number;
  total: number;
  stock_deducted: number;
  currency: string;
  idempotency_key?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  utm_term?: string;
  fbclid?: string;
  landing_page?: string;
  meta_event_id: string;
  meta_fbp?: string;
  meta_fbc?: string;
  meta_source_url?: string;
  client_ip?: string;
  client_ua?: string;
  meta_lead_sent?: number;
  meta_confirmed_sent?: number;
  meta_purchase_sent: number;
  meta_capi_error?: string;
  created_at: string;
  updated_at: string;
  item_count?: number;
};

export type CampaignPerformanceRow = {
  campaign: string;
  source: string;
  submitted: number;
  confirmed: number;
  delivered: number;
  cancelled: number;
  confirmedRevenue: number;
  deliveredRevenue: number;
};

export type AdminOrderDetail = {
  order: AdminOrderRow;
  items: OrderItemSnapshot[];
};

const orderPayableTotal = (row: Pick<AdminOrderRow, "subtotal" | "total" | "discount_amount">) =>
  Number(row.total) > 0
    ? Number(row.total)
    : Math.max(0, Number(row.subtotal) - (Number(row.discount_amount) || 0));

export const createOrderFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => createOrderInputSchema.parse(raw))
  .handler(async ({ data }): Promise<OrderReceipt> => {
    const env = getEnv();
    const request = getRequest();

    if (!isAllowedOrigin(request, env)) {
      throw new Error("Invalid request origin.");
    }

    const ip = getClientIp(request);
    const allowed = await enforceRateLimit(
      env.CHECKOUT_LIMITER,
      `checkout:${ip}`,
    );
    if (!allowed) {
      throw new Error(
        "Too many order attempts. Please wait a minute and try again.",
      );
    }

    // Checkout idempotency: prevent duplicate COD orders & duplicate conversions on retries
    if (data.idempotencyKey) {
      const existing = await env.DB.prepare(
        `SELECT * FROM orders WHERE idempotency_key = ?1 LIMIT 1`,
      )
        .bind(data.idempotencyKey)
        .first<AdminOrderRow>();
      if (existing) {
        const existingItems = await env.DB.prepare(
          `SELECT product_id, product_name, size, color, qty, unit_price, line_total
           FROM order_items WHERE order_id = ?1 ORDER BY id ASC`,
        )
          .bind(existing.id)
          .all<{
            product_id: string;
            product_name: string;
            size: string;
            color: string;
            qty: number;
            unit_price: number;
            line_total: number;
          }>();
        const snapItems: OrderItemSnapshot[] = (existingItems.results ?? []).map(
          (r) => ({
            productId: r.product_id,
            productName: r.product_name,
            size: r.size,
            color: r.color,
            qty: Number(r.qty),
            unitPrice: Number(r.unit_price),
            lineTotal: Number(r.line_total),
          }),
        );
        const payable = orderPayableTotal(existing);
        const net = Math.max(
          0,
          Number(existing.subtotal) - (Number(existing.discount_amount) || 0),
        );
        return {
          reference: existing.id,
          status: existing.status,
          lines: snapItems.map((i) => ({
            productId: i.productId,
            size: i.size,
            color: i.color,
            qty: i.qty,
          })),
          items: snapItems,
          subtotal: Number(existing.subtotal),
          discountCode: existing.discount_code || "",
          discountAmount: Number(existing.discount_amount) || 0,
          deliveryFee: Math.max(0, payable - net),
          total: payable,
          metaEventId: existing.meta_event_id,
        };
      }
    }

    // Load live product pricing & stock from D1
    const productMap = await getProductMapByIds(
      env,
      data.lines.map((l) => l.productId),
    );
    const { validatedLines, items, subtotal } = buildOrderItems(
      data.lines,
      productMap,
    );

    // Authoritative server-side promo code validation
    let discountCode = "";
    let discountAmount = 0;
    let discountId = "";
    if (data.discountCode) {
      const rule = await findDiscountByCode(env, data.discountCode);
      const checked = evaluateDiscount(rule, subtotal);
      if (!checked.valid) {
        throw new Error(checked.message);
      }
      discountCode = checked.code;
      discountAmount = checked.discountAmount;
      discountId = rule!.id;
    }

    const netMerchTotal = Math.max(0, subtotal - discountAmount);
    const deliveryFee = calculateDeliveryFee(netMerchTotal);
    const finalTotal = netMerchTotal + deliveryFee;
    const reference = generateOrderReference();
    const now = new Date().toISOString();
    const metaEventId = data.metaEventId || `cod-${reference}`;
    const metaFbp = (getCookie("_fbp") || "").slice(0, 120);
    const metaFbc = (getCookie("_fbc") || "").slice(0, 200);
    const metaSourceUrl = (request.headers.get("Referer") || "").slice(0, 300);
    const clientUa = (request.headers.get("User-Agent") || "").slice(0, 300);
    const attr = data.attribution ?? emptyAttribution;

    const statements: D1PreparedStatement[] = [
      env.DB.prepare(
        `INSERT INTO orders
          (id, status, customer_name, phone, email, city, address, note, subtotal, discount_code, discount_amount, total, stock_deducted, currency, idempotency_key, utm_source, utm_medium, utm_campaign, utm_content, utm_term, fbclid, landing_page, meta_event_id, meta_fbp, meta_fbc, meta_source_url, client_ip, client_ua, meta_lead_sent, meta_confirmed_sent, meta_purchase_sent, meta_capi_error, created_at, updated_at)
         VALUES (?1, 'pending', ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, 0, ?12, ?13, ?14, ?15, ?16, ?17, ?18, ?19, ?20, ?21, ?22, ?23, ?24, ?25, ?26, 0, 0, 0, '', ?27, ?27)`,
      ).bind(
        reference,
        data.values.fullName,
        data.values.phone,
        data.values.email,
        data.values.city,
        data.values.address,
        data.note,
        subtotal,
        discountCode,
        discountAmount,
        finalTotal,
        currencyCode,
        data.idempotencyKey,
        attr.utmSource,
        attr.utmMedium,
        attr.utmCampaign,
        attr.utmContent,
        attr.utmTerm,
        attr.fbclid,
        attr.landingPage,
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

    if (discountId) {
      statements.push(
        env.DB.prepare(
          `UPDATE discounts
           SET uses_count = uses_count + 1, updated_at = ?1
           WHERE id = ?2 AND active = 1 AND (max_uses IS NULL OR uses_count < max_uses)`,
        ).bind(now, discountId),
      );
    }

    try {
      await env.DB.batch(statements);
    } catch (error) {
      console.error("Failed to save order to D1", {
        reference,
        error: error instanceof Error ? error.message : "unknown",
      });
      throw new Error(
        "Unable to record your order right now. Please try again.",
      );
    }

    // Fire server-side CAPI Lead (deduplicated with browser Pixel Lead via metaEventId)
    // and send order confirmation emails in parallel — neither blocks checkout completion.
    const [, leadResult] = await Promise.allSettled([
      notifyOrderCreated(env, {
        id: reference,
        status: "pending",
        customerName: data.values.fullName,
        phone: data.values.phone,
        email: data.values.email,
        city: data.values.city,
        address: data.values.address,
        note: data.note,
        subtotal,
        discountCode,
        discountAmount,
        deliveryFee,
        total: finalTotal,
        items,
        createdAt: now,
      }),
      sendMetaCodLead(env, {
        id: reference,
        eventId: metaEventId,
        metaFbp,
        metaFbc,
        fbclid: attr.fbclid,
        metaSourceUrl,
        clientIp: ip.slice(0, 64),
        clientUa,
        phone: data.values.phone,
        email: data.values.email,
        city: data.values.city,
        value: finalTotal,
        items,
      }),
    ]);

    if (leadResult.status === "fulfilled" && !leadResult.value.skipped) {
      await env.DB.prepare(
        `UPDATE orders SET meta_lead_sent = ?1, meta_capi_error = ?2 WHERE id = ?3`,
      )
        .bind(
          leadResult.value.ok ? 1 : 0,
          leadResult.value.ok ? "" : (leadResult.value.error ?? ""),
          reference,
        )
        .run()
        .catch(() => {});
    }

    return {
      reference,
      status: "pending",
      lines: validatedLines,
      items,
      subtotal,
      discountCode,
      discountAmount,
      deliveryFee,
      total: finalTotal,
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
  q: z.string().trim().max(80).catch(""),
});

export const listAdminOrdersFn = createServerFn({ method: "GET" })
  .validator((raw: unknown) => listFilterSchema.parse(raw ?? {}))
  .handler(async ({ data }) => {
    await requireAdmin();
    const env = getEnv();

    const countsResult = await env.DB.prepare(
      `SELECT status, COUNT(*) as count,
              COALESCE(SUM(CASE WHEN total > 0 THEN total ELSE subtotal END), 0) as total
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

    const whereParts: string[] = [];
    const binds: unknown[] = [];
    if (data.status !== "all") {
      binds.push(data.status);
      whereParts.push(`o.status = ?${binds.length}`);
    }
    if (data.q) {
      const like = `%${data.q}%`;
      binds.push(like);
      const idx = binds.length;
      whereParts.push(
        `(o.id LIKE ?${idx} OR o.customer_name LIKE ?${idx} OR o.phone LIKE ?${idx} OR o.city LIKE ?${idx})`,
      );
    }
    const whereClause = whereParts.length
      ? `WHERE ${whereParts.join(" AND ")}`
      : "";

    const stmt = env.DB.prepare(
      `SELECT o.*, COALESCE((SELECT SUM(qty) FROM order_items oi WHERE oi.order_id = o.id), 0) as item_count
       FROM orders o
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT 200`,
    );
    const ordersResult = await (
      binds.length ? stmt.bind(...binds) : stmt
    ).all<AdminOrderRow>();

    const campaignsRes = await env.DB.prepare(
      `SELECT
         COALESCE(NULLIF(utm_campaign, ''), '(direct / organic)') as campaign,
         COALESCE(NULLIF(utm_source, ''), 'direct') as source,
         COUNT(*) as submitted,
         SUM(CASE WHEN status IN ('confirmed', 'processing', 'completed') THEN 1 ELSE 0 END) as confirmed,
         SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as delivered,
         SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
         COALESCE(SUM(CASE WHEN status IN ('confirmed', 'processing', 'completed') THEN (CASE WHEN total > 0 THEN total ELSE subtotal END) ELSE 0 END), 0) as confirmedRevenue,
         COALESCE(SUM(CASE WHEN status = 'completed' THEN (CASE WHEN total > 0 THEN total ELSE subtotal END) ELSE 0 END), 0) as deliveredRevenue
       FROM orders
       GROUP BY campaign, source
       ORDER BY submitted DESC
       LIMIT 20`,
    ).all<CampaignPerformanceRow>();

    const campaigns: CampaignPerformanceRow[] = (campaignsRes.results ?? []).map(
      (r) => ({
        campaign: r.campaign,
        source: r.source,
        submitted: Number(r.submitted) || 0,
        confirmed: Number(r.confirmed) || 0,
        delivered: Number(r.delivered) || 0,
        cancelled: Number(r.cancelled) || 0,
        confirmedRevenue: Number(r.confirmedRevenue) || 0,
        deliveredRevenue: Number(r.deliveredRevenue) || 0,
      }),
    );

    return {
      counts,
      totalOrders,
      confirmedRevenue,
      orders: ordersResult.results ?? [],
      campaigns,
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

    await ensureProductsSeeded(env);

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

    const now = new Date().toISOString();
    const alreadyDeducted = Boolean(existing.stock_deducted);
    let nextStockDeducted = alreadyDeducted;
    const batch: D1PreparedStatement[] = [];

    // Deduct stock once when order moves to confirmed/processing/completed;
    // restore stock if a previously deducted order is cancelled.
    const shouldDeduct =
      !alreadyDeducted &&
      (data.status === "confirmed" ||
        data.status === "processing" ||
        data.status === "completed");
    const shouldRestore = alreadyDeducted && data.status === "cancelled";

    if (shouldDeduct) {
      nextStockDeducted = true;
      for (const item of items) {
        batch.push(
          env.DB.prepare(
            `UPDATE products
             SET stock_count = MAX(0, stock_count - ?1), updated_at = ?2
             WHERE id = ?3`,
          ).bind(item.qty, now, item.productId),
        );
      }
    } else if (shouldRestore) {
      nextStockDeducted = false;
      for (const item of items) {
        batch.push(
          env.DB.prepare(
            `UPDATE products
             SET stock_count = stock_count + ?1, updated_at = ?2
             WHERE id = ?3`,
          ).bind(item.qty, now, item.productId),
        );
      }
    }

    batch.push(
      env.DB.prepare(
        `UPDATE orders SET status = ?1, stock_deducted = ?2, updated_at = ?3 WHERE id = ?4`,
      ).bind(data.status, nextStockDeducted ? 1 : 0, now, data.id),
    );

    await env.DB.batch(batch);

    // Fire server-side Meta CAPI lifecycle events:
    // - OrderConfirmed once when admin verifies/confirms a COD order
    // - Purchase once when order reaches configured META_PURCHASE_STAGE ("confirmed" default, or "completed")
    const capiCtx = {
      id: existing.id,
      eventId: existing.meta_event_id,
      metaFbp: existing.meta_fbp,
      metaFbc: existing.meta_fbc,
      fbclid: existing.fbclid,
      metaSourceUrl: existing.meta_source_url,
      clientIp: existing.client_ip,
      clientUa: existing.client_ua,
      phone: existing.phone,
      email: existing.email,
      city: existing.city,
      value: orderPayableTotal(existing),
      items,
    };

    let metaConfirmedSent = Boolean(existing.meta_confirmed_sent);
    let metaPurchaseSent = Boolean(existing.meta_purchase_sent);
    let capiError = existing.meta_capi_error || "";

    if (
      (data.status === "confirmed" ||
        data.status === "processing" ||
        data.status === "completed") &&
      !metaConfirmedSent
    ) {
      const res = await sendMetaOrderConfirmed(env, capiCtx);
      if (res.ok) {
        metaConfirmedSent = true;
        capiError = "";
      } else if (!res.skipped && res.error) {
        capiError = res.error;
      }
    }

    const purchaseStage = getPurchaseTriggerStage(env);
    const shouldFirePurchase =
      !metaPurchaseSent &&
      (purchaseStage === "completed"
        ? data.status === "completed"
        : data.status === "confirmed" || data.status === "completed");

    if (shouldFirePurchase) {
      const res = await sendMetaConfirmedPurchase(env, capiCtx);
      if (res.ok) {
        metaPurchaseSent = true;
        capiError = "";
      } else if (!res.skipped && res.error) {
        capiError = res.error;
      }
    }

    await env.DB.prepare(
      `UPDATE orders
       SET meta_confirmed_sent = ?1, meta_purchase_sent = ?2, meta_capi_error = ?3
       WHERE id = ?4`,
    )
      .bind(
        metaConfirmedSent ? 1 : 0,
        metaPurchaseSent ? 1 : 0,
        capiError,
        data.id,
      )
      .run();

    return {
      id: data.id,
      status: data.status,
      stockDeducted: nextStockDeducted,
      updatedAt: now,
      metaConfirmedSent,
      metaPurchaseSent,
      metaCapiError: capiError,
    };
  });

export const retryAdminOrderCapiFn = createServerFn({ method: "POST" })
  .validator((raw: unknown) => orderIdSchema.parse(raw))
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
    if (!existing) throw new Error("Order not found.");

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

    const capiCtx = {
      id: existing.id,
      eventId: existing.meta_event_id || `cod-${existing.id}`,
      metaFbp: existing.meta_fbp,
      metaFbc: existing.meta_fbc,
      fbclid: existing.fbclid,
      metaSourceUrl: existing.meta_source_url,
      clientIp: existing.client_ip,
      clientUa: existing.client_ua,
      phone: existing.phone,
      email: existing.email,
      city: existing.city,
      value: orderPayableTotal(existing),
      items,
    };

    let leadSent = Boolean(existing.meta_lead_sent);
    let confirmedSent = Boolean(existing.meta_confirmed_sent);
    let purchaseSent = Boolean(existing.meta_purchase_sent);
    let lastError = "";

    if (!leadSent) {
      const r = await sendMetaCodLead(env, capiCtx);
      if (r.ok) leadSent = true;
      else if (r.error) lastError = r.error;
    }
    const isConfirmedPlus =
      existing.status === "confirmed" ||
      existing.status === "processing" ||
      existing.status === "completed";
    if (isConfirmedPlus && !confirmedSent) {
      const r = await sendMetaOrderConfirmed(env, capiCtx);
      if (r.ok) confirmedSent = true;
      else if (r.error) lastError = r.error;
    }
    const purchaseStage = getPurchaseTriggerStage(env);
    const eligiblePurchase =
      purchaseStage === "completed"
        ? existing.status === "completed"
        : existing.status === "confirmed" || existing.status === "completed";
    if (eligiblePurchase && !purchaseSent) {
      const r = await sendMetaConfirmedPurchase(env, capiCtx);
      if (r.ok) purchaseSent = true;
      else if (r.error) lastError = r.error;
    }

    await env.DB.prepare(
      `UPDATE orders
       SET meta_lead_sent = ?1, meta_confirmed_sent = ?2, meta_purchase_sent = ?3, meta_capi_error = ?4
       WHERE id = ?5`,
    )
      .bind(
        leadSent ? 1 : 0,
        confirmedSent ? 1 : 0,
        purchaseSent ? 1 : 0,
        lastError,
        data.id,
      )
      .run();

    return { leadSent, confirmedSent, purchaseSent, error: lastError };
  });

export const exportAdminOrdersCsvFn = createServerFn({ method: "GET" })
  .validator((raw: unknown) => listFilterSchema.parse(raw ?? {}))
  .handler(async ({ data }): Promise<{ csv: string; filename: string }> => {
    await requireAdmin();
    const env = getEnv();

    const query =
      data.status === "all"
        ? env.DB.prepare(
            `SELECT o.id, o.status, o.customer_name, o.phone, o.email, o.city, o.address, o.note,
                    o.subtotal, o.discount_code, o.discount_amount, o.total,
                    o.utm_source, o.utm_medium, o.utm_campaign, o.utm_content, o.fbclid, o.created_at,
                    GROUP_CONCAT(oi.product_name || ' (' || oi.color || '/' || oi.size || ' x' || oi.qty || ')', '; ') as items_summary
             FROM orders o
             LEFT JOIN order_items oi ON oi.order_id = o.id
             GROUP BY o.id
             ORDER BY o.created_at DESC
             LIMIT 1000`,
          )
        : env.DB.prepare(
            `SELECT o.id, o.status, o.customer_name, o.phone, o.email, o.city, o.address, o.note,
                    o.subtotal, o.discount_code, o.discount_amount, o.total,
                    o.utm_source, o.utm_medium, o.utm_campaign, o.utm_content, o.fbclid, o.created_at,
                    GROUP_CONCAT(oi.product_name || ' (' || oi.color || '/' || oi.size || ' x' || oi.qty || ')', '; ') as items_summary
             FROM orders o
             LEFT JOIN order_items oi ON oi.order_id = o.id
             WHERE o.status = ?1
             GROUP BY o.id
             ORDER BY o.created_at DESC
             LIMIT 1000`,
          ).bind(data.status);

    const rows =
      (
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
          discount_code: string;
          discount_amount: number;
          total: number;
          utm_source: string;
          utm_medium: string;
          utm_campaign: string;
          utm_content: string;
          fbclid: string;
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
      "Discount Code",
      "Discount (PKR)",
      "Total (PKR)",
      "UTM Source",
      "UTM Medium",
      "UTM Campaign",
      "UTM Content",
      "fbclid",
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
          r.discount_code || "",
          r.discount_amount || 0,
          orderPayableTotal(r),
          r.utm_source || "",
          r.utm_medium || "",
          r.utm_campaign || "",
          r.utm_content || "",
          r.fbclid || "",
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
