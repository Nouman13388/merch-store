import { redirect } from "@tanstack/react-router";
import type { AdminUser } from "../../server/auth";
import { getAdminSessionFn } from "../../server/orders";

const CLIENT_TTL_MS = 30_000;

let cachedAdmin: AdminUser | null | undefined;
let cachedAt = 0;

/**
 * Resolves the current admin session.
 * - On SSR: always calls the server function directly (never uses module cache).
 * - On client: reuses a valid admin session for 30s across sidebar tab switches
 *   so navigating between Orders / Products / Discounts / Security does not stall
 *   on redundant auth roundtrips. Every data loader & mutation still enforces
 *   `requireAdmin()` authoritatively on the server.
 */
export async function loadAdminSession(): Promise<AdminUser | null> {
  if (typeof window === "undefined") {
    const { admin } = await getAdminSessionFn();
    return admin;
  }
  const now = Date.now();
  if (cachedAdmin && now - cachedAt < CLIENT_TTL_MS) {
    return cachedAdmin;
  }
  const { admin } = await getAdminSessionFn();
  cachedAdmin = admin;
  cachedAt = now;
  return admin;
}

export function clearAdminSessionCache() {
  cachedAdmin = undefined;
  cachedAt = 0;
}

/**
 * Wraps authenticated admin loaders so an expired/revoked server session
 * cleanly clears client cache and redirects to `/admin/login`.
 */
export async function withAdminAuthGuard<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err) {
    if (err instanceof Error && /unauthorized/i.test(err.message)) {
      clearAdminSessionCache();
      throw redirect({ to: "/admin/login" });
    }
    throw err;
  }
}
