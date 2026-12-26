import { createMiddleware, createStart } from "@tanstack/react-start";
import { buildSecurityHeaders } from "./server/security";

const securityHeadersMiddleware = createMiddleware({ type: "request" }).server(
  async ({ pathname, next }) => {
    const result = await next();
    const headers = buildSecurityHeaders(pathname);
    for (const [key, value] of Object.entries(headers)) {
      if (!result.response.headers.has(key)) {
        result.response.headers.set(key, value);
      }
    }
    return result;
  },
);

export const startInstance = createStart(() => ({
  requestMiddleware: [securityHeadersMiddleware],
}));
