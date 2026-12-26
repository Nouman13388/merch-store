import { createFileRoute, notFound } from "@tanstack/react-router";
import { findProductBySlug } from "../data/products";
import { ProductDetail } from "../features/catalog/ProductDetail";
import { pageHead } from "../lib/meta";
import { money } from "../lib/money";

export const Route = createFileRoute("/shop/$slug")({
  loader: ({ params }) => {
    const product = findProductBySlug(params.slug);
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) =>
    loaderData
      ? pageHead({
          title: `${loaderData.name} (${money(loaderData.price)})`,
          description: `${loaderData.details} Cash on Delivery across Pakistan.`,
          path: `/shop/${loaderData.slug}`,
          image: loaderData.images[0]?.src,
          type: "product",
        })
      : pageHead({ title: "Jacket not found", noIndex: true }),
  component: () => {
    const product = Route.useLoaderData();
    return <ProductDetail key={product.id} product={product} />;
  },
});
