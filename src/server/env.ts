import { env as cfEnv } from "cloudflare:workers";

export type AppEnv = Cloudflare.Env & {
  BETTER_AUTH_SECRET?: string;
  BETTER_AUTH_URL?: string;
  RESEND_API_KEY?: string;
  ORDER_NOTIFY_EMAIL?: string;
  ORDER_FROM_EMAIL?: string;
  META_PIXEL_ID?: string;
  META_CAPI_TOKEN?: string;
  META_DOMAIN_VERIFICATION?: string;
  /** Which COD order stage triggers Meta CAPI Purchase: "confirmed" (default) or "completed". */
  META_PURCHASE_STAGE?: string;
  /** Optional Meta Events Manager Test Event code (e.g. TEST12345) for live validation. */
  META_TEST_EVENT_CODE?: string;
};

export function getEnv(): AppEnv {
  return cfEnv as AppEnv;
}
