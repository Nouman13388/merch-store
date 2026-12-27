import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminProducts } from "../features/admin/AdminProducts";
import { pageHead } from "../lib/meta";
import { listAdminProductsFn } from "../server/catalog";
import { getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/products/")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (!admin) throw redirect({ to: "/admin/login" });
    return { admin };
  },
  loader: async () => listAdminProductsFn(),
  head: () =>
    pageHead({
      title: "Admin Products",
      noIndex: true,
    }),
  component: () => {
    const products = Route.useLoaderData();
    return <AdminProducts products={products} />;
  },
});
