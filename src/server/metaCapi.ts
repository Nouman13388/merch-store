import { currencyCode, siteUrl } from "../data/site";
import type { AppEnv } from "./env";
import type { OrderItemSnapshot } from "../features/checkout/orderModel";

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value.trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}

function normalizePhoneForMeta(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0") && digits.length === 11) {
    return `92${digits.slice(1)}`;
  }
  return digits;
}

/**
 * Server-side Meta Conversions API Purchase event.
 * Triggered ONLY when an admin marks a COD order as `confirmed`, ensuring Meta
 * optimizes on verified revenue rather than unconfirmed COD submissions.
 */
export async function sendMetaConfirmedPurchase(
  env: AppEnv,
  order: {
    id: string;
    metaEventId: string;
    metaFbp?: string;
    metaFbc?: string;
    metaSourceUrl?: string;
    clientIp?: string;
    clientUa?: string;
    phone: string;
    email: string;
    city: string;
    subtotal: number;
    items: OrderItemSnapshot[];
  },
): Promise<boolean> {
  const pixelId = env.META_PIXEL_ID?.trim();
  const token = env.META_CAPI_TOKEN?.trim();
  if (!pixelId || !token) return false;

  try {
    const userData: Record<string, string | string[]> = {
      ph: [await sha256Hex(normalizePhoneForMeta(order.phone))],
      ct: [await sha256Hex(order.city)],
      country: [await sha256Hex("pk")],
    };
    if (order.email) {
      userData.em = [await sha256Hex(order.email)];
    }
    if (order.metaFbp) {
      userData.fbp = order.metaFbp;
    }
    if (order.metaFbc) {
      userData.fbc = order.metaFbc;
    }
    if (order.clientIp && order.clientIp !== "unknown") {
      userData.client_ip_address = order.clientIp;
    }
    if (order.clientUa) {
      userData.client_user_agent = order.clientUa;
    }

    const body = {
      data: [
        {
          event_name: "Purchase",
          event_time: Math.floor(Date.now() / 1000),
          event_id: order.metaEventId || `purchase-${order.id}`,
          event_source_url: order.metaSourceUrl || `${siteUrl}/checkout`,
          action_source: "website",
          user_data: userData,
          custom_data: {
            currency: currencyCode,
            value: order.subtotal,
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
    };

    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(pixelId)}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      },
    );
    if (!res.ok) {
      console.error("Meta CAPI Purchase failed", {
        orderId: order.id,
        status: res.status,
      });
      return false;
    }
    return true;
  } catch (error) {
    console.error("Meta CAPI Purchase error", {
      orderId: order.id,
      error: error instanceof Error ? error.message : "unknown",
    });
    return false;
  }
}
