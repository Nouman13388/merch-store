export const siteName = "Red.Line Clothing";
export const siteTagline = "Leather Jackets Across Pakistan";
export const siteDescription =
  "Clean-cut PU leather jackets with quilted lining by Red.Line Clothing. Order online across Pakistan with Cash on Delivery, flat Rs. 250 shipping (free over Rs. 10,000), and 7-day returns.";

export const siteUrl = (
  typeof import.meta !== "undefined" &&
  typeof import.meta.env !== "undefined" &&
  typeof import.meta.env.VITE_SITE_URL === "string" &&
  import.meta.env.VITE_SITE_URL
    ? import.meta.env.VITE_SITE_URL
    : "https://redlineclothing.store"
).replace(/\/$/, "");

export const metaDomainVerification =
  typeof import.meta !== "undefined" &&
  typeof import.meta.env !== "undefined" &&
  typeof import.meta.env.VITE_META_DOMAIN_VERIFICATION === "string"
    ? import.meta.env.VITE_META_DOMAIN_VERIFICATION.trim()
    : "";

export const currencyCode = "PKR";
export const whatsappNumber = "923398256803";
export const whatsappDisplay = "0339 8256803";
export const instagramHandle = "redl.ine354";
export const instagramUrl = `https://instagram.com/${instagramHandle}`;
export const whatsappUrl = (message = "") =>
  `https://wa.me/${whatsappNumber}${message ? `?text=${encodeURIComponent(message)}` : ""}`;

export const DELIVERY_FEE_PKR = 250;
export const FREE_DELIVERY_THRESHOLD_PKR = 10_000;

export function calculateDeliveryFee(netMerchandiseTotal: number): number {
  if (netMerchandiseTotal <= 0) return 0;
  return netMerchandiseTotal >= FREE_DELIVERY_THRESHOLD_PKR ? 0 : DELIVERY_FEE_PKR;
}

export const shippingCopy =
  "4–5 day nationwide delivery · Rs. 250 (Free over Rs. 10,000)";
export const paymentCopy = "Cash on Delivery (COD)";
export const returnsCopy = "7-day returns on faulty or wrong items";
export const materialSummary =
  "Premium PU (faux) leather outer with quilted polyester lining";

export const sizeChartRows = [
  { size: "S", chest: '40"', length: '25.5"', shoulder: '17.5"', sleeve: '24.5"', fit: '36–38" chest' },
  { size: "M", chest: '42"', length: '26.5"', shoulder: '18.5"', sleeve: '25.0"', fit: '38–40" chest' },
  { size: "L", chest: '44"', length: '27.5"', shoulder: '19.5"', sleeve: '25.5"', fit: '40–42" chest' },
  { size: "XL", chest: '46"', length: '28.5"', shoulder: '20.5"', sleeve: '26.0"', fit: '42–44" chest' },
] as const;
