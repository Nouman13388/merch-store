import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { Icon } from "../../components/ui/Icon";
import { authClient } from "../../lib/authClient";

export function AdminShell({
  adminEmail,
  children,
}: {
  adminEmail: string;
  children: React.ReactNode;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();

  async function handleSignOut() {
    await authClient.signOut();
    await router.invalidate();
    await navigate({ to: "/admin/login", replace: true });
  }

  const navItems = [
    { to: "/admin" as const, label: "Orders", exact: true },
    { to: "/admin/products" as const, label: "Products", exact: false },
    { to: "/admin/discounts" as const, label: "Discounts & Sales", exact: false },
    { to: "/admin/security" as const, label: "Security", exact: false },
  ];

  return (
    <div className="adm-shell">
      <header className="adm-topbar">
        <button
          type="button"
          className="adm-menu-btn"
          aria-label={menuOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <Icon name={menuOpen ? "close" : "menu"} />
        </button>
        <Link to="/admin" className="adm-brand" onClick={() => setMenuOpen(false)}>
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

      <aside className={`adm-sidebar ${menuOpen ? "is-open" : ""}`} aria-label="Admin navigation">
        <div className="adm-sidebar-head">
          <Link to="/admin" className="adm-brand" onClick={() => setMenuOpen(false)}>
            <BrandLogo className="adm-logo" />
            <div>
              <strong>Red.Line</strong>
              <small>Store Admin</small>
            </div>
          </Link>
        </div>

        <nav className="adm-nav">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              activeProps={{ className: "adm-nav-link is-active" }}
              inactiveProps={{ className: "adm-nav-link" }}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </Link>
          ))}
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
          <button type="button" className="adm-signout-btn" onClick={handleSignOut}>
            Sign out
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

      <div className="adm-main">{children}</div>
    </div>
  );
}
