import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminDiscounts } from "../features/admin/AdminDiscounts";
import { pageHead } from "../lib/meta";
import { listAdminDiscountsFn } from "../server/discounts";
import { getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/discounts")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (!admin) throw redirect({ to: "/admin/login" });
    return { admin };
  },
  loader: async () => listAdminDiscountsFn(),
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
