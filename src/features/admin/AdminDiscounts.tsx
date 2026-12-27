import { useState } from "react";
import { useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { money } from "../../lib/money";
import { applyBulkSaleFn } from "../../server/catalog";
import {
  createAdminDiscountFn,
  deleteAdminDiscountFn,
  toggleAdminDiscountFn,
} from "../../server/discounts";
import type { AdminDiscount } from "../../server/discounts";

export function AdminDiscounts({ discounts }: { discounts: AdminDiscount[] }) {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [type, setType] = useState<"percent" | "fixed">("percent");
  const [value, setValue] = useState("10");
  const [minOrder, setMinOrder] = useState("0");
  const [maxUses, setMaxUses] = useState("");
  const [expiresAt, setExpiresAt] = useState("");
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  // Quick category/storewide sale state
  const [saleCategory, setSaleCategory] = useState<"All" | "Clean Leather" | "Racing">("All");
  const [salePct, setSalePct] = useState("20");
  const [saleBusy, setSaleBusy] = useState(false);
  const [saleMsg, setSaleMsg] = useState("");

  async function onCreateDiscount(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (creating) return;
    setError("");
    setFeedback("");
    setCreating(true);
    try {
      await createAdminDiscountFn({
        data: {
          code: code.trim().toUpperCase(),
          type,
          value: Number(value),
          minOrder: Number(minOrder) || 0,
          maxUses: maxUses.trim() ? Number(maxUses) : null,
          active: true,
          expiresAt: expiresAt.trim() || null,
        },
      });
      setCode("");
      setValue("10");
      setMinOrder("0");
      setMaxUses("");
      setExpiresAt("");
      setFeedback("Promo code created.");
      await router.invalidate();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not create discount code.",
      );
    } finally {
      setCreating(false);
    }
  }

  async function onToggle(discount: AdminDiscount) {
    await toggleAdminDiscountFn({
      data: { id: discount.id, active: !discount.active },
    });
    await router.invalidate();
  }

  async function onDelete(discount: AdminDiscount) {
    if (!window.confirm(`Delete promo code "${discount.code}"?`)) return;
    await deleteAdminDiscountFn({ data: { id: discount.id } });
    await router.invalidate();
  }

  async function onApplyBulkSale(pct: number) {
    if (saleBusy) return;
    setSaleBusy(true);
    setSaleMsg("");
    try {
      const res = await applyBulkSaleFn({
        data: { category: saleCategory, percentOff: pct },
      });
      setSaleMsg(
        pct === 0
          ? `Cleared sale pricing on ${res.updated} products.`
          : `Applied ${pct}% OFF sale across ${res.updated} products.`,
      );
      await router.invalidate();
    } finally {
      setSaleBusy(false);
    }
  }

  return (
    <div className="adm-content">
      <div className="adm-page-head">
        <div>
          <p className="eyebrow muted">Promotions</p>
          <h1>Discounts &amp; Sales</h1>
        </div>
      </div>

      <div className="admin-detail-grid">
        <section className="admin-card stack">
          <div>
            <p className="eyebrow muted">Checkout promo codes</p>
            <h2>Create discount code</h2>
          </div>
          <form className="form-grid" onSubmit={onCreateDiscount} noValidate>
            <Input
              id="disc-code"
              label="Code (e.g. REDLINE10)"
              required
              placeholder="REDLINE10"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
            />
            <Select
              id="disc-type"
              label="Discount type"
              value={type}
              onChange={(e) => setType(e.target.value as "percent" | "fixed")}
            >
              <option value="percent">Percentage (%)</option>
              <option value="fixed">Fixed amount (Rs.)</option>
            </Select>
            <Input
              id="disc-value"
              label={type === "percent" ? "Percent off (1–90)" : "Amount off (PKR)"}
              type="number"
              min={1}
              max={type === "percent" ? 90 : 500000}
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
            />
            <Input
              id="disc-min"
              label="Minimum order (PKR)"
              type="number"
              min={0}
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
            />
            <Input
              id="disc-max"
              label="Usage limit (optional)"
              type="number"
              min={1}
              placeholder="Unlimited"
              value={maxUses}
              onChange={(e) => setMaxUses(e.target.value)}
            />
            <Input
              id="disc-exp"
              label="Expires on (optional)"
              type="date"
              value={expiresAt}
              onChange={(e) => setExpiresAt(e.target.value)}
            />
            {error && (
              <p role="alert" className="error-text span-two">
                {error}
              </p>
            )}
            {feedback && (
              <p role="status" className="success-text small span-two">
                {feedback}
              </p>
            )}
            <div className="span-two">
              <Button type="submit" disabled={creating}>
                {creating ? "Creating…" : "Create promo code"}
              </Button>
            </div>
          </form>
        </section>

        <section className="admin-card stack">
          <div>
            <p className="eyebrow muted">Storewide / category markdown</p>
            <h2>Quick catalog sale</h2>
          </div>
          <p className="small muted">
            Applies a percentage markdown against each product’s regular
            compare-at price, updating live storefront cards and badges
            immediately.
          </p>
          <Select
            id="bulk-cat"
            label="Target collection"
            value={saleCategory}
            onChange={(e) =>
              setSaleCategory(
                e.target.value as "All" | "Clean Leather" | "Racing",
              )
            }
          >
            <option value="All">All jackets</option>
            <option value="Clean Leather">Clean Leather</option>
            <option value="Racing">Racing</option>
          </Select>
          <Input
            id="bulk-pct"
            label="Sale percentage (% off)"
            type="number"
            min={5}
            max={80}
            value={salePct}
            onChange={(e) => setSalePct(e.target.value)}
          />
          <div className="admin-actions">
            <Button
              disabled={saleBusy}
              onClick={() => onApplyBulkSale(Number(salePct) || 0)}
            >
              {saleBusy ? "Applying…" : `Apply ${salePct}% OFF`}
            </Button>
            <Button
              secondary
              disabled={saleBusy}
              onClick={() => onApplyBulkSale(0)}
            >
              Clear sale
            </Button>
          </div>
          {saleMsg && (
            <p role="status" className="success-text small">
              {saleMsg}
            </p>
          )}
        </section>
      </div>

      <section className="admin-card stack" style={{ marginTop: 24 }}>
        <h2>Active &amp; saved promo codes ({discounts.length})</h2>
        {discounts.length === 0 ? (
          <p className="muted small">
            No promo codes yet. Create one above for Meta Ads campaigns or repeat
            customers.
          </p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Offer</th>
                  <th>Min order</th>
                  <th>Used</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {discounts.map((d) => (
                  <tr key={d.id}>
                    <td>
                      <strong>{d.code}</strong>
                      {d.expiresAt && (
                        <div className="small muted">Ends {d.expiresAt}</div>
                      )}
                    </td>
                    <td>
                      {d.type === "percent"
                        ? `${d.value}% off`
                        : `${money(d.value)} off`}
                    </td>
                    <td>{d.minOrder > 0 ? money(d.minOrder) : "None"}</td>
                    <td>
                      {d.usesCount} / {d.maxUses ?? "∞"}
                    </td>
                    <td>
                      <span
                        className={`status-pill ${
                          d.active ? "status-confirmed" : "status-cancelled"
                        }`}
                      >
                        {d.active ? "Active" : "Paused"}
                      </span>
                    </td>
                    <td>
                      <div className="adm-row-actions">
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => onToggle(d)}
                        >
                          {d.active ? "Pause" : "Activate"}
                        </button>
                        <button
                          type="button"
                          className="text-link"
                          onClick={() => onDelete(d)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
