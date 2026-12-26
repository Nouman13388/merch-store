import { paymentCopy, returnsCopy, shippingCopy } from "../../data/site";

export function PaymentPlaceholder() {
  return (
    <section className="checkout-section">
      <p className="eyebrow muted">03 / Payment method</p>
      <h2>{paymentCopy}</h2>
      <div className="demo-notice">
        <span className="notice-symbol" aria-hidden="true">
          ✓
        </span>
        <div>
          <strong>Pay in cash when your parcel arrives.</strong>
          <p className="muted">
            No card number, PIN, or advance transfer is requested here. After
            you submit your order, our team will contact you to confirm your
            size, address, and delivery fee before shipping.
          </p>
        </div>
      </div>
      <div className="mock-payment" aria-label="Cash on Delivery payment summary">
        <span className="eyebrow muted">Selected payment</span>
        <span className="serif">Cash on Delivery (PKR)</span>
        <span className="small muted">
          {shippingCopy} · {returnsCopy}
        </span>
      </div>
    </section>
  );
}
