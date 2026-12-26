import { createFileRoute } from "@tanstack/react-router";
import { createAuth } from "../../../server/auth";
import { getEnv } from "../../../server/env";
import {
  enforceRateLimit,
  getClientIp,
  isAllowedOrigin,
} from "../../../server/security";

async function handleAuth(request: Request): Promise<Response> {
  const env = getEnv();

  if (request.method !== "GET" && request.method !== "HEAD") {
    if (!isAllowedOrigin(request, env)) {
      return new Response(JSON.stringify({ error: "Forbidden origin" }), {
        status: 403,
        headers: { "Content-Type": "application/json" },
      });
    }
    const ip = getClientIp(request);
    const allowed = await enforceRateLimit(env.AUTH_LIMITER, `auth:${ip}`);
    if (!allowed) {
      return new Response(
        JSON.stringify({ error: "Too many authentication attempts. Try again shortly." }),
        {
          status: 429,
          headers: { "Content-Type": "application/json" },
        },
      );
    }
  }

  const auth = createAuth(env, request.url);
  return auth.handler(request);
}

export const Route = createFileRoute("/api/auth/$")({
  server: {
    handlers: {
      GET: ({ request }) => handleAuth(request),
      POST: ({ request }) => handleAuth(request),
    },
  },
});
