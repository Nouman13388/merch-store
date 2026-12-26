import { Link } from "@tanstack/react-router";
import { useCart } from "./CartProvider";
import { CartItems } from "./CartItems";
import { money } from "../../lib/money";
import { products } from "../../data/products";
import { paymentCopy, returnsCopy, shippingCopy } from "../../data/site";
import { ProductCard } from "../../components/ui/ProductCard";
import { Icon } from "../../components/ui/Icon";

export function CartPage() {
  const cart = useCart();
  return (
    <div className="container cart-page">
      <Link className="text-link" to="/shop">
        ← Continue shopping
      </Link>
      <div className="page-title">
        <p className="eyebrow muted">Your selection</p>
        <h1>
          Shopping bag
          {cart.ready && <span className="muted serif"> ({cart.count})</span>}
        </h1>
      </div>
      {!cart.ready ? (
        <p role="status">Opening your bag…</p>
      ) : cart.lines.length ? (
        <div className="cart-grid">
          <div>
            <CartItems />
            <div className="note-card">
              <label htmlFor="order-note" className="serif">
                Order note (optional)
              </label>
              <p className="muted small">
                Add sizing preferences, delivery instructions, or preferred call
                time.
              </p>
              <textarea
                id="order-note"
                rows={3}
                maxLength={500}
                value={cart.note}
                onChange={(e) => cart.setNote(e.target.value)}
                placeholder="e.g. Wearing over a hoodie, call after 5 PM"
              />
            </div>
            <div className="cart-demo-note">
              <span className="eyebrow">{paymentCopy}</span>
              <p className="muted">
                {shippingCopy}. Our team confirms every order by phone before
                dispatch. {returnsCopy}.
              </p>
            </div>
          </div>
          <aside className="order-summary">
            <p className="eyebrow muted">Order summary</p>
            <h2>Estimated total</h2>
            <div className="row">
              <span>Merchandise subtotal</span>
              <span>{money(cart.subtotal)}</span>
            </div>
            <div className="row muted small">
              <span>Delivery</span>
              <span>Confirmed before dispatch</span>
            </div>
            <div className="summary-total row">
              <span className="serif">Total (PKR)</span>
              <span className="serif">{money(cart.subtotal)}</span>
            </div>
            <Link className="button full-width" to="/checkout">
              Continue to COD checkout <Icon name="arrow" />
            </Link>
            <p className="summary-disclaimer small muted">
              No card required. Pay in cash when your parcel arrives.
            </p>
          </aside>
        </div>
      ) : (
        <div className="empty">
          <h2>Your bag is empty.</h2>
          <p>Explore our leather jackets to start an order.</p>
          <Link className="button" to="/shop">
            Shop jackets
          </Link>
        </div>
      )}
      <section className="section">
        <div className="section-heading">
          <div>
            <p className="eyebrow muted">More from Red.Line</p>
            <h2>You may also like.</h2>
          </div>
        </div>
        <div className="product-grid">
          {products.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
