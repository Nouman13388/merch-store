import { Link } from "@tanstack/react-router";
import { Drawer } from "../../components/ui/Drawer";
import { Icon } from "../../components/ui/Icon";
import {
  calculateDeliveryFee,
  FREE_DELIVERY_THRESHOLD_PKR,
} from "../../data/site";
import { money } from "../../lib/money";
import { CartItems } from "./CartItems";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const { open, setOpen, lines, subtotal, count } = useCart();
  const close = () => setOpen(false);
  const deliveryFee = calculateDeliveryFee(subtotal);
  const freeGap = Math.max(0, FREE_DELIVERY_THRESHOLD_PKR - subtotal);

  return (
    <Drawer
      open={open}
      onClose={close}
      eyebrow="Cash on Delivery"
      title={`Your bag (${count})`}
      fallbackFocusSelector=".bag-link"
      className="cart-drawer"
    >
      <p className="muted small drawer-note">
        {lines.length > 0 && freeGap === 0
          ? "Free nationwide delivery unlocked! Pay in cash on arrival."
          : lines.length > 0
            ? `Flat Rs. 250 delivery · Add ${money(freeGap)} more for free shipping.`
            : "Delivery across Pakistan in 4–5 days · Rs. 250 (Free over Rs. 10,000)."}
      </p>
      {lines.length ? (
        <>
          <CartItems onNavigate={close} />
          <div className="drawer-summary">
            <div className="row small muted">
              <span>Delivery</span>
              <span>{deliveryFee === 0 ? "Free" : money(deliveryFee)}</span>
            </div>
            <div className="row">
              <span>Total (COD)</span>
              <span className="serif">{money(subtotal + deliveryFee)}</span>
            </div>
            <Link className="button full-width" to="/checkout" onClick={close}>
              Proceed to COD checkout <Icon name="arrow" />
            </Link>
            <Link className="text-link" to="/cart" onClick={close}>
              Review full bag
            </Link>
          </div>
        </>
      ) : (
        <div className="empty">
          <Icon name="bag" />
          <h3>Your bag is empty.</h3>
          <p>Choose your leather jacket and size to get started.</p>
          <Link to="/shop" className="button" onClick={close}>
            Shop jackets
          </Link>
        </div>
      )}
    </Drawer>
  );
}
