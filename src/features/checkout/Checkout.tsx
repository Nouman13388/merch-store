import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { useCart } from "../cart/CartProvider";
import { checkoutSchema, emptyCheckout } from "./schema";
import type { CheckoutValues } from "./schema";
import { submitOrder } from "./submitOrder";
import { useOrder } from "./OrderProvider";
import { CheckoutSummary } from "./CheckoutSummary";
import { CheckoutFields } from "./CheckoutFields";
import { PaymentPlaceholder } from "./PaymentPlaceholder";
import { calculateDeliveryFee } from "../../data/site";
import { money } from "../../lib/money";
import { formErrors, focusFirstError } from "../../lib/formErrors";
import {
  createEventId,
  trackCodOrderLead,
  trackInitiateCheckout,
} from "../../lib/pixel";

export function Checkout() {
  const router = useRouter();
  const [confirmationReady, setConfirmationReady] = useState(false);
  const trackedCheckout = useRef(false);

  useEffect(() => {
    let active = true;
    void router
      .preloadRoute({ to: "/order-confirmation" })
      .then(() => {
        if (active) setConfirmationReady(true);
      })
      .catch(() => {
        if (active)
          setErrors({
            submit: "Could not load the confirmation page. Refresh to try again.",
          });
      });
    return () => {
      active = false;
    };
  }, [router]);

  const cart = useCart();
  const order = useOrder();
  const navigate = useNavigate();
  const [values, setValues] = useState<CheckoutValues>({ ...emptyCheckout });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const inFlight = useRef(false);
  const attemptIdRef = useRef(createEventId());

  // Rotate checkout idempotency key only when the cart contents/discount change
  useEffect(() => {
    attemptIdRef.current = createEventId();
  }, [cart.lines, cart.discount?.code]);

  useEffect(() => {
    if (cart.ready && cart.lines.length > 0 && !trackedCheckout.current) {
      trackedCheckout.current = true;
      trackInitiateCheckout(
        cart.lines.map((l) => l.productId),
        cart.count,
        cart.subtotal,
      );
    }
  }, [cart.ready, cart.lines, cart.count, cart.subtotal]);

  const netMerch = Math.max(
    0,
    cart.subtotal - (cart.discount?.discountAmount ?? 0),
  );
  const deliveryFee = calculateDeliveryFee(netMerch);
  const finalPayable = netMerch + deliveryFee;

  const change = (field: keyof CheckoutValues, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (field === "phone") {
      if (value.trim() && !/^[+\d\s\-()]+$/.test(value)) {
        setErrors((e) => ({
          ...e,
          phone: "Use digits only (e.g. 0300 1234567)",
        }));
        return;
      }
    }
    setErrors((e) => ({ ...e, [field]: "" }));
  };

  const blurPhone = () => {
    if (!values.phone.trim()) return;
    const res = checkoutSchema.shape.phone.safeParse(values.phone);
    if (!res.success) {
      setErrors((e) => ({
        ...e,
        phone: res.error.issues[0]?.message || "Enter a valid phone number",
      }));
    }
  };

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !confirmationReady) return;
    const result = checkoutSchema.safeParse(values);
    if (!result.success) {
      const next = formErrors(result.error);
      setErrors(next);
      focusFirstError(next, "checkout");
      return;
    }
    inFlight.current = true;
    setSubmitting(true);
    try {
      const idempotencyKey = attemptIdRef.current;
      const metaEventId = `cod-${idempotencyKey}`;
      const receipt = await submitOrder(
        result.data,
        cart.lines,
        cart.note,
        cart.discount?.code ?? "",
        idempotencyKey,
        metaEventId,
      );
      // Fire COD Lead event (deduplicated with server CAPI Lead via identical metaEventId).
      trackCodOrderLead(
        receipt.metaEventId,
        receipt.lines.map((l) => l.productId),
        receipt.lines.reduce((n, l) => n + l.qty, 0),
        receipt.total,
      );
      attemptIdRef.current = createEventId();
      order.setReceipt(receipt);
      setValues({ ...emptyCheckout });
      setErrors({});
      cart.clear();
      await navigate({ to: "/order-confirmation" });
    } catch (error) {
      setErrors({
        submit:
          error instanceof Error
            ? error.message
            : "Unable to place your order right now. Please try again.",
      });
      inFlight.current = false;
      setSubmitting(false);
    }
  }

  return (
    <div className="container checkout-page">
      <nav aria-label="Checkout progress" className="checkout-progress">
        <Link to="/cart">01 / Bag</Link>
        <span aria-current="step">02 / Delivery details</span>
        <span className="muted">03 / Order received</span>
      </nav>
      <div className="page-title">
        <p className="eyebrow muted">Cash on Delivery checkout</p>
        <h1>Place your order.</h1>
        <p className="muted">
          Pay in cash when your jacket arrives. No card required—our team will
          contact you to confirm before dispatch.
        </p>
      </div>
      {!cart.ready ? (
        <p role="status">Opening your bag…</p>
      ) : !cart.lines.length ? (
        <div className="empty">
          <h2>Your bag is empty.</h2>
          <p>Add a leather jacket to your bag before checking out.</p>
          <Link to="/shop" className="button">
            Shop jackets
          </Link>
        </div>
      ) : (
        <>
          <details className="mobile-checkout-summary">
            <summary>
              <span>
                Order summary ({cart.count}{" "}
                {cart.count === 1 ? "jacket" : "jackets"})
              </span>
              <strong>{money(finalPayable)}</strong>
            </summary>
            <div className="mobile-checkout-summary-body">
              <CheckoutSummary embedded />
            </div>
          </details>
          <div className="checkout-grid">
            <form noValidate onSubmit={submit}>
              <CheckoutFields
                values={values}
                errors={errors}
                onChange={change}
                onPhoneBlur={blurPhone}
              />
              <PaymentPlaceholder />
              {errors.submit && (
                <p role="alert" className="error-text">
                  {errors.submit}
                </p>
              )}
              <Button
                type="submit"
                className={`full-width ${submitting ? "is-loading-btn" : ""}`}
                disabled={submitting || !cart.ready || !confirmationReady}
              >
                {submitting
                  ? "Submitting your order…"
                  : `Place COD order · ${money(finalPayable)} →`}
              </Button>
              <p className="small muted checkout-footer-note">
                Includes {deliveryFee === 0 ? "free nationwide delivery" : `${money(deliveryFee)} delivery`}. Your order starts as Pending Confirmation until verified by our team.
              </p>
            </form>
            <div className="desktop-checkout-summary">
              <CheckoutSummary />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
