import type { SearchSchemaInput } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { StoreCatalogSkeleton } from "../components/layout/RouteStates";
import { Catalog } from "../features/catalog/Catalog";
import { searchSchema } from "../features/catalog/search";
import { pageHead } from "../lib/meta";
import { listStoreProductsFn } from "../server/catalog";

export const Route = createFileRoute("/shop/")({
  validateSearch: (search: Record<string, unknown> & SearchSchemaInput) =>
    searchSchema.parse(search),
  staleTime: 30_000,
  loader: async () => listStoreProductsFn(),
  pendingComponent: StoreCatalogSkeleton,
  head: () =>
    pageHead({
      title: "Shop Leather Jackets",
      description:
        "Browse clean-cut and racing leather jackets by Red.Line Clothing. Sizes S to XL with Cash on Delivery across Pakistan.",
      path: "/shop",
    }),
  component: Page,
});

function Page() {
  const products = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <Catalog
      products={products}
      search={search}
      onChange={(next) => {
        void navigate({ search: { ...search, ...next } });
      }}
    />
  );
}
