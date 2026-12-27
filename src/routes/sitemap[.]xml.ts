import { createFileRoute } from "@tanstack/react-router";
import { siteUrl } from "../data/site";
import { getActiveProductsFromDb } from "../server/catalog";
import { getEnv } from "../server/env";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const products = await getActiveProductsFromDb(getEnv());
        const urls = [
          { loc: `${siteUrl}/`, priority: "1.0" },
          { loc: `${siteUrl}/shop`, priority: "0.9" },
          { loc: `${siteUrl}/about`, priority: "0.6" },
          { loc: `${siteUrl}/contact`, priority: "0.6" },
          ...products.map((p) => ({
            loc: `${siteUrl}/shop/${p.slug}`,
            priority: "0.8",
          })),
        ];

        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map((u) => `  <url><loc>${u.loc}</loc><priority>${u.priority}</priority></url>`).join("\n")}
</urlset>`;

        return new Response(xml, {
          status: 200,
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});
