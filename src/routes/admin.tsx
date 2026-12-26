import { createFileRoute, Outlet } from "@tanstack/react-router";
import { pageHead } from "../lib/meta";

export const Route = createFileRoute("/admin")({
  head: () =>
    pageHead({
      title: "Admin",
      noIndex: true,
    }),
  component: Outlet,
});
