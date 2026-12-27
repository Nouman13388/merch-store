import { Link } from "@tanstack/react-router";
import { editorialImage, journalImage, products as fallbackProducts } from "../data/products";
import type { Product } from "../data/products";
import { paymentCopy, returnsCopy, shippingCopy } from "../data/site";
import { ProductCard } from "../components/ui/ProductCard";
import { Image } from "../components/ui/Image";
import { Icon } from "../components/ui/Icon";

export function Home({ products = fallbackProducts }: { products?: Product[] }) {
  const featured = products.slice(0, 4);
  const firstClean = products.find((p) => p.category === "Clean Leather") ?? fallbackProducts[0];
  const secondClean =
    products.filter((p) => p.category === "Clean Leather")[1] ?? fallbackProducts[1];
  const firstRacing = products.find((p) => p.category === "Racing") ?? fallbackProducts[5];
  return (
    <>
      <section className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">
              <span className="edition-label">Leather Jackets 2026</span>
              <span className="hero-dot" /> Burgundy &amp; Black in stock
            </p>
            <h1>
              Clean cuts,
              <br />
              <em>racing colour</em>
              <br />
              in leather.
            </h1>
            <p className="hero-description muted">
              Structured leather jackets crafted for everyday wear and bold
              motorsport silhouettes. Order online across Pakistan with Cash on
              Delivery.
            </p>
            <div className="hero-actions">
              <Link className="button" to="/shop">
                Shop the jackets <Icon name="arrow" />
              </Link>
              <Link
                className="button secondary"
                to="/shop"
                search={{ category: "Racing" }}
              >
                Explore Racing
              </Link>
            </div>
            <div className="hero-notes">
              <div>
                <span className="eyebrow muted">Delivery</span>
                <p>4 to 5 days nationwide</p>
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
            <span className="plate eyebrow">First batch / In stock now</span>
            <div className="hero-caption">
              <span className="serif">Burgundy &amp; Black launch offer.</span>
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
              Red.Line / The Racing Collection
            </figcaption>
          </figure>
          <div>
            <p className="eyebrow muted">Motorsport heritage</p>
            <h2>
              <em>
                “Sharp paneling, metal zips, and confidence you feel the moment
                you put it on.”
              </em>
            </h2>
            <p className="muted">
              From understated clean-collar silhouettes in Burgundy and Jet
              Black to six bold Racing editions. Wearing it over a hoodie? Pick
              one size up from your usual shirt size.
            </p>
            <Link
              className="text-link"
              to="/shop"
              search={{ category: "Racing" }}
            >
              See the Racing Collection <Icon name="arrow" />
            </Link>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="center-heading">
          <p className="eyebrow muted">Shop by style</p>
          <h2>Find your silhouette.</h2>
          <p className="muted">
            Clean everyday leather or motorsport-inspired panel cuts.
          </p>
        </div>
        <div className="category-grid">
          {[
            {
              name: "Clean Leather",
              label: "01 / Everyday Cut",
              category: "Clean Leather" as const,
              image: firstClean.images[0],
            },
            {
              name: "Jet Black Essentials",
              label: "02 / In Stock",
              category: "Clean Leather" as const,
              image: secondClean.images[0],
            },
            {
              name: "Racing Editions",
              label: "03 / Motorsport",
              category: "Racing" as const,
              image: firstRacing.images[0],
            },
          ].map((category) => (
            <Link
              className="category-card"
              to="/shop"
              search={{ category: category.category }}
              key={category.name}
            >
              <Image image={category.image} />
              <div>
                <p className="eyebrow">{category.label}</p>
                <h3>{category.name}</h3>
                <span className="text-link">
                  Shop style <Icon name="arrow" />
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
