import { useDeferredValue, useMemo, useState } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { Button } from "../../components/ui/Button";
import { Chip } from "../../components/ui/Chip";
import { money } from "../../lib/money";
import { discountPercentOff } from "../checkout/discountModel";
import { deleteAdminProductFn } from "../../server/catalog";
import type { AdminProduct, ProductStatus } from "../../server/catalog";

export function AdminProducts({ products }: { products: AdminProduct[] }) {
  const router = useRouter();
  const [filter, setFilter] = useState<"all" | ProductStatus | "out">("all");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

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

  async function handleDelete(product: AdminProduct) {
    if (busyId) return;
    const confirmed = window.confirm(
      `Delete "${product.name}" from the catalog? Existing order history will keep its product snapshot.`,
    );
    if (!confirmed) return;
    setBusyId(product.id);
    setError("");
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
                return (
                  <tr key={product.id}>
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
                          disabled={busyId === product.id}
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
