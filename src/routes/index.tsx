import { createFileRoute } from "@tanstack/react-router";
import { Home } from "../features/Home";
import { siteDescription, siteTagline } from "../data/site";
import { pageHead } from "../lib/meta";
import { listStoreProductsFn } from "../server/catalog";

export const Route = createFileRoute("/")({
  loader: async () => listStoreProductsFn(),
  head: () =>
    pageHead({
      title: siteTagline,
      description: siteDescription,
      path: "/",
    }),
  component: () => {
    const products = Route.useLoaderData();
    return <Home products={products} />;
  },
});
