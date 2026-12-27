import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminForgotPassword } from "../features/admin/AdminForgotPassword";
import { pageHead } from "../lib/meta";
import { getAdminSessionFn } from "../server/orders";

export const Route = createFileRoute("/admin/forgot-password")({
  beforeLoad: async () => {
    const { admin } = await getAdminSessionFn();
    if (admin) {
      throw redirect({ to: "/admin" });
    }
  },
  head: () =>
    pageHead({
      title: "Reset Admin Password",
      noIndex: true,
    }),
  component: AdminForgotPassword,
});
