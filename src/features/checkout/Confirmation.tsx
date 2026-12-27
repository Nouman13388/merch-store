import { Link } from "@tanstack/react-router";
import { useOrder } from "./OrderProvider";
import { findProduct } from "../../data/products";
import { whatsappDisplay, whatsappUrl } from "../../data/site";
import { Image } from "../../components/ui/Image";
import { money } from "../../lib/money";
import { lineKey } from "../cart/model";

export function Confirmation() {
  const { receipt } = useOrder();

  const waHref = receipt
    ? whatsappUrl(
        `Salam Red.Line! I just submitted COD order ${receipt.reference} (${money(receipt.total)}). Please confirm delivery.`,
      )
    : whatsappUrl();

  return (
    <div className="container confirmation-page">
      <div className="confirmation-heading">
        <p className="eyebrow muted">
          01 / Bag <span>—</span> 02 / Delivery details <span>—</span> 03 /
          Order received
        </p>
        <div className="confirmation-check" aria-hidden="true">
          ✓
        </div>
        <p className="eyebrow muted">
          {receipt ? "Pending confirmation" : "Order confirmation"}
        </p>
        <h1>
          {receipt ? "Order received." : "No recent order in this session."}
        </h1>
        <p className="muted">
          {receipt
            ? "Thank you for ordering with Red.Line Clothing. Our team will review your details and contact you by phone or WhatsApp to confirm your order before dispatch."
            : "Place a Cash on Delivery order from the shop to view your order summary here."}
        </p>
      </div>
      <div className="demo-notice">
        <span className="notice-symbol" aria-hidden="true">
          i
        </span>
        <div>
          <strong>Next step: Phone / WhatsApp verification.</strong>
          <p className="muted">
            Submitting an order does not dispatch it immediately. Once we
            confirm your size and delivery address with you, delivery takes 4 to
            5 days across Pakistan.
          </p>
        </div>
      </div>
      {receipt && (
        <>
          <div className="receipt-meta">
            <div>
              <span className="eyebrow muted">Order ID</span>
              <p>{receipt.reference}</p>
            </div>
            <div>
              <span className="eyebrow muted">Payment</span>
              <p>Cash on Delivery</p>
            </div>
            <div>
              <span className="eyebrow muted">Status</span>
              <p className="status-pending-text">Pending confirmation</p>
            </div>
          </div>
          <section className="receipt-summary">
            <div className="row">
              <h2>Your items</h2>
              <span className="eyebrow muted">
                {receipt.lines.reduce((n, l) => n + l.qty, 0)}{" "}
                {receipt.lines.reduce((n, l) => n + l.qty, 0) === 1
                  ? "jacket"
                  : "jackets"}
              </span>
            </div>
            {receipt.lines.map((line) => {
              const snap = receipt.items?.find(
                (i) =>
                  i.productId === line.productId &&
                  i.size === line.size &&
                  i.color === line.color,
              );
              const p = findProduct(line.productId);
              return (
                <div className="receipt-item" key={lineKey(line)}>
                  {p?.images[0] && <Image image={p.images[0]} />}
                  <div>
                    <p className="eyebrow muted">{p?.category || "Leather Jacket"}</p>
                    <h3>{snap?.productName || p?.name || line.productId}</h3>
                    <p className="small muted">
                      {line.color} / Size {line.size} / Qty {line.qty}
                    </p>
                  </div>
                  <span>{money(snap?.lineTotal ?? (p?.price ?? 0) * line.qty)}</span>
                </div>
              );
            })}
            {receipt.discountAmount > 0 && (
              <div className="row small success-text" style={{ paddingTop: 12 }}>
                <span>Discount ({receipt.discountCode})</span>
                <span>-{money(receipt.discountAmount)}</span>
              </div>
            )}
            <div className="row small muted" style={{ paddingTop: 10 }}>
              <span>Nationwide delivery</span>
              <span className={receipt.deliveryFee === 0 ? "success-text" : undefined}>
                {receipt.deliveryFee === 0 ? "Free" : money(receipt.deliveryFee)}
              </span>
            </div>
            <div className="summary-total row">
              <span className="serif">Final COD total</span>
              <span className="serif">{money(receipt.total)}</span>
            </div>
            <p className="small muted">
              Keep your order ID <strong>{receipt.reference}</strong> for
              reference. Pay {money(receipt.total)} in cash on delivery.
            </p>
          </section>
        </>
      )}
      <div className="confirmation-actions">
        <Link className="button" to="/shop">
          Continue shopping →
        </Link>
        {receipt && (
          <a
            className="button secondary"
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            Message WhatsApp ({whatsappDisplay})
          </a>
        )}
      </div>
    </div>
  );
}
