import { Link } from "@tanstack/react-router";
import { editorialImage, journalImage, products as fallbackProducts } from "../data/products";
import type { Product } from "../data/products";
import { paymentCopy, returnsCopy, shippingCopy } from "../data/site";
import { ProductCard } from "../components/ui/ProductCard";
import { Image } from "../components/ui/Image";
import { Icon } from "../components/ui/Icon";

export function Home({ products = fallbackProducts }: { products?: Product[] }) {
  const featured = products.slice(0, 4);
  const firstClean = products[0] ?? fallbackProducts[0];
  const secondClean = products[1] ?? fallbackProducts[1];
  const thirdCard =
    products.find((p) => p.category === "Racing") ??
    products[2] ??
    fallbackProducts[2];
  const hasRacing = products.some((p) => p.category === "Racing");
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="edition-label">Leather Jackets 2026</span>
              <span className="hero-dot" /> {products.length} styles in stock
            </p>
            <h1>
              Clean cuts,
              <br />
              <em>bold colour</em>
              <br />
              in leather.
            </h1>
            <p className="hero-description muted">
              Structured PU leather jackets with warm quilted lining, metal
              zips, and everyday tailoring. Cash on Delivery across Pakistan —
              Rs. 250 flat shipping, free over Rs. 10,000.
            </p>
            <div className="hero-actions">
              <Link className="button" to="/shop">
                Shop the jackets <Icon name="arrow" />
              </Link>
              {hasRacing ? (
                <Link
                  className="button secondary"
                  to="/shop"
                  search={{ category: "Racing" }}
                >
                  Explore Racing
                </Link>
              ) : (
                <Link
                  className="button secondary"
                  to="/shop"
                  search={{ color: "Black" }}
                >
                  Shop Jet Black
                </Link>
              )}
            </div>
            <div className="hero-notes">
              <div>
                <span className="eyebrow muted">Delivery</span>
                <p>Rs. 250 · Free over Rs. 10,000</p>
              </div>
              <div>
                <span className="eyebrow muted">Payment</span>
                <p>Cash on Delivery</p>
              </div>
              <div>
                <span className="eyebrow muted">Returns</span>
                <p>7-day protection</p>
              </div>
            </div>
          </div>
          <div className="hero-visual">
            <Image image={editorialImage} eager />
            <span className="plate eyebrow">2026 Collection / Ready to ship</span>
            <div className="hero-caption">
              <span className="serif">Launch pricing from Rs. 6,500.</span>
              <Link className="eyebrow" to="/shop">
                Shop now ↗
              </Link>
            </div>
            <div className="detail-photo">
              {firstClean.images[0] && <Image image={firstClean.images[0]} />}
              <span className="eyebrow">Launch / Rs. {firstClean.price.toLocaleString("en-US")}</span>
            </div>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow muted">Featured range</p>
            <h2>Leather jackets built to stand out.</h2>
          </div>
          <Link className="text-link" to="/shop">
            View all jackets <Icon name="arrow" />
          </Link>
        </div>
        <div className="product-grid">
          {featured.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      <section className="journal-section" id="lookbook">
        <div className="container journal-grid">
          <figure>
            <Image image={journalImage} />
            <figcaption className="eyebrow muted">
              Red.Line / Clean Leather Collection
            </figcaption>
          </figure>
          <div>
            <p className="eyebrow muted">Everyday tailoring</p>
            <h2>
              <em>
                “Sharp paneling, metal zips, and quilted warmth you feel the
                moment you put it on.”
              </em>
            </h2>
            <p className="muted">
              Crafted in premium matte PU leather with quilted polyester lining
              across Burgundy, Jet Black, Forest Green, Espresso, and Cognac.
              Check the full measurement size chart on every jacket before
              ordering.
            </p>
            <Link className="text-link" to="/shop">
              Browse all jackets <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="center-heading">
          <p className="eyebrow muted">Shop by colour</p>
          <h2>Find your shade.</h2>
          <p className="muted">
            Five signature matte PU leather finishes ready for nationwide COD.
          </p>
        </div>
        <div className="category-grid">
          {[
            {
              name: firstClean.name,
              label: "01 / Signature",
              search: { color: firstClean.colors[0] || "Any" },
              image: firstClean.images[0],
            },
            {
              name: secondClean.name,
              label: "02 / Essential",
              search: { color: secondClean.colors[0] || "Any" },
              image: secondClean.images[0],
            },
            {
              name: hasRacing ? "Racing Editions" : thirdCard.name,
              label: hasRacing ? "03 / Motorsport" : "03 / Deep Tone",
              search: hasRacing
                ? { category: "Racing" as const }
                : { color: thirdCard.colors[0] || "Any" },
              image: thirdCard.images[0],
            },
          ].map((card) => (
            <Link
              className="category-card"
              to="/shop"
              search={card.search}
              key={card.name}
            >
              <Image image={card.image} />
              <div>
                <p className="eyebrow">{card.label}</p>
                <h3>{card.name}</h3>
                <span className="text-link">
                  Shop colour <Icon name="arrow" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <div className="studio-strip">
        <div className="container">
          {[
            ["01", "Choose your jacket", "Pick your colourway and size (S–XL)."],
            [
              "02",
              "Place COD order",
              `No card needed. We confirm every order by phone before dispatch. ${shippingCopy}.`,
            ],
            [
              "03",
              "Pay on delivery",
              `${paymentCopy} when the parcel arrives in your hands. ${returnsCopy}.`,
            ],
          ].map(([n, title, text]) => (
            <div key={n}>
              <span className="strip-number serif">{n}</span>
              <div>
                <h3>{title}</h3>
                <p className="muted">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
