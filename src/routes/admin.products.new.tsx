import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminFormSkeleton } from "../components/layout/RouteStates";
import { AdminProductForm } from "../features/admin/AdminProductForm";
import { pageHead } from "../lib/meta";

export const Route = createFileRoute("/admin/products/new")({
  beforeLoad: ({ context }) => {
    if (!context.admin) throw redirect({ to: "/admin/login" });
  },
  pendingComponent: AdminFormSkeleton,
  head: () =>
    pageHead({
      title: "Add Product",
      noIndex: true,
    }),
  component: () => <AdminProductForm />,
});
