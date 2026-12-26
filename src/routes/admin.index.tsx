import type { SearchSchemaInput } from "@tanstack/react-router";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { AdminOrders } from "../features/admin/AdminOrders";
import { ORDER_STATUSES } from "../features/checkout/orderModel";
import { pageHead } from "../lib/meta";
import { getAdminSessionFn, listAdminOrdersFn } from "../server/orders";

const adminSearchSchema = z.object({
  status: z.enum(["all", ...ORDER_STATUSES]).optional().catch(undefined),
});

export const Route = createFileRoute("/admin/")({
  validateSearch: (search: Record<string, unknown> & SearchSchemaInput) =>
    adminSearchSchema.parse(search),
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (!admin) {
      throw redirect({ to: "/admin/login" });
    }
    return { admin };
  },
  loaderDeps: ({ search }) => ({ status: search.status ?? "all" }),
  loader: async ({ deps }) => listAdminOrdersFn({ data: { status: deps.status } }),
  head: () =>
    pageHead({
      title: "Admin Orders",
      noIndex: true,
    }),
  component: AdminIndexPage,
});

function AdminIndexPage() {
  const { admin } = Route.useRouteContext();
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const activeStatus = search.status ?? "all";

  return (
    <AdminOrders
      status={activeStatus}
      counts={data.counts}
      totalOrders={data.totalOrders}
      confirmedRevenue={data.confirmedRevenue}
      orders={data.orders}
      adminEmail={admin.email}
      onStatusFilter={(next) => {
        void navigate({
          search: next === "all" ? {} : { status: next },
        });
      }}
    />
  );
}
