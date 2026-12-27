import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { products } from "../../data/products";
import type { Product } from "../../data/products";
import {
  paymentCopy,
  returnsCopy,
  shippingCopy,
  whatsappUrl,
} from "../../data/site";
import { Image } from "../../components/ui/Image";
import { ProductCard } from "../../components/ui/ProductCard";
import { Accordion } from "../../components/ui/Accordion";
import { Badge } from "../../components/ui/Badge";
import { money } from "../../lib/money";
import { breadcrumbJsonLd, productJsonLd } from "../../lib/meta";
import { trackViewContent } from "../../lib/pixel";
import { ProductPurchase } from "./ProductPurchase";

export function ProductDetail({ product }: { product: Product }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    trackViewContent(product);
  }, [product]);

  const jsonLd = [
    productJsonLd(product),
    breadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Shop", path: "/shop" },
      { name: product.name, path: `/shop/${product.slug}` },
    ]),
  ];

  return (
    <div className="product-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="container">
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/shop">Shop</Link>
          <span>/</span>
          <span>{product.name}</span>
        </nav>
        <div className="pdp-grid">
          <div className="gallery">
            <div className="gallery-main">
              <Image image={product.images[active]} eager />
              <Badge className={product.inStock ? "badge-stock" : ""}>
                {product.inStock ? "In stock" : "Coming soon"}
              </Badge>
            </div>
            {product.images.length > 1 && (
              <div
                className="gallery-thumbnails"
                role="group"
                aria-label="Product images"
              >
                {product.images.map((image, index) => (
                  <button
                    key={`${image.src}-${index}`}
                    aria-label={`View image ${index + 1} of ${product.name}`}
                    aria-pressed={active === index}
                    onClick={() => setActive(index)}
                  >
                    <Image image={image} />
                  </button>
                ))}
              </div>
            )}
            <p className="muted small">
              Need exact chest or length measurements?{" "}
              <a
                className="inline-link"
                href={whatsappUrl(
                  `Salam! Can you share measurements for ${product.name}?`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                Message us on WhatsApp
              </a>
              .
            </p>
          </div>
          <div className="pdp-info">
            <div className="pdp-purchase">
              <p className="eyebrow muted">{product.category}</p>
              <h1>{product.name}</h1>
              <p className="pdp-price serif">
                {product.compareAtPrice &&
                  product.compareAtPrice > product.price && (
                    <s
                      className="compare-price"
                      aria-label={`Regular price ${money(product.compareAtPrice)}`}
                    >
                      {money(product.compareAtPrice)}
                    </s>
                  )}{" "}
                {money(product.price)}{" "}
                <span className="small muted">
                  {product.inStock
                    ? `Launch price · In stock${product.stockCount ? ` (${product.stockCount} pcs batch)` : ""}`
                    : "Launch price · Pre-order / Coming soon"}
                </span>
              </p>
              <p className="muted">{product.subtitle}</p>
              <ProductPurchase key={product.id} product={product} />
              <ul className="trust-list" aria-label="Order assurances">
                <li>
                  {product.inStock ? (
                    <>
                      <strong>{shippingCopy}</strong> · Delivery charge
                      confirmed before dispatch
                    </>
                  ) : (
                    <>
                      <strong>Pre-order / Coming soon</strong> · Dispatch date
                      and delivery charge confirmed by phone before shipping
                    </>
                  )}
                </li>
                <li>
                  <strong>{paymentCopy}</strong> · No card required online
                </li>
                <li>
                  <strong>{returnsCopy}</strong>
                </li>
              </ul>
            </div>
            <Accordion title="Description & details" open>
              <p>{product.details}</p>
              {product.features.length > 0 && (
                <ul className="feature-list">
                  {product.features.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </Accordion>
            <Accordion title="Fit & sizing guidance">
              <p>
                Order your usual shirt or jacket size for a clean fit over a
                T-shirt. Wearing it over a hoodie or thick sweater? Pick one
                size up from your usual size.
              </p>
            </Accordion>
            <Accordion title="Care instructions">
              <ul className="feature-list">
                <li>Wipe with a soft, slightly damp cloth.</li>
                <li>Do not machine wash, bleach, or iron.</li>
                <li>Hang on a wide hanger away from direct sun and heaters.</li>
                <li>If it gets wet, let it dry naturally at room temperature.</li>
              </ul>
            </Accordion>
          </div>
        </div>
      </div>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow muted">You may also like</p>
            <h2>More from Red.Line.</h2>
          </div>
          <Link className="text-link" to="/shop">
            Shop all jackets ↗
          </Link>
        </div>
        <div className="product-grid">
          {products
            .filter((p) => p.id !== product.id)
            .slice(0, 4)
            .map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
        </div>
      </section>
    </div>
  );
}
