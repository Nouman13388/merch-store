import type { AppEnv } from "./env";

export function getClientIp(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

/**
 * Verifies same-origin for mutating requests (defense-in-depth CSRF protection).
 */
export function isAllowedOrigin(request: Request, env?: AppEnv): boolean {
  const origin = request.headers.get("Origin");
  if (!origin) return true; // Non-browser / same-origin navigation without Origin header
  try {
    const reqOrigin = new URL(request.url).origin;
    if (origin === reqOrigin) return true;
    if (env?.BETTER_AUTH_URL) {
      return origin === new URL(env.BETTER_AUTH_URL).origin;
    }
    return false;
  } catch {
    return false;
  }
}

export async function enforceRateLimit(
  limiter: RateLimit | undefined,
  key: string,
): Promise<boolean> {
  if (!limiter) return true;
  try {
    const result = await limiter.limit({ key });
    return result.success;
  } catch {
    // Fail open only if local/unbound runtime throws; production Workers always bind it.
    return true;
  }
}

export function buildSecurityHeaders(pathname: string): Record<string, string> {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://connect.facebook.net https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https://www.facebook.com",
    "font-src 'self'",
    "connect-src 'self' https://www.facebook.com https://connect.facebook.net https://cloudflareinsights.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self' https://www.facebook.com",
  ].join("; ");

  const headers: Record<string, string> = {
    "Content-Security-Policy": csp,
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  };

  if (pathname.startsWith("/admin") || pathname.startsWith("/api/auth")) {
    headers["Cache-Control"] = "no-store, no-cache, must-revalidate";
    headers["X-Robots-Tag"] = "noindex, nofollow";
  }

  return headers;
}

/**
 * Escapes a single CSV field (RFC 4180) and neutralizes spreadsheet formula injection.
 */
export function safeCsvCell(value: string | number | null | undefined): string {
  let str = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  if (/[",\r\n]/.test(str)) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}
