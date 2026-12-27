export const siteName = "Red.Line Clothing";
export const siteTagline = "Leather Jackets Across Pakistan";
export const siteDescription =
  "Clean-cut and motorsport-inspired leather jackets by Red.Line Clothing. Order online across Pakistan with Cash on Delivery and 7-day returns.";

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

export const shippingCopy = "Delivery in 4 to 5 days across Pakistan";
export const paymentCopy = "Cash on Delivery (COD)";
export const returnsCopy = "7-day returns on faulty or wrong items";
