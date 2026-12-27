import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Image } from "../../components/ui/Image";
import { money } from "../../lib/money";
import { validateDiscountCodeFn } from "../../server/discounts";
import { lineKey } from "../cart/model";
import { useCart } from "../cart/CartProvider";

export function CheckoutSummary() {
  const cart = useCart();
  const [promoInput, setPromoInput] = useState(cart.discount?.code ?? "");
  const [promoBusy, setPromoBusy] = useState(false);
  const [promoError, setPromoError] = useState("");

  // Re-validate applied discount whenever subtotal changes
  useEffect(() => {
    if (!cart.discount) return;
    let active = true;
    void validateDiscountCodeFn({
      data: { code: cart.discount.code, subtotal: cart.subtotal },
    })
      .then((res) => {
        if (!active) return;
        if (res.valid) {
          cart.setDiscount({
            code: res.code,
            label: res.label,
            discountAmount: res.discountAmount,
          });
        } else {
          cart.setDiscount(null);
          setPromoError(res.message);
        }
      })
      .catch(() => {
        /* ignore transient check */
      });
    return () => {
      active = false;
    };
  }, [cart.subtotal]);

  async function applyPromo() {
    const code = promoInput.trim().toUpperCase();
    if (!code || promoBusy) return;
    setPromoBusy(true);
    setPromoError("");
    try {
      const res = await validateDiscountCodeFn({
        data: { code, subtotal: cart.subtotal },
      });
      if (!res.valid) {
        cart.setDiscount(null);
        setPromoError(res.message);
      } else {
        cart.setDiscount({
          code: res.code,
          label: res.label,
          discountAmount: res.discountAmount,
        });
        setPromoInput(res.code);
      }
    } catch {
      setPromoError("Could not verify promo code right now.");
    } finally {
      setPromoBusy(false);
    }
  }

  const payable = Math.max(
    0,
    cart.subtotal - (cart.discount?.discountAmount ?? 0),
  );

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
          const p = cart.lookupProduct(line.productId);
          if (!p) return null;
          return (
            <div key={lineKey(line)}>
              {p.images[0] && <Image image={p.images[0]} />}
              <div>
                <h3>{p.name}</h3>
                <p className="small muted">
                  {line.color} / Size {line.size} / Qty {line.qty}
                </p>
                <span>{money(p.price * line.qty)}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="promo-box">
        <label htmlFor="checkout-promo" className="eyebrow muted">
          Discount code
        </label>
        <div className="promo-row">
          <input
            id="checkout-promo"
            type="text"
            placeholder="Enter code"
            maxLength={32}
            value={promoInput}
            onChange={(e) => {
              setPromoInput(e.target.value.toUpperCase());
              setPromoError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void applyPromo();
              }
            }}
          />
          <Button secondary onClick={applyPromo} disabled={promoBusy || !promoInput.trim()}>
            {promoBusy ? "…" : "Apply"}
          </Button>
        </div>
        {promoError && (
          <p role="alert" className="error-text">
            {promoError}
          </p>
        )}
        {cart.discount && (
          <div className="promo-applied">
            <span>
              <strong>{cart.discount.code}</strong> ({cart.discount.label})
            </span>
            <button
              type="button"
              className="remove-button"
              onClick={() => {
                cart.setDiscount(null);
                setPromoInput("");
                setPromoError("");
              }}
            >
              Remove
            </button>
          </div>
        )}
      </div>

      <div className="row">
        <span>Subtotal</span>
        <span>{money(cart.subtotal)}</span>
      </div>
      {cart.discount && cart.discount.discountAmount > 0 && (
        <div className="row small success-text">
          <span>Discount ({cart.discount.code})</span>
          <span>-{money(cart.discount.discountAmount)}</span>
        </div>
      )}
      <div className="row small muted">
        <span>Delivery charge</span>
        <span>Confirmed by phone</span>
      </div>
      <div className="row summary-total">
        <span className="serif">Estimated total</span>
        <span className="serif">{money(payable)}</span>
      </div>
      <p className="small muted">
        Cash on Delivery. Orders are verified before dispatch.
      </p>
      <Link className="text-link" to="/cart">
        ← Back to bag
      </Link>
    </aside>
  );
}
