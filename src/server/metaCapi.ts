import { currencyCode, siteUrl } from "../data/site.ts";
import { synthesizeFbc } from "../lib/attribution.ts";
import type { AppEnv } from "./env.ts";
import type { OrderItemSnapshot } from "../features/checkout/orderModel.ts";

export type MetaCapiOrderContext = {
  id: string;
  eventId: string;
  metaFbp?: string;
  metaFbc?: string;
  fbclid?: string;
  metaSourceUrl?: string;
  clientIp?: string;
  clientUa?: string;
  phone: string;
  email: string;
  city: string;
  value: number;
  items: OrderItemSnapshot[];
  eventTimeSec?: number;
};

export type MetaCapiResult = {
  ok: boolean;
  skipped?: boolean;
  error?: string;
};

export async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value.trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

export function normalizePhoneForMeta(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

export async function buildMetaEventPayload(
  eventName: "Lead" | "OrderConfirmed" | "Purchase",
  order: MetaCapiOrderContext,
  testEventCode?: string,
) {
  const userData: Record<string, string | string[]> = {
    ph: [await sha256Hex(normalizePhoneForMeta(order.phone))],
    ct: [await sha256Hex(order.city)],
    country: [await sha256Hex("pk")],
    external_id: [await sha256Hex(order.id)],
  };
  if (order.email) {
    userData.em = [await sha256Hex(order.email)];
  }
  if (order.metaFbp) {
    userData.fbp = order.metaFbp;
  }
  const fbc = order.metaFbc || (order.fbclid ? synthesizeFbc(order.fbclid) : "");
  if (fbc) {
    userData.fbc = fbc;
  }
  if (order.clientIp && order.clientIp !== "unknown") {
    userData.client_ip_address = order.clientIp;
  }
  if (order.clientUa) {
    userData.client_user_agent = order.clientUa;
  }

  return {
    data: [
      {
        event_name: eventName,
        event_time: order.eventTimeSec ?? Math.floor(Date.now() / 1000),
        event_id: order.eventId,
        event_source_url: order.metaSourceUrl || `${siteUrl}/checkout`,
        action_source: "website",
        user_data: userData,
        custom_data: {
          currency: currencyCode,
          value: order.value,
          order_id: order.id,
          content_type: "product",
          content_ids: order.items.map((i) => i.productId),
          contents: order.items.map((i) => ({
            id: i.productId,
            quantity: i.qty,
            item_price: i.unitPrice,
          })),
          num_items: order.items.reduce((sum, i) => sum + i.qty, 0),
        },
      },
    ],
    ...(testEventCode ? { test_event_code: testEventCode } : {}),
  };
}

/**
 * Sends a single Meta Conversions API event with 1 automatic retry on transient
 * 5xx or network failures. Never throws — returns a structured status for D1 logging.
 */
async function sendMetaCapiEvent(
  env: AppEnv,
  eventName: "Lead" | "OrderConfirmed" | "Purchase",
  order: MetaCapiOrderContext,
): Promise<MetaCapiResult> {
  const pixelId = env.META_PIXEL_ID?.trim();
  const token = env.META_CAPI_TOKEN?.trim();
  if (!pixelId || !token) {
    return {
      ok: false,
      skipped: true,
      error: "META_PIXEL_ID or META_CAPI_TOKEN not configured",
    };
  }

  const testCode = env.META_TEST_EVENT_CODE?.trim() || undefined;
  const body = await buildMetaEventPayload(eventName, order, testCode);
  const url = `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`;

  let lastError = "Unknown Meta CAPI error";
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (res.ok) return { ok: true };

      let detail = `HTTP ${res.status}`;
      try {
        const json = (await res.json()) as { error?: { message?: string } };
        if (json?.error?.message) detail = `${detail}: ${json.error.message}`;
      } catch {
        /* ignore non-JSON body */
      }
      lastError = detail;

      // Retry once on 5xx / 429; fail fast on 4xx config errors
      if (attempt === 1 && (res.status >= 500 || res.status === 429)) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
      break;
    } catch (error) {
      lastError = error instanceof Error ? error.message : "Network error";
      if (attempt === 1) {
        await new Promise((r) => setTimeout(r, 450));
        continue;
      }
    }
  }

  console.error(`Meta CAPI ${eventName} failed`, {
    orderId: order.id,
    error: lastError,
  });
  return { ok: false, error: lastError.slice(0, 240) };
}

/** Deduplicated server-side COD Lead event (same eventId as browser Pixel Lead). */
export function sendMetaCodLead(env: AppEnv, order: MetaCapiOrderContext) {
  return sendMetaCapiEvent(env, "Lead", order);
}

/** Server-side custom event when admin verifies & confirms a COD order. */
export function sendMetaOrderConfirmed(
  env: AppEnv,
  order: MetaCapiOrderContext,
) {
  return sendMetaCapiEvent(env, "OrderConfirmed", {
    ...order,
    eventId: `confirmed-${order.id}`,
  });
}

/** Server-side verified Purchase event (fired once per order at configured stage). */
export function sendMetaConfirmedPurchase(
  env: AppEnv,
  order: MetaCapiOrderContext,
) {
  return sendMetaCapiEvent(env, "Purchase", {
    ...order,
    eventId: `purchase-${order.id}`,
  });
}

export function getPurchaseTriggerStage(env: AppEnv): "confirmed" | "completed" {
  return env.META_PURCHASE_STAGE?.trim().toLowerCase() === "completed"
    ? "completed"
    : "confirmed";
}
