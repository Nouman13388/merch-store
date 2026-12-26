import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { money } from "../../lib/money";
import { authClient } from "../../lib/authClient";
import {
  ORDER_STATUSES,
  ORDER_STATUS_LABELS,
} from "../checkout/orderModel";
import type { OrderStatus } from "../checkout/orderModel";
import { exportAdminOrdersCsvFn } from "../../server/orders";
import type { AdminOrderRow } from "../../server/orders";

export function AdminOrders({
  status,
  counts,
  totalOrders,
  confirmedRevenue,
  orders,
  adminEmail,
  onStatusFilter,
}: {
  status: "all" | OrderStatus;
  counts: Record<OrderStatus, number>;
  totalOrders: number;
  confirmedRevenue: number;
  orders: AdminOrderRow[];
  adminEmail: string;
  onStatusFilter: (next: "all" | OrderStatus) => void;
}) {
  const navigate = useNavigate();
  const router = useRouter();
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");

  async function handleExport() {
    if (exporting) return;
    setExporting(true);
    setError("");
    try {
      const { csv, filename } = await exportAdminOrdersCsvFn({
        data: { status },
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

  async function handleSignOut() {
    await authClient.signOut();
    await router.invalidate();
    await navigate({ to: "/admin/login", replace: true });
  }

  return (
    <div className="container admin-page">
      <div className="page-title">
        <div className="row admin-header-row">
          <div>
            <p className="eyebrow muted">Red.Line Admin · {adminEmail}</p>
            <h1>Orders</h1>
          </div>
          <div className="admin-actions">
            <Button secondary onClick={handleExport} disabled={exporting}>
              {exporting ? "Exporting…" : "Export CSV"}
            </Button>
            <Button secondary onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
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

      <div className="category-chips admin-filters" role="group" aria-label="Filter by status">
        <Chip selected={status === "all"} onClick={() => onStatusFilter("all")}>
          All ({totalOrders})
        </Chip>
        {ORDER_STATUSES.map((s) => (
          <Chip key={s} selected={status === s} onClick={() => onStatusFilter(s)}>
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
        <div className="empty">
          <h2>No orders in this view.</h2>
          <p className="muted">
            Incoming Cash on Delivery orders will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date</th>
                <th>Customer</th>
                <th>City</th>
                <th>Items</th>
                <th>Subtotal</th>
                <th>Status</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <Link
                      className="inline-link"
                      to="/admin/$id"
                      params={{ id: order.id }}
                    >
                      <strong>{order.id}</strong>
                    </Link>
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
                  <td>{money(Number(order.subtotal))}</td>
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
                      View →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
