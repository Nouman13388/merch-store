import { createFileRoute, redirect } from "@tanstack/react-router";
import { AdminLogin } from "../features/admin/AdminLogin";
import { pageHead } from "../lib/meta";

export const Route = createFileRoute("/admin/login")({
  beforeLoad: ({ context }) => {
    if (context.admin) {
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
