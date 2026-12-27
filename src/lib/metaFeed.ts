import {
  currencyCode,
  DELIVERY_FEE_PKR,
  FREE_DELIVERY_THRESHOLD_PKR,
  siteName,
  siteUrl,
} from "../data/site.ts";
import type { Product } from "../data/products.ts";

function escXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function absoluteAssetUrl(src: string): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${siteUrl}${src.startsWith("/") ? src : `/${src}`}`;
}

/**
 * Generates an RSS 2.0 XML catalog feed formatted for Meta Commerce Manager
 * (Facebook & Instagram Advantage+ Catalog / Dynamic Retargeting Ads).
 * `g:id` matches `content_ids` in Pixel and CAPI events 1:1.
 */
export function buildMetaCatalogXml(products: readonly Product[]): string {
  const items = products
    .map((p) => {
      const hasSale =
        typeof p.compareAtPrice === "number" && p.compareAtPrice > p.price;
      const regularPrice = hasSale ? p.compareAtPrice! : p.price;
      const shippingPrice =
        p.price >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : DELIVERY_FEE_PKR;
      const primaryImage = p.images[0]
        ? absoluteAssetUrl(p.images[0].src)
        : "";
      const extraImages = p.images
        .slice(1, 5)
        .map(
          (img) =>
            `      <g:additional_image_link>${escXml(absoluteAssetUrl(img.src))}</g:additional_image_link>`,
        )
        .join("\n");

      return `    <item>
      <g:id>${escXml(p.id)}</g:id>
      <g:title>${escXml(p.name)}</g:title>
      <g:description>${escXml(p.details)}</g:description>
      <g:link>${escXml(`${siteUrl}/shop/${p.slug}`)}</g:link>
      <g:image_link>${escXml(primaryImage)}</g:image_link>
${extraImages ? `${extraImages}\n` : ""}      <g:brand>${escXml(siteName)}</g:brand>
      <g:condition>new</g:condition>
      <g:availability>${p.inStock && p.stockCount > 0 ? "in stock" : "out of stock"}</g:availability>
      <g:inventory>${Math.max(0, p.stockCount)}</g:inventory>
      <g:price>${regularPrice} ${currencyCode}</g:price>
${hasSale ? `      <g:sale_price>${p.price} ${currencyCode}</g:sale_price>\n` : ""}      <g:color>${escXml(p.colors[0] || "Black")}</g:color>
      <g:material>PU Leather / Quilted Polyester Lining</g:material>
      <g:google_product_category>Apparel &amp; Accessories &gt; Clothing &gt; Outerwear &gt; Coats &amp; Jackets</g:google_product_category>
      <g:product_type>${escXml(p.category)}</g:product_type>
      <g:shipping>
        <g:country>PK</g:country>
        <g:service>Cash on Delivery</g:service>
        <g:price>${shippingPrice} ${currencyCode}</g:price>
      </g:shipping>
    </item>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<rss xmlns:g="http://base.google.com/ns/1.0" version="2.0">
  <channel>
    <title>${escXml(siteName)} Catalog</title>
    <link>${escXml(siteUrl)}</link>
    <description>Active leather jacket catalog synced live from D1 for Meta Commerce Manager.</description>
${items}
  </channel>
</rss>
`;
}
