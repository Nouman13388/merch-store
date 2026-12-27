import { Link } from "@tanstack/react-router";
import { useCart } from "./CartProvider";
import { CartItems } from "./CartItems";
import { money } from "../../lib/money";
import {
  calculateDeliveryFee,
  FREE_DELIVERY_THRESHOLD_PKR,
  paymentCopy,
  returnsCopy,
  shippingCopy,
} from "../../data/site";
import { ProductCard } from "../../components/ui/ProductCard";
import { Icon } from "../../components/ui/Icon";

export function CartPage() {
  const cart = useCart();
  const deliveryFee = calculateDeliveryFee(cart.subtotal);
  const freeGap = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - cart.subtotal);
  const total = cart.subtotal + deliveryFee;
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
            <h2>Payable total</h2>
            <div className="row">
              <span>Merchandise subtotal</span>
              <span>{money(cart.subtotal)}</span>
            </div>
            <div className="row small">
              <span>Nationwide delivery</span>
              <span className={deliveryFee === 0 ? "success-text" : undefined}>
                {deliveryFee === 0 ? "Free" : money(deliveryFee)}
              </span>
            </div>
            <p className="small muted" style={{ marginTop: 4 }}>
              {freeGap === 0
                ? "You qualify for free delivery across Pakistan."
                : `Add ${money(freeGap)} more for free nationwide delivery.`}
            </p>
            <div className="summary-total row">
              <span className="serif">Final total (COD)</span>
              <span className="serif">{money(total)}</span>
            </div>
            <Link className="button full-width" to="/checkout">
              Continue to COD checkout <Icon name="arrow" />
            </Link>
            <p className="summary-disclaimer small muted">
              No card required. Pay {money(total)} in cash when your parcel
              arrives.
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
          {cart.catalog.slice(0, 4).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
