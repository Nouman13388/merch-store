import type { SearchSchemaInput } from "@tanstack/react-router";
import { createFileRoute, redirect } from "@tanstack/react-router";
import { z } from "zod";
import { AdminTableSkeleton } from "../components/layout/RouteStates";
import { AdminOrders } from "../features/admin/AdminOrders";
import { withAdminAuthGuard } from "../features/admin/adminSessionCache";
import { ORDER_STATUSES } from "../features/checkout/orderModel";
import { pageHead } from "../lib/meta";
import { listAdminOrdersFn } from "../server/orders";

const adminSearchSchema = z.object({
  status: z.enum(["all", ...ORDER_STATUSES]).optional().catch(undefined),
  q: z.string().max(80).optional().catch(undefined),
});

export const Route = createFileRoute("/admin/")({
  validateSearch: (search: Record<string, unknown> & SearchSchemaInput) =>
    adminSearchSchema.parse(search),
  beforeLoad: ({ context }) => {
    if (!context.admin) {
      throw redirect({ to: "/admin/login" });
    }
  },
  loaderDeps: ({ search }) => ({
    status: search.status ?? "all",
    q: search.q ?? "",
  }),
  staleTime: 15_000,
  loader: async ({ deps }) =>
    withAdminAuthGuard(() =>
      listAdminOrdersFn({ data: { status: deps.status, q: deps.q } }),
    ),
  pendingComponent: AdminTableSkeleton,
  head: () =>
    pageHead({
      title: "Admin Orders",
      noIndex: true,
    }),
  component: AdminIndexPage,
});

function AdminIndexPage() {
  const data = Route.useLoaderData();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const activeStatus = search.status ?? "all";
  const activeQuery = search.q ?? "";

  return (
    <AdminOrders
      status={activeStatus}
      query={activeQuery}
      counts={data.counts}
      totalOrders={data.totalOrders}
      confirmedRevenue={data.confirmedRevenue}
      orders={data.orders}
      campaigns={data.campaigns}
      onFilterChange={(next) => {
        const nextStatus = next.status ?? activeStatus;
        const nextQ = next.q !== undefined ? next.q : activeQuery;
        void navigate({
          search: {
            ...(nextStatus !== "all" ? { status: nextStatus } : {}),
            ...(nextQ ? { q: nextQ } : {}),
          },
        });
      }}
    />
  );
}
