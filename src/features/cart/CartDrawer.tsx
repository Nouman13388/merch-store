import { Link } from "@tanstack/react-router";
import { findProduct } from "../../data/products";
import { Drawer } from "../../components/ui/Drawer";
import { Icon } from "../../components/ui/Icon";
import { money } from "../../lib/money";
import { CartItems } from "./CartItems";
import { useCart } from "./CartProvider";

export function CartDrawer() {
  const { open, setOpen, lines, subtotal, count } = useCart();
  const close = () => setOpen(false);
  const hasPreorder = lines.some((l) => !findProduct(l.productId)?.inStock);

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
        {hasPreorder
          ? "Includes pre-order item(s) — dispatch timing will be confirmed by phone."
          : "Delivery across Pakistan in 4 to 5 days. Pay in cash on arrival."}
      </p>
      {lines.length ? (
        <>
          <CartItems onNavigate={close} />
          <div className="drawer-summary">
            <div className="row">
              <span>Subtotal</span>
              <span className="serif">{money(subtotal)}</span>
            </div>
            <p className="muted small">
              Delivery charge confirmed before dispatch
            </p>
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
