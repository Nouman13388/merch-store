import { createFileRoute } from "@tanstack/react-router";
import { StoreCatalogSkeleton } from "../components/layout/RouteStates";
import { Home } from "../features/Home";
import { siteDescription, siteTagline } from "../data/site";
import { pageHead } from "../lib/meta";
import { listStoreProductsFn } from "../server/catalog";

export const Route = createFileRoute("/")({
  staleTime: 30_000,
  loader: async () => listStoreProductsFn(),
  pendingComponent: StoreCatalogSkeleton,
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
