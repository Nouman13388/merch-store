import { createFileRoute } from "@tanstack/react-router";
import { siteUrl } from "../data/site";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: () => {
        const body = [
          "User-agent: *",
          "Allow: /",
          "Disallow: /admin",
          "Disallow: /api/",
          "Disallow: /cart",
          "Disallow: /checkout",
          "Disallow: /order-confirmation",
          "",
          `Sitemap: ${siteUrl}/sitemap.xml`,
        ].join("\n");

        return new Response(body, {
          status: 200,
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
