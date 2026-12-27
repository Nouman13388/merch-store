import { createFileRoute, Outlet, useRouterState } from "@tanstack/react-router";
import { BrandLogo } from "../components/ui/BrandLogo";
import { AdminShell } from "../features/admin/AdminShell";
import { loadAdminSession } from "../features/admin/adminSessionCache";
import { pageHead } from "../lib/meta";

export const Route = createFileRoute("/admin")({
  beforeLoad: async () => {
    const admin = await loadAdminSession();
    return { admin };
  },
  head: () =>
    pageHead({
      title: "Admin",
      noIndex: true,
    }),
  component: AdminLayoutRoute,
});

function AdminLayoutRoute() {
  const { admin } = Route.useRouteContext();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const isAuthPage =
    pathname === "/admin/login" ||
    pathname === "/admin/forgot-password" ||
    pathname === "/admin/reset-password";

  if (isAuthPage || !admin) {
    return (
      <div className="adm-auth-page">
        <div className="adm-auth-brand">
          <BrandLogo className="adm-auth-logo" />
        </div>
        <Outlet />
        <p className="adm-auth-back">
          <a className="text-link" href="/">
            ← Back to Red.Line storefront
          </a>
        </p>
      </div>
    );
  }

  return (
    <AdminShell adminEmail={admin.email}>
      <Outlet />
    </AdminShell>
  );
}
