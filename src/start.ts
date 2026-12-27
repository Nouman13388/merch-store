import { createMiddleware, createStart } from "@tanstack/react-start";
import { buildSecurityHeaders } from "./server/security";

const securityHeadersMiddleware = createMiddleware({ type: "request" }).server(
  async ({ request, pathname, next }) => {
    const url = new URL(request.url);
    if (url.hostname === "www.redlineclothing.store") {
      url.hostname = "redlineclothing.store";
      return Response.redirect(url.toString(), 301);
    }
    const result = await next();
    const headers = buildSecurityHeaders(pathname);
    for (const [key, value] of Object.entries(headers)) {
      if (!result.response.headers.has(key)) {
        result.response.headers.set(key, value);
      }
    }
    if (result.response.status === 404 && !result.response.headers.has("X-Robots-Tag")) {
      result.response.headers.set("X-Robots-Tag", "noindex, nofollow");
    }
    return result;
  },
);

export const startInstance = createStart(() => ({
  requestMiddleware: [securityHeadersMiddleware],
}));
