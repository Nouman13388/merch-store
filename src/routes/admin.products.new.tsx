import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminProductForm } from "../features/admin/AdminProductForm";
import { pageHead } from "../lib/meta";
import { getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/products/new")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (!admin) throw redirect({ to: "/admin/login" });
    return { admin };
  },
  head: () =>
    pageHead({
      title: "Add Product",
      noIndex: true,
    }),
  component: () => <AdminProductForm />,
});
