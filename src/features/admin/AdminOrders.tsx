import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { money } from "../../lib/money";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from "../checkout/orderModel";
import type { OrderStatus } from "../checkout/orderModel";
import { exportAdminOrdersCsvFn } from "../../server/orders";
import type { AdminOrderRow, CampaignPerformanceRow } from "../../server/orders";

export function AdminOrders({
  status,
  query,
  counts,
  totalOrders,
  confirmedRevenue,
  orders,
  campaigns = [],
  onFilterChange,
}: {
  status: "all" | OrderStatus;
  query: string;
  counts: Record<OrderStatus, number>;
  totalOrders: number;
  confirmedRevenue: number;
  orders: AdminOrderRow[];
  campaigns?: CampaignPerformanceRow[];
  onFilterChange: (next: { status?: "all" | OrderStatus; q?: string }) => void;
}) {
  const [searchInput, setSearchInput] = useState(query);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    setError("");
    try {
      const { csv, filename } = await exportAdminOrdersCsvFn({
        data: { status, q: query },
      });
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      setError("Could not export CSV. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className="adm-content">
      <div className="adm-page-head">
        <div>
          <p className="eyebrow muted">Orders</p>
          <h1>Cash on Delivery Orders</h1>
        </div>
        <div className="admin-actions">
          <Button secondary onClick={handleExport} disabled={exporting}>
            {exporting ? "Exporting…" : "Export CSV"}
          </Button>
        </div>
      </div>

      <div className="admin-stats" aria-label="Order summary">
        <div className="admin-stat-card">
          <span className="eyebrow muted">Total orders</span>
          <strong>{totalOrders}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="eyebrow muted">Pending review</span>
          <strong>{counts.pending}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="eyebrow muted">Confirmed / Active</span>
          <strong>{counts.confirmed + counts.processing}</strong>
        </div>
        <div className="admin-stat-card">
          <span className="eyebrow muted">Confirmed volume</span>
          <strong>{money(confirmedRevenue)}</strong>
        </div>
      </div>

      <div className="adm-toolbar">
        <form
          className="adm-search-form"
          onSubmit={(e) => {
            e.preventDefault();
            onFilterChange({ q: searchInput.trim() });
          }}
        >
          <input
            type="search"
            aria-label="Search orders"
            placeholder="Search order ID, name, phone, or city…"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          <Button secondary type="submit">
            Search
          </Button>
          {query && (
            <button
              type="button"
              className="text-link"
              onClick={() => {
                setSearchInput("");
                onFilterChange({ q: "" });
              }}
            >
              Clear
            </button>
          )}
        </form>
      </div>

      <div className="category-chips admin-filters" role="group" aria-label="Filter by status">
        <Chip selected={status === "all"} onClick={() => onFilterChange({ status: "all" })}>
          All ({totalOrders})
        </Chip>
        {ORDER_STATUSES.map((s) => (
          <Chip key={s} selected={status === s} onClick={() => onFilterChange({ status: s })}>
            {ORDER_STATUS_LABELS[s]} ({counts[s]})
          </Chip>
        ))}
      </div>

      {error && (
        <p role="alert" className="error-text">
          {error}
        </p>
      )}

      {orders.length === 0 ? (
        <div className="admin-card empty">
          <h2>No orders match this view.</h2>
          <p className="muted">
            Incoming Cash on Delivery orders will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Customer</th>
                <th>City</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => {
                const payable =
                  Number(order.total) > 0
                    ? Number(order.total)
                    : Number(order.subtotal);
                return (
                  <tr key={order.id}>
                    <td>
                      <Link
                        className="inline-link"
                        to="/admin/$id"
                        params={{ id: order.id }}
                      >
                        <strong>{order.id}</strong>
                      </Link>
                      {order.discount_code && (
                        <div className="small muted">{order.discount_code}</div>
                      )}
                    </td>
                    <td className="small muted">
                      {new Date(order.created_at).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>
                    <td>
                      <div>{order.customer_name}</div>
                      <div className="small muted">{order.phone}</div>
                    </td>
                    <td>{order.city}</td>
                    <td>{order.item_count ?? "—"}</td>
                    <td>{money(payable)}</td>
                    <td>
                      <span className={`status-pill status-${order.status}`}>
                        {ORDER_STATUS_LABELS[order.status]}
                      </span>
                    </td>
                    <td>
                      <Link
                        className="text-link"
                        to="/admin/$id"
                        params={{ id: order.id }}
                      >
                        Manage →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {campaigns.length > 0 && (
        <section className="admin-card stack">
          <div className="row">
            <div>
              <p className="eyebrow muted">Meta Ads &amp; UTM attribution</p>
              <h2>Campaign performance</h2>
            </div>
            <a
              className="text-link small"
              href="/feed/meta.xml"
              target="_blank"
              rel="noopener noreferrer"
            >
              Meta Catalog XML feed ↗
            </a>
          </div>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Campaign</th>
                  <th>Source</th>
                  <th>Submitted</th>
                  <th>Confirmed</th>
                  <th>Delivered</th>
                  <th>Cancel %</th>
                  <th>Confirmed Rev.</th>
                  <th>Delivered Rev.</th>
                </tr>
              </thead>
              <tbody>
                {campaigns.map((c) => {
                  const cancelPct =
                    c.submitted > 0
                      ? Math.round((c.cancelled / c.submitted) * 100)
                      : 0;
                  return (
                    <tr key={`${c.campaign}-${c.source}`}>
                      <td>
                        <strong>{c.campaign}</strong>
                      </td>
                      <td className="small muted">{c.source}</td>
                      <td>{c.submitted}</td>
                      <td>{c.confirmed}</td>
                      <td>{c.delivered}</td>
                      <td>{cancelPct}%</td>
                      <td>{money(c.confirmedRevenue)}</td>
                      <td>{money(c.deliveredRevenue)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
