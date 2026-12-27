import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminTableSkeleton } from "../components/layout/RouteStates";
import { AdminDiscounts } from "../features/admin/AdminDiscounts";
import { withAdminAuthGuard } from "../features/admin/adminSessionCache";
import { pageHead } from "../lib/meta";
import { listAdminDiscountsFn } from "../server/discounts";

export const Route = createFileRoute("/admin/discounts")({
  beforeLoad: ({ context }) => {
    if (!context.admin) throw redirect({ to: "/admin/login" });
  },
  staleTime: 15_000,
  loader: async () => withAdminAuthGuard(() => listAdminDiscountsFn()),
  pendingComponent: AdminTableSkeleton,
  head: () =>
    pageHead({
      title: "Admin Discounts & Sales",
      noIndex: true,
    }),
  component: () => {
    const discounts = Route.useLoaderData();
    return <AdminDiscounts discounts={discounts} />;
  },
});
