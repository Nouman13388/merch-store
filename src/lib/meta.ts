import {
  currencyCode,
  instagramUrl,
  siteDescription,
  siteName,
  siteUrl,
  whatsappNumber,
} from "../data/site";
import { getMedia } from "../data/media";
import type { Product } from "../data/products";

const absoluteUrl = (pathOrUrl: string) =>
  /^https?:\/\//i.test(pathOrUrl)
    ? pathOrUrl
    : `${siteUrl}${pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`}`;

export type PageHeadOptions = {
  title: string;
  description?: string;
  path?: string;
  image?: string;
  type?: "website" | "product";
  noIndex?: boolean;
};

export function pageHead(
  input: string | PageHeadOptions,
  legacyDescription?: string,
) {
  const opts: PageHeadOptions =
    typeof input === "string"
      ? { title: input, description: legacyDescription }
      : input;

  const fullTitle = opts.title.includes(siteName)
    ? opts.title
    : `${opts.title} | ${siteName}`;
  const description = opts.description || siteDescription;
  const canonical = opts.path !== undefined ? absoluteUrl(opts.path) : undefined;
  const ogImage = absoluteUrl(opts.image || getMedia("heroEditorial").src);

  const meta: Array<Record<string, string>> = [
    { title: fullTitle },
    { name: "description", content: description },
    { property: "og:site_name", content: siteName },
    { property: "og:locale", content: "en_PK" },
    { property: "og:title", content: fullTitle },
    { property: "og:description", content: description },
    { property: "og:type", content: opts.type || "website" },
    { property: "og:image", content: ogImage },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: fullTitle },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: ogImage },
  ];

  if (canonical) {
    meta.push({ property: "og:url", content: canonical });
  }
  if (opts.noIndex) {
    meta.push({ name: "robots", content: "noindex, nofollow" });
  }

  return {
    meta,
    links: canonical ? [{ rel: "canonical", href: canonical }] : [],
  };
}

export function organizationJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "ClothingStore",
      name: siteName,
      url: siteUrl,
      image: absoluteUrl(getMedia("heroEditorial").src),
      description: siteDescription,
      telephone: `+${whatsappNumber}`,
      priceRange: "PKR 6,500 - 10,000",
      sameAs: [instagramUrl],
      address: {
        "@type": "PostalAddress",
        addressCountry: "PK",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: siteName,
      url: siteUrl,
    },
  ];
}

export function productJsonLd(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.details,
    sku: product.id,
    brand: {
      "@type": "Brand",
      name: siteName,
    },
    image: product.images.map((img) => absoluteUrl(img.src)),
    category: product.category,
    offers: {
      "@type": "Offer",
      url: absoluteUrl(`/shop/${product.slug}`),
      priceCurrency: currencyCode,
      price: String(product.price),
      availability: product.inStock
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      hasMerchantReturnPolicy: {
        "@type": "MerchantReturnPolicy",
        applicableCountry: "PK",
        returnPolicyCategory:
          "https://schema.org/MerchantReturnFiniteReturnWindow",
        merchantReturnDays: 7,
        returnMethod: "https://schema.org/ReturnByMail",
      },
      shippingDetails: {
        "@type": "OfferShippingDetails",
        shippingDestination: {
          "@type": "DefinedRegion",
          addressCountry: "PK",
        },
        deliveryTime: {
          "@type": "ShippingDeliveryTime",
          handlingTime: {
            "@type": "QuantitativeValue",
            minValue: 1,
            maxValue: 2,
            unitCode: "DAY",
          },
          transitTime: {
            "@type": "QuantitativeValue",
            minValue: 4,
            maxValue: 5,
            unitCode: "DAY",
          },
        },
      },
    },
  };
}

export function breadcrumbJsonLd(
  items: Array<{ name: string; path: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function faqJsonLd(
  questions: ReadonlyArray<{ title: string; answer: string }>,
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: questions.map((q) => ({
      "@type": "Question",
      name: q.title,
      acceptedAnswer: {
        "@type": "Answer",
        text: q.answer,
      },
    })),
  };
}
