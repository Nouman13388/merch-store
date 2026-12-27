import { z } from "zod";

const ATTR_KEY = "redline-attr-v1";
const TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days

export const attributionSchema = z
  .object({
    utmSource: z.string().trim().max(100).default(""),
    utmMedium: z.string().trim().max(100).default(""),
    utmCampaign: z.string().trim().max(150).default(""),
    utmContent: z.string().trim().max(150).default(""),
    utmTerm: z.string().trim().max(150).default(""),
    fbclid: z.string().trim().max(200).default(""),
    landingPage: z.string().trim().max(300).default(""),
    capturedAt: z.number().int().nonnegative().optional(),
  })
  .strict();

export type AttributionData = z.infer<typeof attributionSchema>;

export const emptyAttribution: AttributionData = {
  utmSource: "",
  utmMedium: "",
  utmCampaign: "",
  utmContent: "",
  utmTerm: "",
  fbclid: "",
  landingPage: "",
};

const cleanParam = (params: URLSearchParams, key: string, max: number) =>
  (params.get(key) ?? "").trim().slice(0, max);

/**
 * Extracts UTM parameters and Meta click ID (`fbclid`) from a URL query string.
 */
export function parseAttributionFromUrl(
  search: string,
  pathname: string,
  nowMs = Date.now(),
): AttributionData | null {
  const params = new URLSearchParams(search);
  const utmSource = cleanParam(params, "utm_source", 100);
  const utmMedium = cleanParam(params, "utm_medium", 100);
  const utmCampaign = cleanParam(params, "utm_campaign", 150);
  const utmContent = cleanParam(params, "utm_content", 150);
  const utmTerm = cleanParam(params, "utm_term", 150);
  const fbclid = cleanParam(params, "fbclid", 200);

  if (
    !utmSource &&
    !utmMedium &&
    !utmCampaign &&
    !utmContent &&
    !utmTerm &&
    !fbclid
  ) {
    return null;
  }

  return {
    utmSource: utmSource || (fbclid ? "meta" : ""),
    utmMedium: utmMedium || (fbclid ? "paid" : ""),
    utmCampaign,
    utmContent,
    utmTerm,
    fbclid,
    landingPage: pathname.slice(0, 300),
    capturedAt: nowMs,
  };
}

/**
 * Synthesizes a Meta-compliant `_fbc` value from `fbclid` when Meta's cookie
 * was blocked by browser tracking prevention (Safari ITP / ad blockers).
 */
export function synthesizeFbc(
  fbclid: string,
  timestampMs = Date.now(),
): string {
  const clean = fbclid.trim();
  if (!clean) return "";
  return `fb.1.${Math.floor(timestampMs)}.${clean}`;
}

export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  const { pathname, search } = window.location;
  if (pathname.startsWith("/admin")) return;

  try {
    const incoming = parseAttributionFromUrl(search, pathname);
    if (incoming) {
      localStorage.setItem(ATTR_KEY, JSON.stringify(incoming));
      return;
    }
    // Record organic landing page once per 30-day window if no prior attribution exists
    const existing = readAttribution();
    if (!existing.landingPage) {
      localStorage.setItem(
        ATTR_KEY,
        JSON.stringify({
          ...emptyAttribution,
          landingPage: pathname.slice(0, 300),
          capturedAt: Date.now(),
        }),
      );
    }
  } catch {
    /* Storage blocked */
  }
}

export function readAttribution(nowMs = Date.now()): AttributionData {
  if (typeof window === "undefined") return { ...emptyAttribution };
  try {
    const raw = localStorage.getItem(ATTR_KEY);
    if (!raw) return { ...emptyAttribution };
    const parsed = attributionSchema.safeParse(JSON.parse(raw));
    if (!parsed.success) return { ...emptyAttribution };
    if (
      parsed.data.capturedAt &&
      nowMs - parsed.data.capturedAt > TTL_MS
    ) {
      localStorage.removeItem(ATTR_KEY);
      return { ...emptyAttribution };
    }
    return parsed.data;
  } catch {
    return { ...emptyAttribution };
  }
}
