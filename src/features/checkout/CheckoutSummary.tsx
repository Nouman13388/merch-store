import { Link } from "@tanstack/react-router";
import { findProduct } from "../../data/products";
import { Image } from "../../components/ui/Image";
import { money } from "../../lib/money";
import { lineKey } from "../cart/model";
import { useCart } from "../cart/CartProvider";

export function CheckoutSummary() {
  const cart = useCart();
  const hasPreorder = cart.lines.some((l) => !findProduct(l.productId)?.inStock);
  return (
    <aside className="order-summary checkout-summary">
      <div className="row">
        <h2>Order summary</h2>
        <span className="eyebrow muted">
          {cart.count} {cart.count === 1 ? "jacket" : "jackets"}
        </span>
      </div>
      <div className="checkout-items">
        {cart.lines.map((line) => {
          const p = findProduct(line.productId)!;
          return (
            <div key={lineKey(line)}>
              <Image image={p.images[0]} />
              <div>
                <h3>{p.name}</h3>
                <p className="small muted">
                  {line.color} / Size {line.size} / Qty {line.qty}
                  {!p.inStock && (
                    <span className="preorder-tag">Pre-order</span>
                  )}
                </p>
                <span>{money(p.price * line.qty)}</span>
              </div>
            </div>
          );
        })}
      </div>
      <div className="row">
        <span>Subtotal</span>
        <span>{money(cart.subtotal)}</span>
      </div>
      <div className="row small muted">
        <span>Delivery charge</span>
        <span>Confirmed by phone</span>
      </div>
      <div className="row summary-total">
        <span className="serif">Estimated total</span>
        <span className="serif">{money(cart.subtotal)}</span>
      </div>
      <p className="small muted">
        {hasPreorder
          ? "Cash on Delivery. Includes pre-order item(s); dispatch date is confirmed by phone."
          : "Cash on Delivery. Orders are verified before dispatch."}
      </p>
      <Link className="text-link" to="/cart">
        ← Back to bag
      </Link>
    </aside>
  );
}
