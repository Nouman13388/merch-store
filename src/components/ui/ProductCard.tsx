import { Link } from "@tanstack/react-router";
import type { Product } from "../../data/products";
import { money } from "../../lib/money";
import { Image } from "./Image";
import { Badge } from "./Badge";
import { Icon } from "./Icon";

export function ProductCard({
  product,
  onQuickView,
}: {
  product: Product;
  onQuickView?: () => void;
}) {
  return (
    <article className="product-card">
      <Link
        to="/shop/$slug"
        params={{ slug: product.slug }}
        className="product-image"
      >
        {product.images[0] && <Image image={product.images[0]} />}
        {product.badges[0] && (
          <Badge className={product.inStock ? "badge-stock" : ""}>
            {product.badges[0]}
          </Badge>
        )}
      </Link>
      {onQuickView && (
        <button
          className="quick-button"
          aria-label={`Quick view ${product.name}`}
          onClick={onQuickView}
        >
          <Icon name="plus" />
        </button>
      )}
      <div className="product-info">
        <div className="row">
          <h3>
            <Link to="/shop/$slug" params={{ slug: product.slug }}>
              {product.name}
            </Link>
          </h3>
          <span className="price-group">
            {product.compareAtPrice && product.compareAtPrice > product.price && (
              <s className="compare-price" aria-label={`Regular price ${money(product.compareAtPrice)}`}>
                {money(product.compareAtPrice)}
              </s>
            )}
            <span>{money(product.price)}</span>
          </span>
        </div>
        <p>{product.subtitle}</p>
        <div className="row">
          <span className="eyebrow">{product.category}</span>
          <span className="muted small">
            {product.inStock ? "In stock" : "Out of stock"}
          </span>
        </div>
      </div>
    </article>
  );
}
