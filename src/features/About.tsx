import { Link } from "@tanstack/react-router";
import { Image } from "../components/ui/Image";
import { journalImage, products } from "../data/products";
import { studioPrinciples } from "../data/studio";
import { paymentCopy, returnsCopy, shippingCopy, siteName } from "../data/site";

export function About() {
  return (
    <>
      <div className="container">
        <div className="about-heading">
          <div>
            <p className="eyebrow muted">About {siteName}</p>
            <h1>
              Structured leather,
              <br />
              <em>sharp lines</em>, and everyday wear.
            </h1>
          </div>
          <div>
            <p className="muted">
              {siteName} builds clean-cut and motorsport-inspired leather
              jackets designed for bold everyday presence across Pakistan.
            </p>
            <span className="eyebrow muted">
              Clean Leather / Racing Editions
            </span>
          </div>
        </div>
        <div className="about-mosaic">
          <figure className="mosaic-main">
            <Image image={products[0].images[0]} eager />
            <figcaption>
              <span className="eyebrow">01 / Clean Leather Collection</span>
              <p className="muted">
                Shirt collars, metal zips, and structured silhouettes in
                Burgundy and Jet Black.
              </p>
            </figcaption>
          </figure>
          <div>
            <figure>
              <Image image={products[1].images[0]} />
              <figcaption className="eyebrow muted">
                02 / Quilted lining &amp; snap cuffs
              </figcaption>
            </figure>
            <figure>
              <Image image={products[5].images[0]} />
              <figcaption className="eyebrow muted">
                03 / Motorsport Racing Collection
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
      <section className="about-discipline">
        <div className="container">
          <div>
            <p className="eyebrow muted">Our craft</p>
            <h2>
              Built for presence.
              <br />
              Made to order with confidence.
            </h2>
          </div>
          <div>
            <p className="muted">
              Whether you prefer understated clean leather or contrast racing
              stripes, each Red.Line jacket is cut for balanced shoulder drape,
              durable zips, and effortless layering over tees or hoodies.
            </p>
            <p className="muted">
              Every order is verified directly with you before shipping—no
              online card details required, and full Cash on Delivery nationwide.
            </p>
            <div className="about-study-notes">
              <span>01 / Nationwide delivery</span>
              <span>02 / Confirmed by phone</span>
              <span>03 / Pay in cash</span>
            </div>
          </div>
        </div>
      </section>
      <section className="container section">
        <div className="section-heading">
          <div>
            <p className="eyebrow muted">Why Red.Line</p>
            <h2>Simple standards, kept consistently.</h2>
          </div>
          <p className="muted small">
            {shippingCopy}.
            <br />
            {returnsCopy}.
          </p>
        </div>
        <div className="principle-grid">
          {studioPrinciples.map((principle) => (
            <article key={principle.label}>
              <p className="eyebrow muted">{principle.label}</p>
              <h3>{principle.title}</h3>
              <p className="muted">{principle.text}</p>
              <span className="eyebrow muted">{principle.footnote}</span>
            </article>
          ))}
        </div>
      </section>
      <section className="studio-quote">
        <div className="container">
          <span className="serif" aria-hidden="true">
            “
          </span>
          <h2>
            <em>
              A great leather jacket doesn’t ask for attention—it commands it
              the moment you walk in.
            </em>
          </h2>
          <p className="eyebrow">{siteName}</p>
        </div>
      </section>
      <section className="container section">
        <div className="about-process">
          <Image image={journalImage} />
          <div>
            <p className="eyebrow muted">The Racing Collection</p>
            <h2>Six motorsport designs in leather.</h2>
            <p className="muted">
              Signature gauge emblems, V-panel cuts, and diagonal stripes built
              around Red.Line crimson, jet black, and crisp white.
            </p>
          </div>
        </div>
        <div className="about-callout">
          <div>
            <p className="eyebrow muted">{paymentCopy}</p>
            <h2>Order with zero risk.</h2>
            <p className="muted">
              {shippingCopy}. We confirm your size, address, and delivery charge
              before dispatch, and you pay in cash when the parcel arrives.
            </p>
          </div>
          <div className="hero-actions">
            <Link className="button" to="/shop">
              Shop the jackets →
            </Link>
            <Link className="button secondary" to="/contact">
              Contact &amp; sizing help
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
