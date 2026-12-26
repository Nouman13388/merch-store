import { createFileRoute, notFound, redirect } from "@tanstack/react-router";
import { AdminOrderDetail } from "../features/admin/AdminOrderDetail";
import { pageHead } from "../lib/meta";
import { getAdminOrderFn, getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/$id")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (!admin) {
      throw redirect({ to: "/admin/login" });
    }
    return { admin };
  },
  loader: async ({ params }) => {
    const detail = await getAdminOrderFn({ data: { id: params.id } });
    if (!detail) throw notFound();
    return detail;
  },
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
