import { betterAuth } from "better-auth";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { Kysely } from "kysely";
import { D1Dialect } from "kysely-d1";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { getEnv } from "./env";
import type { AppEnv } from "./env";
import { hashPassword, verifyPassword } from "./password";
import { sendPasswordResetEmail } from "./notifications";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

/**
 * Instantiates Better Auth per request using the request-scoped D1 binding.
 * Public signup is disabled; only pre-provisioned `role === "admin"` users
 * can access administrative operations.
 */
export function createAuth(env: AppEnv = getEnv(), requestUrl?: string) {
  const baseURL =
    env.BETTER_AUTH_URL?.trim() ||
    (requestUrl ? new URL(requestUrl).origin : "http://127.0.0.1:3000");

  const isLocalOrigin = (url: string) =>
    /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/i.test(url);

  const trustedOrigins = [baseURL];
  if (requestUrl && isLocalOrigin(baseURL)) {
    const reqOrigin = new URL(requestUrl).origin;
    if (isLocalOrigin(reqOrigin) && !trustedOrigins.includes(reqOrigin)) {
      trustedOrigins.push(reqOrigin);
    }
  }

  const secret = env.BETTER_AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new Error(
      "BETTER_AUTH_SECRET must be configured with at least 32 characters.",
    );
  }

  const isHttps = baseURL.startsWith("https://");

  return betterAuth({
    baseURL,
    secret,
    trustedOrigins,
    database: {
      db: new Kysely({
        dialect: new D1Dialect({ database: env.DB }),
      }),
      type: "sqlite",
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
      resetPasswordTokenExpiresIn: 60 * 30, // 30 minutes
      revokeSessionsOnPasswordReset: true,
      sendResetPassword: async ({ user, url }) => {
        const record = user as Record<string, unknown>;
        const role = typeof record.role === "string" ? record.role : "user";
        if (role !== "admin") return;
        await sendPasswordResetEmail(env, {
          to: user.email,
          name: user.name,
          resetUrl: url,
        });
      },
      password: {
        hash: hashPassword,
        verify: verifyPassword,
      },
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "user",
          input: false,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // refresh daily
    },
    rateLimit: {
      enabled: true,
      window: 60,
      max: 15,
    },
    advanced: {
      useSecureCookies: isHttps,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: "lax",
        secure: isHttps,
        path: "/",
      },
    },
    plugins: [tanstackStartCookies()],
  });
}

export async function getAdminSession(): Promise<AdminUser | null> {
  try {
    const env = getEnv();
    if (!env.DB || !env.BETTER_AUTH_SECRET) return null;
    const headers = getRequestHeaders();
    const auth = createAuth(env);
    const result = await auth.api.getSession({ headers });
    if (!result?.user) return null;
    const role =
      typeof (result.user as { role?: unknown }).role === "string"
        ? (result.user as { role: string }).role
        : "user";
    if (role !== "admin") return null;
    return {
      id: result.user.id,
      email: result.user.email,
      name: result.user.name,
      role,
    };
  } catch {
    return null;
  }
}

export async function requireAdmin(): Promise<AdminUser> {
  const admin = await getAdminSession();
  if (!admin) {
    throw new Error("Unauthorized");
  }
  return admin;
}
