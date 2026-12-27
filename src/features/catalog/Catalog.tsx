import { useState } from "react";
import { products as fallbackProducts } from "../../data/products";
import type { Product } from "../../data/products";
import { ProductCard } from "../../components/ui/ProductCard";
import { Select } from "../../components/ui/Select";
import { Chip } from "../../components/ui/Chip";
import { Button } from "../../components/ui/Button";
import { money } from "../../lib/money";
import { QuickView } from "./QuickView";
import { allColors, allSizes, categories, filterProducts } from "./search";
import type { CatalogSearch } from "./search";

export function Catalog({
  products = fallbackProducts,
  search,
  onChange,
}: {
  products?: Product[];
  search: CatalogSearch;
  onChange: (search: Partial<CatalogSearch>) => void;
}) {
  const [quick, setQuick] = useState<Product | null>(null);
  const [filters, setFilters] = useState(false);
  const filtered = filterProducts(products, search);
  const active =
    (search.category !== "All" ? 1 : 0) +
    (search.size !== "Any" ? 1 : 0) +
    (search.color !== "Any" ? 1 : 0) +
    (search.maxPrice < 100000 ? 1 : 0);
  const reset = () =>
    onChange({
      category: "All",
      size: "Any",
      color: "Any",
      maxPrice: 100000,
      sort: "featured",
    });

  const visibleCategories = categories.filter(
    (c) => c === "All" || products.some((p) => p.category === c),
  );

  return (
    <div className="container catalog-page">
      <div className="page-title">
        <p className="eyebrow muted">Red.Line Collection</p>
        <h1>Leather Jackets.</h1>
        <div className="row catalog-intro">
          <p className="muted">
            Premium matte PU leather jackets with quilted polyester lining.
            <br className="desktop-only" /> Cash on delivery across Pakistan ·
            Rs. 250 shipping (Free over Rs. 10,000).
          </p>
          <span className="eyebrow muted">
            Collection / {products.length} jackets
          </span>
        </div>
        <div className="category-chips">
          {visibleCategories.map((category) => (
            <Chip
              key={category}
              selected={search.category === category}
              onClick={() => onChange({ category })}
            >
              {category === "All" ? "All jackets" : category}
            </Chip>
          ))}
        </div>
      </div>
      <div className="catalog-toolbar">
        <Button
          secondary
          onClick={() => setFilters(!filters)}
          aria-expanded={filters}
          aria-controls="catalog-filters"
        >
          ☷ Filters {active > 0 && <span>({active})</span>}
        </Button>
        <span className="small muted">
          {filtered.length} {filtered.length === 1 ? "jacket" : "jackets"}
        </span>
        <Select
          id="catalog-sort"
          label="Sort by"
          value={search.sort}
          onChange={(e) =>
            onChange({ sort: e.target.value as CatalogSearch["sort"] })
          }
        >
          <option value="featured">Featured selection</option>
          <option value="price-low">Price: low to high</option>
          <option value="price-high">Price: high to low</option>
          <option value="name">Name: A to Z</option>
        </Select>
      </div>
      {filters && (
        <div id="catalog-filters" className="catalog-filters">
          <Select
            id="size-filter"
            label="Size"
            value={search.size}
            onChange={(e) =>
              onChange({ size: e.target.value as CatalogSearch["size"] })
            }
          >
            {allSizes.map((size) => (
              <option key={size}>{size}</option>
            ))}
          </Select>
          <Select
            id="color-filter"
            label="Color"
            value={search.color}
            onChange={(e) =>
              onChange({ color: e.target.value as CatalogSearch["color"] })
            }
          >
            {allColors.map((color) => (
              <option key={color}>{color}</option>
            ))}
          </Select>
          <Select
            id="price-filter"
            label="Maximum price"
            value={search.maxPrice}
            onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
          >
            <option value="100000">Any price</option>
            <option value="7000">Up to Rs. 7,000</option>
            <option value="8500">Up to Rs. 8,500</option>
            <option value="12000">Up to Rs. 12,000</option>
          </Select>
        </div>
      )}
      {active > 0 && (
        <div className="active-filters">
          <span className="eyebrow muted">Active filters</span>
          <span className="small">
            {[
              search.category !== "All" ? search.category : "",
              search.size !== "Any" ? `Size: ${search.size}` : "",
              search.color !== "Any" ? search.color : "",
              search.maxPrice < 100000 ? `Up to ${money(search.maxPrice)}` : "",
            ]
              .filter(Boolean)
              .join(" / ")}
          </span>
          <button className="text-link" onClick={reset}>
            Reset filters
          </button>
        </div>
      )}
      {filtered.length ? (
        <div className="product-grid">
          {filtered.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onQuickView={() => setQuick(product)}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <p className="eyebrow">No match found</p>
          <h2>No jackets match these filters.</h2>
          <p>Clear your filters or try another colour or price range.</p>
          <Button onClick={reset}>Clear filters</Button>
        </div>
      )}
      <p className="catalog-end muted small">
        Showing {filtered.length} of {products.length} jackets · Cash on
        delivery across Pakistan.
      </p>
      <QuickView product={quick} onClose={() => setQuick(null)} />
    </div>
  );
}
