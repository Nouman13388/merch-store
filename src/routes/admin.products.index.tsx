import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminTableSkeleton } from "../components/layout/RouteStates";
import { AdminProducts } from "../features/admin/AdminProducts";
import { withAdminAuthGuard } from "../features/admin/adminSessionCache";
import { pageHead } from "../lib/meta";
import { listAdminProductsFn } from "../server/catalog";

export const Route = createFileRoute("/admin/products/")({
  beforeLoad: ({ context }) => {
    if (!context.admin) throw redirect({ to: "/admin/login" });
  },
  staleTime: 15_000,
  loader: async () => withAdminAuthGuard(() => listAdminProductsFn()),
  pendingComponent: AdminTableSkeleton,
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
