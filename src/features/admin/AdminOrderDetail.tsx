import { useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Select } from "../../components/ui/Select";
import { money } from "../../lib/money";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from "../checkout/orderModel";
import type { OrderStatus } from "../checkout/orderModel";
import {
  retryAdminOrderCapiFn,
  updateAdminOrderStatusFn,
} from "../../server/orders";
import type { AdminOrderDetail as OrderDetailData } from "../../server/orders";

function customerWhatsappLink(phone: string, orderId: string, name: string) {
  const digits = phone.replace(/\D/g, "");
  const normalized =
    digits.startsWith("0") && digits.length === 11
      ? `92${digits.slice(1)}`
      : digits;
  const text = `Salam ${name}! This is Red.Line Clothing regarding your COD order ${orderId}. Please confirm your address and size so we can dispatch your parcel.`;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(text)}`;
}

export function AdminOrderDetail({ data }: { data: OrderDetailData }) {
  const router = useRouter();
  const [status, setStatus] = useState<OrderStatus>(data.order.status);
  const [saving, setSaving] = useState(false);
  const [retryingCapi, setRetryingCapi] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");

  const payable =
    Number(data.order.total) > 0
      ? Number(data.order.total)
      : Number(data.order.subtotal);

  async function saveStatus(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFeedback("");
    setError("");
    try {
      const result = await updateAdminOrderStatusFn({
        data: { id: data.order.id, status },
      });
      const stockNote = result.stockDeducted
        ? " Inventory deducted."
        : " Inventory in stock (not deducted / restored).";
      setFeedback(
        `Status updated to ${ORDER_STATUS_LABELS[status]}.${stockNote}`,
      );
      await router.invalidate();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update order status.",
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleRetryCapi() {
    if (retryingCapi) return;
    setRetryingCapi(true);
    setFeedback("");
    setError("");
    try {
      const res = await retryAdminOrderCapiFn({ data: { id: data.order.id } });
      if (res.error) {
        setError(`Meta CAPI: ${res.error}`);
      } else {
        setFeedback("Meta CAPI events synced.");
      }
      await router.invalidate();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not retry Meta CAPI.",
      );
    } finally {
      setRetryingCapi(false);
    }
  }

  return (
    <div className="adm-content">
      <Link className="text-link" to="/admin">
        ← Back to orders
      </Link>
      <div className="adm-page-head">
        <div>
          <p className="eyebrow muted">
            Placed {new Date(data.order.created_at).toLocaleString("en-GB")}
          </p>
          <h1>Order {data.order.id}</h1>
        </div>
        <div className="admin-actions">
          <span className={`status-pill status-${data.order.status}`}>
            {ORDER_STATUS_LABELS[data.order.status]}
          </span>
          <span className="status-pill">
            {data.order.stock_deducted ? "Stock deducted" : "Stock not deducted"}
          </span>
        </div>
      </div>

      <div className="admin-detail-grid">
        <section className="admin-card stack">
          <div>
            <p className="eyebrow muted">Customer &amp; delivery</p>
            <h2>{data.order.customer_name}</h2>
          </div>
          <dl className="admin-dl">
            <div>
              <dt>Phone</dt>
              <dd>
                <a className="inline-link" href={`tel:${data.order.phone}`}>
                  {data.order.phone}
                </a>
              </dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{data.order.email || "Not provided"}</dd>
            </div>
            <div>
              <dt>City</dt>
              <dd>{data.order.city}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>{data.order.address}</dd>
            </div>
            {data.order.note && (
              <div>
                <dt>Customer note</dt>
                <dd>{data.order.note}</dd>
              </div>
            )}
          </dl>
          <div className="admin-actions">
            <a
              className="button secondary"
              href={customerWhatsappLink(
                data.order.phone,
                data.order.id,
                data.order.customer_name,
              )}
              target="_blank"
              rel="noopener noreferrer"
            >
              Confirm via WhatsApp →
            </a>
          </div>
        </section>

        <section className="admin-card stack">
          <div>
            <p className="eyebrow muted">Order workflow</p>
            <h2>Update status</h2>
          </div>
          <form className="stack" onSubmit={saveStatus}>
            <Select
              id="admin-order-status"
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as OrderStatus)}
            >
              {ORDER_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {ORDER_STATUS_LABELS[s]}
                </option>
              ))}
            </Select>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Save status"}
            </Button>
            {feedback && (
              <p role="status" className="success-text small">
                {feedback}
              </p>
            )}
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
          </form>
          <p className="small muted">
            Moving to <strong>Confirmed</strong> automatically deducts product
            stock in D1 and fires Meta CAPI <code>OrderConfirmed</code> (and{" "}
            <code>Purchase</code> unless <code>META_PURCHASE_STAGE=completed</code>).
            Cancelling a confirmed order automatically restores stock.
          </p>
          <div className="adm-capi-box">
            <p className="eyebrow muted">Meta CAPI &amp; attribution</p>
            <div className="adm-row-actions">
              <span
                className={`status-pill ${data.order.meta_lead_sent ? "status-confirmed" : "status-cancelled"}`}
              >
                Lead: {data.order.meta_lead_sent ? "Sent" : "Pending"}
              </span>
              <span
                className={`status-pill ${data.order.meta_confirmed_sent ? "status-confirmed" : "status-cancelled"}`}
              >
                Confirmed: {data.order.meta_confirmed_sent ? "Sent" : "Pending"}
              </span>
              <span
                className={`status-pill ${data.order.meta_purchase_sent ? "status-confirmed" : "status-cancelled"}`}
              >
                Purchase: {data.order.meta_purchase_sent ? "Sent" : "Pending"}
              </span>
            </div>
            {(data.order.utm_campaign || data.order.utm_source || data.order.fbclid) && (
              <p className="small muted">
                Source: {data.order.utm_source || "direct"} · Campaign:{" "}
                {data.order.utm_campaign || "—"}
                {data.order.utm_content ? ` · Ad: ${data.order.utm_content}` : ""}
              </p>
            )}
            {data.order.meta_capi_error && (
              <p className="small error-text">{data.order.meta_capi_error}</p>
            )}
            <Button
              secondary
              className="adm-btn-sm"
              disabled={retryingCapi}
              onClick={handleRetryCapi}
            >
              {retryingCapi ? "Syncing…" : "Retry Meta CAPI"}
            </Button>
          </div>
        </section>
      </div>

      <section className="admin-card admin-items-card">
        <div className="row">
          <h2>Items</h2>
          <strong>{money(payable)}</strong>
        </div>
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Colour</th>
                <th>Size</th>
                <th>Qty</th>
                <th>Unit price</th>
                <th>Line total</th>
              </tr>
            </thead>
            <tbody>
              {data.items.map((item, idx) => (
                <tr key={`${item.productId}-${item.size}-${idx}`}>
                  <td>{item.productName}</td>
                  <td>{item.color}</td>
                  <td>{item.size}</td>
                  <td>{item.qty}</td>
                  <td>{money(item.unitPrice)}</td>
                  <td>{money(item.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="adm-order-totals">
          <div className="row small muted">
            <span>Subtotal</span>
            <span>{money(Number(data.order.subtotal))}</span>
          </div>
          {Number(data.order.discount_amount) > 0 && (
            <div className="row small success-text">
              <span>Discount ({data.order.discount_code || "PROMO"})</span>
              <span>-{money(Number(data.order.discount_amount))}</span>
            </div>
          )}
          <div className="row small muted">
            <span>Delivery</span>
            <span>
              {Math.max(
                0,
                payable -
                  Math.max(
                    0,
                    Number(data.order.subtotal) -
                      (Number(data.order.discount_amount) || 0),
                  ),
              ) === 0
                ? "Free"
                : money(
                    Math.max(
                      0,
                      payable -
                        Math.max(
                          0,
                          Number(data.order.subtotal) -
                            (Number(data.order.discount_amount) || 0),
                        ),
                    ),
                  )}
            </span>
          </div>
          <div className="row">
            <strong>Final COD total</strong>
            <strong>{money(payable)}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
