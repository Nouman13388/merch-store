import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { money } from "../../lib/money";
import { discountPercentOff } from "../checkout/discountModel";
import {
  bulkUpdateAdminProductsFn,
  deleteAdminProductFn,
} from "../../server/catalog";
import type {
  AdminProduct,
  BulkProductsAction,
  ProductStatus,
} from "../../server/catalog";

export function AdminProducts({ products }: { products: AdminProduct[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | ProductStatus | "out">("all");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkStock, setBulkStock] = useState("50");
  const [bulkSalePct, setBulkSalePct] = useState("20");
  const [bulkBusy, setBulkBusy] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [feedback, setFeedback] = useState("");
  const [error, setError] = useState("");
  const selectAllRef = useRef<HTMLInputElement>(null);

  const selectedSet = useMemo(() => new Set(selectedIds), [selectedIds]);

  // Drop stale selections if products were deleted
  useEffect(() => {
    const validIds = new Set(products.map((p) => p.id));
    setSelectedIds((prev) => {
      const next = prev.filter((id) => validIds.has(id));
      return next.length === prev.length ? prev : next;
    });
  }, [products]);

  const counts = useMemo(() => {
    let active = 0;
    let draft = 0;
    let out = 0;
    for (const p of products) {
      if (p.status === "active") active++;
      else if (p.status === "draft") draft++;
      if (p.stockCount === 0) out++;
    }
    return { active, draft, out };
  }, [products]);

  const filtered = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (filter === "out" && p.stockCount > 0) return false;
      if (filter !== "all" && filter !== "out" && p.status !== filter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, filter, deferredSearch]);

  const visibleSelectedCount = useMemo(
    () => filtered.reduce((n, p) => n + (selectedSet.has(p.id) ? 1 : 0), 0),
    [filtered, selectedSet],
  );
  const allVisibleSelected =
    filtered.length > 0 && visibleSelectedCount === filtered.length;
  const someVisibleSelected =
    visibleSelectedCount > 0 && visibleSelectedCount < filtered.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = someVisibleSelected;
    }
  }, [someVisibleSelected]);

  function toggleRow(id: string) {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  }

  function toggleAllVisible() {
    if (allVisibleSelected) {
      const visibleIds = new Set(filtered.map((p) => p.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      const merged = new Set(selectedIds);
      for (const p of filtered) merged.add(p.id);
      setSelectedIds([...merged]);
    }
  }

  async function runBulkAction(
    payload: BulkProductsAction,
    successMessage: (updated: number) => string,
  ) {
    if (bulkBusy || selectedIds.length === 0) return;
    setBulkBusy(true);
    setError("");
    setFeedback("");
    try {
      const res = await bulkUpdateAdminProductsFn({ data: payload });
      setFeedback(successMessage(res.updated));
      setSelectedIds([]);
      await router.invalidate();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not complete bulk action.",
      );
    } finally {
      setBulkBusy(false);
    }
  }

  async function handleBulkDelete() {
    const count = selectedIds.length;
    if (!count || bulkBusy) return;
    const ok = window.confirm(
      `Delete ${count} selected ${count === 1 ? "product" : "products"}? Existing order history keeps its product snapshots.`,
    );
    if (!ok) return;
    await runBulkAction(
      { action: "delete", ids: selectedIds },
      (n) => `Deleted ${n} ${n === 1 ? "product" : "products"}.`,
    );
  }

  async function handleDelete(product: AdminProduct) {
    if (busyId || bulkBusy) return;
    const confirmed = window.confirm(
      `Delete "${product.name}" from the catalog? Existing order history will keep its product snapshot.`,
    );
    if (!confirmed) return;
    setBusyId(product.id);
    setError("");
    setFeedback("");
    try {
      await deleteAdminProductFn({ data: { id: product.id } });
      await router.invalidate();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete product.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <div className="adm-content">
      <div className="adm-page-head">
        <div>
          <p className="eyebrow muted">Catalog</p>
          <h1>Products ({products.length})</h1>
        </div>
        <Link className="button" to="/admin/products/new">
          + Add product
        </Link>
      </div>

      <div className="adm-toolbar">
        <div className="adm-search-form">
          <input
            type="search"
            aria-label="Search products"
            placeholder="Search by name, category, or slug…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="category-chips" role="group" aria-label="Filter products">
          <Chip selected={filter === "all"} onClick={() => setFilter("all")}>
            All ({products.length})
          </Chip>
          <Chip selected={filter === "active"} onClick={() => setFilter("active")}>
            Active ({counts.active})
          </Chip>
          <Chip selected={filter === "draft"} onClick={() => setFilter("draft")}>
            Draft ({counts.draft})
          </Chip>
          <Chip selected={filter === "out"} onClick={() => setFilter("out")}>
            Out of stock ({counts.out})
          </Chip>
        </div>
      </div>

      {selectedIds.length > 0 && (
        <section
          className="adm-bulk-bar"
          aria-label="Bulk actions for selected products"
        >
          <div className="adm-bulk-head">
            <strong>
              {selectedIds.length}{" "}
              {selectedIds.length === 1 ? "product" : "products"} selected
            </strong>
            <button
              type="button"
              className="adm-bulk-clear"
              onClick={() => setSelectedIds([])}
              disabled={bulkBusy}
            >
              Clear selection
            </button>
          </div>
          <div className="adm-bulk-controls">
            <div className="adm-bulk-group">
              <button
                type="button"
                className="adm-bulk-btn"
                disabled={bulkBusy}
                onClick={() =>
                  runBulkAction(
                    { action: "set_status", ids: selectedIds, status: "active" },
                    (n) => `Published ${n} ${n === 1 ? "product" : "products"} to Active.`,
                  )
                }
              >
                Set Active
              </button>
              <button
                type="button"
                className="adm-bulk-btn"
                disabled={bulkBusy}
                onClick={() =>
                  runBulkAction(
                    { action: "set_status", ids: selectedIds, status: "draft" },
                    (n) => `Moved ${n} ${n === 1 ? "product" : "products"} to Draft.`,
                  )
                }
              >
                Set Draft
              </button>
            </div>

            <div className="adm-bulk-group">
              <label htmlFor="bulk-stock-input" className="adm-bulk-label">
                Stock
              </label>
              <input
                id="bulk-stock-input"
                type="number"
                min={0}
                max={100000}
                className="adm-bulk-input"
                value={bulkStock}
                onChange={(e) => setBulkStock(e.target.value)}
              />
              <button
                type="button"
                className="adm-bulk-btn"
                disabled={bulkBusy}
                onClick={() =>
                  runBulkAction(
                    {
                      action: "set_stock",
                      ids: selectedIds,
                      stockCount: Math.max(0, Number(bulkStock) || 0),
                    },
                    (n) =>
                      `Updated stock to ${Math.max(0, Number(bulkStock) || 0)} on ${n} ${n === 1 ? "product" : "products"}.`,
                  )
                }
              >
                Update stock
              </button>
            </div>

            <div className="adm-bulk-group">
              <label htmlFor="bulk-sale-input" className="adm-bulk-label">
                Sale %
              </label>
              <input
                id="bulk-sale-input"
                type="number"
                min={5}
                max={80}
                className="adm-bulk-input"
                value={bulkSalePct}
                onChange={(e) => setBulkSalePct(e.target.value)}
              />
              <button
                type="button"
                className="adm-bulk-btn"
                disabled={bulkBusy}
                onClick={() => {
                  const pct = Math.min(80, Math.max(5, Number(bulkSalePct) || 5));
                  return runBulkAction(
                    { action: "apply_sale", ids: selectedIds, percentOff: pct },
                    (n) => `Applied ${pct}% OFF to ${n} ${n === 1 ? "product" : "products"}.`,
                  );
                }}
              >
                Apply sale
              </button>
              <button
                type="button"
                className="adm-bulk-btn"
                disabled={bulkBusy}
                onClick={() =>
                  runBulkAction(
                    { action: "apply_sale", ids: selectedIds, percentOff: 0 },
                    (n) => `Cleared sale pricing on ${n} ${n === 1 ? "product" : "products"}.`,
                  )
                }
              >
                Clear sale
              </button>
            </div>

            <button
              type="button"
              className="adm-bulk-btn is-danger"
              disabled={bulkBusy}
              onClick={handleBulkDelete}
            >
              {bulkBusy ? "Working…" : "Delete"}
            </button>
          </div>
        </section>
      )}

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

      {filtered.length === 0 ? (
        <div className="admin-card empty">
          <h2>No products found.</h2>
          <p className="muted">Try another search or add a new jacket.</p>
        </div>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th className="adm-check-col">
                  <input
                    ref={selectAllRef}
                    type="checkbox"
                    className="adm-checkbox"
                    aria-label="Select all visible products"
                    checked={allVisibleSelected}
                    onChange={toggleAllVisible}
                  />
                </th>
                <th>Product</th>
                <th>Status</th>
                <th>Inventory</th>
                <th>Price</th>
                <th>Category</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((product) => {
                const pct = discountPercentOff(
                  product.price,
                  product.compareAtPrice,
                );
                const isSelected = selectedSet.has(product.id);
                return (
                  <tr
                    key={product.id}
                    className={isSelected ? "is-selected" : undefined}
                  >
                    <td className="adm-check-col">
                      <input
                        type="checkbox"
                        className="adm-checkbox"
                        aria-label={`Select ${product.name}`}
                        checked={isSelected}
                        onChange={() => toggleRow(product.id)}
                      />
                    </td>
                    <td>
                      <div className="adm-prod-cell">
                        {product.images[0] && (
                          <img
                            src={product.images[0].src}
                            alt=""
                            width={44}
                            height={55}
                            className="adm-thumb"
                          />
                        )}
                        <div>
                          <Link
                            className="inline-link"
                            to="/admin/products/$id"
                            params={{ id: product.id }}
                          >
                            <strong>{product.name}</strong>
                          </Link>
                          <div className="small muted">/{product.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`status-pill ${
                          product.status === "active"
                            ? "status-confirmed"
                            : "status-cancelled"
                        }`}
                      >
                        {product.status}
                      </span>
                    </td>
                    <td>
                      <span
                        className={
                          product.stockCount === 0
                            ? "error-text"
                            : product.stockCount <= 5
                              ? "status-pending-text"
                              : ""
                        }
                      >
                        {product.stockCount} in stock
                      </span>
                    </td>
                    <td>
                      <div>
                        <strong>{money(product.price)}</strong>
                        {pct && <span className="adm-sale-chip">-{pct}%</span>}
                      </div>
                      {product.compareAtPrice &&
                        product.compareAtPrice > product.price && (
                          <div className="small muted">
                            <s>{money(product.compareAtPrice)}</s>
                          </div>
                        )}
                    </td>
                    <td className="small muted">{product.category}</td>
                    <td>
                      <div className="adm-row-actions">
                        <Link
                          className="text-link"
                          to="/admin/products/$id"
                          params={{ id: product.id }}
                        >
                          Edit
                        </Link>
                        <Button
                          secondary
                          className="adm-btn-sm"
                          disabled={busyId === product.id || bulkBusy}
                          onClick={() => handleDelete(product)}
                        >
                          {busyId === product.id ? "…" : "Delete"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
