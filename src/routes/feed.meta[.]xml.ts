import { createFileRoute } from "@tanstack/react-router";
import { buildMetaCatalogXml } from "../lib/metaFeed";
import { getActiveProductsFromDb } from "../server/catalog";
import { getEnv } from "../server/env";

export const Route = createFileRoute("/feed/meta.xml")({
  server: {
    handlers: {
      GET: async () => {
        const products = await getActiveProductsFromDb(getEnv());
        const xml = buildMetaCatalogXml(products);
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=300",
          },
        });
      },
    },
  },
});
