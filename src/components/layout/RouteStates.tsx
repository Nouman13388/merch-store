import { Link } from "@tanstack/react-router";
import { Button } from "../ui/Button";
import { Image } from "../ui/Image";
import { products } from "../../data/products";
import { siteName } from "../../data/site";

export function NotFound() {
  return (
    <>
      <title>{`Page not found | ${siteName}`}</title>
      <meta name="robots" content="noindex, nofollow" />
      <section className="container not-found">
        <p className="eyebrow muted">Error 404 / Page not found</p>
        <h1>
          The jacket you seek
          <br />
          <em>isn’t here.</em>
        </h1>
        <p className="muted">
          The page you were looking for may have moved.
          <br />
          Explore our latest leather jackets below.
        </p>
        <div className="confirmation-actions">
          <Link className="button" to="/">
            Return to homepage
          </Link>
          <Link className="button secondary" to="/shop">
            Shop all jackets
          </Link>
          <Link className="text-link" to="/contact">
            Contact support →
          </Link>
        </div>
      </section>
      <section className="not-found-alternatives">
        <div className="container">
          <div className="section-heading">
            <div>
              <p className="eyebrow muted">Explore the range</p>
              <h2>Start from the collection.</h2>
            </div>
            <p className="muted small">
              Clean cuts and racing colourways.
              <br />
              Cash on delivery across Pakistan.
            </p>
          </div>
          <div className="category-grid">
            {[
              {
                category: "Clean Leather" as const,
                title: "Clean Leather",
                image: products[0].images[0],
              },
              {
                category: "Clean Leather" as const,
                title: "Black Essentials",
                image: products[1].images[0],
              },
              {
                category: "Racing" as const,
                title: "Racing Collection",
                image: products[5].images[0],
              },
            ].map((item) => (
              <Link
                key={item.title}
                className="category-card"
                to="/shop"
                search={{ category: item.category }}
              >
                <Image image={item.image} />
                <div>
                  <p className="eyebrow muted">Red.Line Clothing</p>
                  <h3>{item.title}</h3>
                  <span className="text-link">View jackets →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

export function Pending() {
  return (
    <div className="container empty" role="status">
      <div className="shimmer-bar" aria-hidden="true" />
      <p className="eyebrow muted">Loading</p>
      <h2>Opening page…</h2>
    </div>
  );
}

export function RouteError({ reset }: { reset: () => void }) {
  return (
    <div className="container empty" role="alert">
      <title>{`Something went wrong | ${siteName}`}</title>
      <p className="eyebrow muted">Unexpected error</p>
      <h1>Let’s try that again.</h1>
      <p>Something went wrong while opening this page.</p>
      <Button onClick={reset}>Try again</Button>{" "}
      <Link className="button secondary" to="/">
        Back to homepage
      </Link>
    </div>
  );
}
