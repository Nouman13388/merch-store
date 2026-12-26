import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminLogin } from "../features/admin/AdminLogin";
import { pageHead } from "../lib/meta";
import { getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/login")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (admin) {
      throw redirect({ to: "/admin" });
    }
  },
  head: () =>
    pageHead({
      title: "Admin Sign In",
      noIndex: true,
    }),
  component: AdminLogin,
});
