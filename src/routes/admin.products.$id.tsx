import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { AdminProductForm } from "../features/admin/AdminProductForm";
import { pageHead } from "../lib/meta";
import { getAdminProductFn } from "../server/catalog";
import { getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/products/$id")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (!admin) throw redirect({ to: "/admin/login" });
    return { admin };
  },
  loader: async ({ params }) => {
    const product = await getAdminProductFn({ data: { id: params.id } });
    if (!product) throw notFound();
    return product;
  },
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData ? `Edit ${loaderData.name}` : "Product Not Found",
      noIndex: true,
    }),
  component: () => {
    const product = Route.useLoaderData();
    return <AdminProductForm key={product.id} product={product} />;
  },
});
