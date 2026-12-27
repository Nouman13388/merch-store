import { useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { Input } from "../../components/ui/Input";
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
  const [pwOpen, setPwOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwSaving, setPwSaving] = useState(false);
  const [pwError, setPwError] = useState("");
  const [pwSuccess, setPwSuccess] = useState("");

  async function handleChangePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pwSaving) return;
    setPwError("");
    setPwSuccess("");

    if (!currentPassword) {
      setPwError("Enter your current password.");
      return;
    }
    if (newPassword.length < 10) {
      setPwError("New password must be at least 10 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwError("New passwords do not match.");
      return;
    }

    setPwSaving(true);
    try {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });
      if (res.error) {
        setPwError("Current password is incorrect or update failed.");
        setPwSaving(false);
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setPwSuccess("Password updated. Other sessions have been signed out.");
    } catch {
      setPwError("Could not update password right now.");
    } finally {
      setPwSaving(false);
    }
  }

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
            <Button
              secondary
              onClick={() => {
                setPwOpen(!pwOpen);
                setPwError("");
                setPwSuccess("");
              }}
              aria-expanded={pwOpen}
            >
              {pwOpen ? "Close password" : "Change password"}
            </Button>
            <Button secondary onClick={handleExport} disabled={exporting}>
              {exporting ? "Exporting…" : "Export CSV"}
            </Button>
            <Button secondary onClick={handleSignOut}>
              Sign out
            </Button>
          </div>
        </div>
      </div>

      {pwOpen && (
        <section className="admin-card stack" style={{ marginBottom: 24 }}>
          <div>
            <p className="eyebrow muted">Account security</p>
            <h2>Change admin password</h2>
          </div>
          <form className="form-grid" onSubmit={handleChangePassword} noValidate>
            <div className="span-two">
              <Input
                id="admin-current-pw"
                label="Current password"
                type="password"
                required
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <Input
              id="admin-new-pw"
              label="New password (min 10 chars)"
              type="password"
              required
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Input
              id="admin-confirm-pw"
              label="Confirm new password"
              type="password"
              required
              autoComplete="new-password"
              minLength={10}
              maxLength={128}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
            {pwError && (
              <p role="alert" className="error-text span-two">
                {pwError}
              </p>
            )}
            {pwSuccess && (
              <p role="status" className="success-text small span-two">
                {pwSuccess}
              </p>
            )}
            <div className="span-two">
              <Button type="submit" disabled={pwSaving}>
                {pwSaving ? "Updating…" : "Update password"}
              </Button>
            </div>
          </form>
        </section>
      )}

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
