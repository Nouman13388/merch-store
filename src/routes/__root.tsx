import {
  HeadContent,
  Scripts,
  createRootRoute,
  useRouterState,
} from "@tanstack/react-router";
import { metaDomainVerification, siteDescription } from "../data/site";
import { faviconHref } from "../components/ui/BrandLogo";
import { organizationJsonLd } from "../lib/meta";
import { getPublicMetaConfigFn } from "../server/metaConfig";
import css from "../styles/base.css?url";
import { RouteFocus } from "../components/layout/RouteFocus";
import { NotFound } from "../components/layout/RouteStates";
import { OrderProvider } from "../features/checkout/OrderProvider";
import { Header } from "../components/layout/Header";
import { Footer } from "../components/layout/Footer";
import { CartProvider } from "../features/cart/CartProvider";
import { CartDrawer } from "../features/cart/CartDrawer";

export const Route = createRootRoute({
  staleTime: Infinity,
  loader: async () => getPublicMetaConfigFn(),
  head: ({ loaderData }) => {
    const verification =
      loaderData?.domainVerification || metaDomainVerification;
    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "description", content: siteDescription },
        { name: "theme-color", content: "#c8102e" },
        ...(verification
          ? [
              {
                name: "facebook-domain-verification",
                content: verification,
              },
            ]
          : []),
      ],
      links: [
        { rel: "icon", href: faviconHref },
        { rel: "stylesheet", href: css },
      ],
    };
  },
  shellComponent: Document,
  notFoundComponent: NotFound,
});

function RouteProgressBar() {
  const isLoading = useRouterState({
    select: (s) => s.isLoading || s.status === "pending",
  });
  if (!isLoading) return null;
  return (
    <div
      className="route-progress-bar"
      role="progressbar"
      aria-label="Loading page"
      aria-busy="true"
    />
  );
}

function Document({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const metaConfig = Route.useLoaderData();
  const isAdmin = pathname.startsWith("/admin");

  return (
    <html lang="en" data-theme="redline">
      <head>
        <HeadContent />
        {!isAdmin && metaConfig?.pixelId && (
          <script
            dangerouslySetInnerHTML={{
              __html: `window.__REDLINE_META__=${JSON.stringify({ pixelId: metaConfig.pixelId })};`,
            }}
          />
        )}
        {!isAdmin && (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify(organizationJsonLd()),
            }}
          />
        )}
      </head>
      <body className={isAdmin ? "is-admin-body" : undefined}>
        <RouteProgressBar />
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        {isAdmin ? (
          <>
            <RouteFocus />
            <main id="main" tabIndex={-1}>
              {children}
            </main>
          </>
        ) : (
          <CartProvider>
            <OrderProvider>
              <Header />
              <RouteFocus />
              <main id="main" tabIndex={-1}>
                {children}
              </main>
              <Footer />
              <CartDrawer />
            </OrderProvider>
          </CartProvider>
        )}
        <Scripts />
      </body>
    </html>
  );
}
