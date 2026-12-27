import { createServerFn } from "@tanstack/react-start";
import { getEnv } from "./env";

export type PublicMetaConfig = {
  pixelId: string;
  domainVerification: string;
};

/**
 * Reads public (non-secret) Meta Pixel ID and Domain Verification token from
 * Worker runtime environment with build-time VITE_* fallback.
 * Never exposes META_CAPI_TOKEN or any server secret.
 */
export const getPublicMetaConfigFn = createServerFn({ method: "GET" }).handler(
  (): PublicMetaConfig => {
    const env = getEnv();
    const rawPixel =
      env.META_PIXEL_ID?.trim() ||
      (typeof import.meta.env?.VITE_META_PIXEL_ID === "string"
        ? import.meta.env.VITE_META_PIXEL_ID.trim()
        : "");
    const rawVerify =
      env.META_DOMAIN_VERIFICATION?.trim() ||
      (typeof import.meta.env?.VITE_META_DOMAIN_VERIFICATION === "string"
        ? import.meta.env.VITE_META_DOMAIN_VERIFICATION.trim()
        : "");
    return {
      pixelId: /^\d{5,20}$/.test(rawPixel) ? rawPixel : "",
      domainVerification: /^[a-zA-Z0-9_-]{8,120}$/.test(rawVerify)
        ? rawVerify
        : "",
    };
  },
);
