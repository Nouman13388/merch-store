import { Link } from "@tanstack/react-router";
import type { Product } from "../../data/products";
import { Drawer } from "../../components/ui/Drawer";
import { Image } from "../../components/ui/Image";
import { money } from "../../lib/money";
import { ProductPurchase } from "./ProductPurchase";

export function QuickView({
  product,
  onClose,
}: {
  product: Product | null;
  onClose: () => void;
}) {
  return (
    <Drawer
      open={!!product}
      onClose={onClose}
      eyebrow="Quick view"
      title={product?.name || "Quick view"}
      className="quick-view"
    >
      {product && (
        <>
          <Image image={product.images[0]} />
          <div className="quick-description">
            <p className="eyebrow muted">{product.category}</p>
            <h3>{product.name}</h3>
            <p>
              {product.compareAtPrice &&
                product.compareAtPrice > product.price && (
                  <s className="compare-price">{money(product.compareAtPrice)}</s>
                )}{" "}
              {money(product.price)}{" "}
              <span className="muted small">
                PKR · {product.inStock ? "In stock" : "Out of stock"}
              </span>
            </p>
            <p className="muted">{product.subtitle}</p>
            <ProductPurchase
              key={product.id}
              product={product}
              compact
              onAdded={onClose}
            />
            <Link
              className="text-link"
              to="/shop/$slug"
              params={{ slug: product.slug }}
              onClick={onClose}
            >
              View full details ↗
            </Link>
          </div>
        </>
      )}
    </Drawer>
  );
}
