import { useEffect, useState } from "react";
import {
  Link,
  useNavigate,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { Icon } from "../../components/ui/Icon";
import { authClient } from "../../lib/authClient";
import { clearAdminSessionCache } from "./adminSessionCache";

const NAV_ITEMS = [
  { to: "/admin" as const, label: "Orders", exact: true },
  { to: "/admin/products" as const, label: "Products", exact: false },
  { to: "/admin/discounts" as const, label: "Discounts & Sales", exact: false },
  { to: "/admin/security" as const, label: "Security", exact: false },
];

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();
  const { isNavigating, targetPath, renderedPath } = useRouterState({
    select: (s) => ({
      isNavigating: s.isLoading || s.status === "pending",
      targetPath: s.location.pathname,
      renderedPath: s.resolvedLocation?.pathname ?? s.location.pathname,
    }),
  });

  // Close mobile drawer when route changes or Escape is pressed
  useEffect(() => {
    setMenuOpen(false);
  }, [targetPath]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearAdminSessionCache();
      await router.invalidate();
      await navigate({ to: "/admin/login", replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="adm-shell">
      <header className="adm-topbar">
        <button
          type="button"
          className="adm-menu-btn"
          aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <Link
          to="/admin"
          preload="intent"
          className="adm-brand"
          onClick={() => setMenuOpen(false)}
        >
          <BrandLogo className="adm-logo" />
          <span>Red.Line Admin</span>
        </Link>
        <a
          className="adm-store-link"
          href="/"
          target="_blank"
          rel="noopener noreferrer"
        >
          Store ↗
        </a>
      </header>

      <aside
        className={`adm-sidebar ${menuOpen ? "is-open" : ""}`}
        aria-label="Admin navigation"
      >
        <div className="adm-sidebar-head">
          <Link
            to="/admin"
            preload="intent"
            className="adm-brand"
            onClick={() => setMenuOpen(false)}
          >
            <BrandLogo className="adm-logo" />
            <div>
              <strong>Red.Line</strong>
              <small>Store Admin</small>
            </div>
          </Link>
        </div>

        <nav className="adm-nav">
          {NAV_ITEMS.map((item) => {
            const isTargetPending =
              isNavigating &&
              targetPath !== renderedPath &&
              (item.exact
                ? targetPath === item.to || targetPath === `${item.to}/`
                : targetPath.startsWith(item.to));
            return (
              <Link
                key={item.to}
                to={item.to}
                preload="intent"
                activeOptions={{ exact: item.exact }}
                activeProps={{ className: "adm-nav-link is-active" }}
                inactiveProps={{
                  className: `adm-nav-link ${isTargetPending ? "is-loading" : ""}`,
                }}
                onClick={() => setMenuOpen(false)}
              >
                <span>{item.label}</span>
                {isTargetPending && (
                  <span className="adm-nav-dot" aria-hidden="true" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="adm-sidebar-foot">
          <a
            className="adm-nav-link"
            href="/"
            target="_blank"
            rel="noopener noreferrer"
          >
            View Storefront ↗
          </a>
          <p className="adm-user-email" title={adminEmail}>
            {adminEmail}
          </p>
          <button
            type="button"
            className="adm-signout-btn"
            disabled={signingOut}
            onClick={handleSignOut}
          >
            {signingOut ? "Signing out…" : "Sign out"}
          </button>
        </div>
      </aside>

      {menuOpen && (
        <div
          className="adm-backdrop"
          aria-hidden="true"
          onClick={() => setMenuOpen(false)}
        />
      )}

      <div
        className={`adm-main ${isNavigating ? "is-transitioning" : ""}`}
        aria-busy={isNavigating || undefined}
      >
        {children}
      </div>
    </div>
  );
}
