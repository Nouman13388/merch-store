import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminSecurity } from "../features/admin/AdminSecurity";
import { pageHead } from "../lib/meta";
import { getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/security")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (!admin) throw redirect({ to: "/admin/login" });
    return { admin };
  },
  head: () =>
    pageHead({
      title: "Admin Security",
      noIndex: true,
    }),
  component: () => {
    const { admin } = Route.useRouteContext();
    return <AdminSecurity adminEmail={admin.email} />;
  },
});
