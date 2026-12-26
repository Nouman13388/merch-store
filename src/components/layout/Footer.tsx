import { Link } from "@tanstack/react-router";
import {
  instagramHandle,
  instagramUrl,
  paymentCopy,
  returnsCopy,
  shippingCopy,
  siteName,
  whatsappDisplay,
  whatsappUrl,
} from "../../data/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <p className="eyebrow">Red.Line Clothing</p>
            <h2>
              Clean leather.
              <br />
              <em>Built for the road.</em>
            </h2>
            <p className="muted">
              Structured leather jackets and racing editions,
              <br className="desktop-only" /> delivered across Pakistan with
              Cash on Delivery.
            </p>
            <Link className="text-link" to="/shop">
              Shop all jackets <span>↗</span>
            </Link>
          </div>
          <div>
            <p className="eyebrow">Shop</p>
            <Link to="/shop">All jackets</Link>
            <Link to="/shop" search={{ category: "Clean Leather" }}>
              Clean Leather
            </Link>
            <Link to="/shop" search={{ category: "Racing" }}>
              Racing Collection
            </Link>
            <Link to="/cart">Your bag</Link>
          </div>
          <div>
            <p className="eyebrow">Support</p>
            <Link to="/about">About Red.Line</Link>
            <Link to="/contact">Contact &amp; FAQ</Link>
            <a
              href={whatsappUrl("Salam! I have a question about a Red.Line jacket.")}
              target="_blank"
              rel="noopener noreferrer"
            >
              WhatsApp: {whatsappDisplay}
            </a>
            <a href={instagramUrl} target="_blank" rel="noopener noreferrer">
              Instagram: @{instagramHandle}
            </a>
          </div>
          <div>
            <p className="eyebrow">Ordering &amp; delivery</p>
            <p className="muted">
              {shippingCopy}.
              <br />
              {paymentCopy}.
              <br />
              {returnsCopy}.
            </p>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} {siteName}
          </span>
          <span>
            Pakistan <span aria-hidden="true">/</span> PKR (Rs.)
          </span>
          <span>Cash on Delivery</span>
        </div>
      </div>
    </footer>
  );
}
