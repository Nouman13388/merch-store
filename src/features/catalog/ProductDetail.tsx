import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { products as fallbackProducts } from "../../data/products";
import type { Product } from "../../data/products";
import {
  materialSummary,
  paymentCopy,
  returnsCopy,
  shippingCopy,
  sizeChartRows,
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

export function ProductDetail({
  product,
  related,
}: {
  product: Product;
  related?: Product[];
}) {
  const [active, setActive] = useState(0);
  const relatedList =
    related ?? fallbackProducts.filter((p) => p.id !== product.id).slice(0, 4);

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
              {!product.inStock && <Badge>Out of stock</Badge>}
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
              Check the{" "}
              <a className="inline-link" href="#size-chart">
                measurement size chart below
              </a>{" "}
              before ordering, or{" "}
              <a
                className="inline-link"
                href={whatsappUrl(
                  `Salam! Can you help me confirm the right size for ${product.name}?`,
                )}
                target="_blank"
                rel="noopener noreferrer"
              >
                ask on WhatsApp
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
                    ? `In stock (${product.stockCount} pcs available)`
                    : "Currently out of stock"}
                </span>
              </p>
              <p className="muted">{product.subtitle}</p>
              <ProductPurchase key={product.id} product={product} />
              <ul className="trust-list" aria-label="Order assurances">
                <li>
                  {product.inStock ? (
                    <>
                      <strong>{shippingCopy}</strong>
                    </>
                  ) : (
                    <>
                      <strong>Currently out of stock</strong> · Message us on
                      WhatsApp for restock updates
                    </>
                  )}
                </li>
                <li>
                  <strong>Material:</strong> {materialSummary}
                </li>
                <li>
                  <strong>{paymentCopy}</strong> · No card required online
                </li>
                <li>
                  <strong>{returnsCopy}</strong>
                </li>
              </ul>
            </div>
            <Accordion title="Size chart & fit guide" open>
              <div id="size-chart" className="size-chart-block">
                <p className="small muted">
                  Garment measurements in inches (measured flat, ±0.5&quot;
                  tolerance). Wearing over a hoodie or thick sweater? Size up by
                  one.
                </p>
                <div className="size-chart-wrap">
                  <table className="size-chart-table">
                    <thead>
                      <tr>
                        <th>Size</th>
                        <th>Garment Chest</th>
                        <th>Length</th>
                        <th>Shoulder</th>
                        <th>Sleeve</th>
                        <th>Best For</th>
                      </tr>
                    </thead>
                    <tbody>
                      {sizeChartRows.map((row) => (
                        <tr key={row.size}>
                          <td>
                            <strong>{row.size}</strong>
                          </td>
                          <td>{row.chest}</td>
                          <td>{row.length}</td>
                          <td>{row.shoulder}</td>
                          <td>{row.sleeve}</td>
                          <td>{row.fit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Accordion>
            <Accordion title="Description, material & details" open>
              <p>{product.details}</p>
              <p className="small muted" style={{ marginTop: 10 }}>
                <strong>Material &amp; lining:</strong> {materialSummary}.
              </p>
              {product.features.length > 0 && (
                <ul className="feature-list">
                  {product.features.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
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
          {relatedList.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </div>
  );
}
