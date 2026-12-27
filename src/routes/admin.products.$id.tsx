import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { AdminFormSkeleton } from "../components/layout/RouteStates";
import { AdminProductForm } from "../features/admin/AdminProductForm";
import { withAdminAuthGuard } from "../features/admin/adminSessionCache";
import { pageHead } from "../lib/meta";
import { getAdminProductFn } from "../server/catalog";

export const Route = createFileRoute("/admin/products/$id")({
  beforeLoad: ({ context }) => {
    if (!context.admin) throw redirect({ to: "/admin/login" });
  },
  staleTime: 10_000,
  loader: async ({ params }) =>
    withAdminAuthGuard(async () => {
      const product = await getAdminProductFn({ data: { id: params.id } });
      if (!product) throw notFound();
      return product;
    }),
  pendingComponent: AdminFormSkeleton,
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
