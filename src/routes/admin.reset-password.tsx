import type { SearchSchemaInput } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { AdminResetPassword } from "../features/admin/AdminResetPassword";
import { pageHead } from "../lib/meta";

const resetSearchSchema = z.object({
  token: z.string().optional().catch(undefined),
});

export const Route = createFileRoute("/admin/reset-password")({
  validateSearch: (search: Record<string, unknown> & SearchSchemaInput) =>
    resetSearchSchema.parse(search),
  head: () =>
    pageHead({
      title: "Set New Admin Password",
      noIndex: true,
    }),
  component: () => {
    const { token } = Route.useSearch();
    return <AdminResetPassword token={token ?? ""} />;
  },
});
