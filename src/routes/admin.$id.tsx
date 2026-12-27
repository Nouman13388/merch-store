import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { AdminFormSkeleton } from "../components/layout/RouteStates";
import { AdminOrderDetail } from "../features/admin/AdminOrderDetail";
import { withAdminAuthGuard } from "../features/admin/adminSessionCache";
import { pageHead } from "../lib/meta";
import { getAdminOrderFn } from "../server/orders";

export const Route = createFileRoute("/admin/$id")({
  beforeLoad: ({ context }) => {
    if (!context.admin) {
      throw redirect({ to: "/admin/login" });
    }
  },
  staleTime: 10_000,
  loader: async ({ params }) =>
    withAdminAuthGuard(async () => {
      const detail = await getAdminOrderFn({ data: { id: params.id } });
      if (!detail) throw notFound();
      return detail;
    }),
  pendingComponent: AdminFormSkeleton,
  head: ({ loaderData }) =>
    pageHead({
      title: loaderData ? `Order ${loaderData.order.id}` : "Order Not Found",
      noIndex: true,
    }),
  component: () => {
    const data = Route.useLoaderData();
    return <AdminOrderDetail data={data} />;
  },
});
