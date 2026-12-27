import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminFormSkeleton } from "../components/layout/RouteStates";
import { AdminSecurity } from "../features/admin/AdminSecurity";
import { pageHead } from "../lib/meta";

export const Route = createFileRoute("/admin/security")({
  beforeLoad: ({ context }) => {
    if (!context.admin) throw redirect({ to: "/admin/login" });
    return { admin: context.admin };
  },
  pendingComponent: AdminFormSkeleton,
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
