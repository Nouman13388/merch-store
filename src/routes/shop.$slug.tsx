import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductDetailSkeleton } from "../components/layout/RouteStates";
import { ProductDetail } from "../features/catalog/ProductDetail";
import { pageHead } from "../lib/meta";
import { money } from "../lib/money";
import { getStoreProductBySlugFn } from "../server/catalog";

export const Route = createFileRoute("/shop/$slug")({
  staleTime: 30_000,
  loader: async ({ params }) => {
    const data = await getStoreProductBySlugFn({ data: { slug: params.slug } });
    if (!data.product) throw notFound();
    return data;
  },
  pendingComponent: ProductDetailSkeleton,
  head: ({ loaderData }) =>
    loaderData?.product
      ? pageHead({
          title: `${loaderData.product.name} (${money(loaderData.product.price)})`,
          description: `${loaderData.product.details} Cash on Delivery across Pakistan.`,
          path: `/shop/${loaderData.product.slug}`,
          image: loaderData.product.images[0]?.src,
          type: "product",
        })
      : pageHead({ title: "Jacket not found", noIndex: true }),
  component: () => {
    const { product, related } = Route.useLoaderData();
    if (!product) return null;
    return <ProductDetail key={product.id} product={product} related={related} />;
  },
});
