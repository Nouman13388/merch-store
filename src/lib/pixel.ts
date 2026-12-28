import { currencyCode } from "../data/site";
import type { Product } from "../data/products";

type FbqFn = ((...args: unknown[]) => void) & {
  callMethod?: (...args: unknown[]) => void;
  queue?: unknown[][];
  loaded?: boolean;
  version?: string;
  push?: (...args: unknown[]) => void;
};

declare global {
  interface Window {
    fbq?: FbqFn;
    _fbq?: FbqFn;
    __REDLINE_META__?: { pixelId?: string; initialized?: boolean };
  }
}

const buildPixelId =
  typeof import.meta !== "undefined" &&
  typeof import.meta.env !== "undefined" &&
  typeof import.meta.env.VITE_META_PIXEL_ID === "string"
    ? import.meta.env.VITE_META_PIXEL_ID.trim()
    : "";

function getActivePixelId(): string {
  if (typeof window !== "undefined") {
    const runtimeId = window.__REDLINE_META__?.pixelId?.trim() ?? "";
    if (runtimeId) return runtimeId;
  }
  return buildPixelId;
}

let initialized = false;
let lastTrackedPath = "";
let lastViewedProduct = "";
let lastViewedAt = 0;

export function isPixelEnabled(): boolean {
  const id = getActivePixelId();
  return Boolean(id) && /^\d{5,20}$/.test(id);
}

export function createEventId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `evt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function initMetaPixel(): void {
  if (typeof window === "undefined" || initialized || !isPixelEnabled()) return;
  initialized = true;
  if (window.__REDLINE_META__?.initialized && window.fbq) return;

  if (!window.fbq) {
    const fbq: FbqFn = (...args: unknown[]) => {
      if (fbq.callMethod) {
        fbq.callMethod(...args);
      } else {
        fbq.queue?.push(args);
      }
    };
    fbq.queue = [];
    fbq.loaded = true;
    fbq.version = "2.0";
    fbq.push = fbq;
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  const id = getActivePixelId();
  if (!id) return;
  window.fbq("init", id);
}

function track(
  event: string,
  params?: Record<string, unknown>,
  eventId?: string,
) {
  if (typeof window === "undefined" || !isPixelEnabled()) return;
  initMetaPixel();
  if (!window.fbq) return;
  if (eventId) {
    window.fbq("track", event, params ?? {}, { eventID: eventId });
  } else if (params) {
    window.fbq("track", event, params);
  } else {
    window.fbq("track", event);
  }
}

export function trackPageView(pathname: string): void {
  if (!pathname || pathname.startsWith("/admin") || pathname === lastTrackedPath)
    return;
  lastTrackedPath = pathname;
  track("PageView", undefined, createEventId());
}

export function trackViewContent(product: Product): void {
  const now = Date.now();
  if (product.id === lastViewedProduct && now - lastViewedAt < 1500) return;
  lastViewedProduct = product.id;
  lastViewedAt = now;
  track(
    "ViewContent",
    {
      content_ids: [product.id],
      content_name: product.name,
      content_category: product.category,
      content_type: "product",
      currency: currencyCode,
      value: product.price,
    },
    createEventId(),
  );
}

export function trackAddToCart(product: Product, qty: number): void {
  track(
    "AddToCart",
    {
      content_ids: [product.id],
      content_name: product.name,
      content_type: "product",
      contents: [{ id: product.id, quantity: qty, item_price: product.price }],
      currency: currencyCode,
      value: product.price * qty,
    },
    createEventId(),
  );
}

export function trackInitiateCheckout(
  contentIds: string[],
  numItems: number,
  subtotal: number,
): void {
  track(
    "InitiateCheckout",
    {
      content_ids: contentIds,
      content_type: "product",
      num_items: numItems,
      currency: currencyCode,
      value: subtotal,
    },
    createEventId(),
  );
}

/**
 * COD orders start in `pending` state until verified by the store admin.
 * Fire `Lead` (not `Purchase`) on order submission; `Purchase` is reserved for
 * server-side CAPI when an admin marks the order `confirmed`.
 */
export function trackCodOrderLead(
  eventId: string,
  contentIds: string[],
  numItems: number,
  subtotal: number,
): void {
  track(
    "Lead",
    {
      content_ids: contentIds,
      content_category: "COD Order",
      content_type: "product",
      num_items: numItems,
      currency: currencyCode,
      value: subtotal,
    },
    eventId,
  );
}
