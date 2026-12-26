import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { paymentCopy, shippingCopy, siteName } from "../../data/site";
import { BrandLogo } from "../ui/BrandLogo";
import { Icon } from "../ui/Icon";
import { useCart } from "../../features/cart/CartProvider";

export function Header() {
  const [open, setOpen] = useState(false);
  const cart = useCart();
  return (
    <>
      <div className="announcement">
        {shippingCopy} <span aria-hidden="true">·</span> {paymentCopy}
      </div>
      <header className="site-header">
        <div className="container header-inner">
          <nav className="desktop-nav" aria-label="Main">
            <Link
              to="/"
              activeProps={{ className: "active" }}
              activeOptions={{ exact: true }}
            >
              Home
            </Link>
            <Link to="/shop" activeProps={{ className: "active" }}>
              Shop
            </Link>
            <Link to="/about" activeProps={{ className: "active" }}>
              About
            </Link>
            <Link to="/contact" activeProps={{ className: "active" }}>
              Contact
            </Link>
          </nav>
          <button
            className="mobile-menu icon-button"
            aria-label={open ? "Close navigation" : "Open navigation"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            <Icon name={open ? "close" : "menu"} />
          </button>
          <Link
            className="wordmark brand-link"
            to="/"
            aria-label={`${siteName} home`}
          >
            <BrandLogo />
          </Link>
          <button
            className="bag-link"
            aria-label={`Open bag, ${cart.count} items`}
            onClick={() => cart.setOpen(true)}
          >
            <Icon name="bag" />
            <span>Bag ({cart.count})</span>
          </button>
        </div>
        {open && (
          <nav
            id="mobile-nav"
            className="mobile-nav container"
            aria-label="Mobile"
          >
            {[
              ["/", "Home"],
              ["/shop", "Shop"],
              ["/about", "About"],
              ["/contact", "Contact"],
              ["/cart", "Bag"],
            ].map(([to, label]) => (
              <Link key={to} to={to} onClick={() => setOpen(false)}>
                {label}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
