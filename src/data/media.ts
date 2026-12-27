export type MediaAsset = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

type MediaEntry = {
  /** Filename relative to MEDIA_BASE_URL (or an absolute https:// URL). */
  file: string;
  alt: string;
  width: number;
  height: number;
};

/**
 * Single source of truth for where product & editorial images live.
 * To move images to Cloudflare R2 or a CDN later, change only this base URL.
 */
export const MEDIA_BASE_URL = "/images";

/**
 * Fixed logical image keys used across products and pages.
 * All assets are sRGB-normalized, color-calibrated, sharp-YUV WebP files.
 */
export const mediaConfig = {
  // Editorial & Hero
  heroEditorial: {
    file: "model-hero-m.webp",
    alt: "Model wearing the Red.Line Burgundy leather jacket over a black T-shirt",
    width: 833,
    height: 1200,
  },
  heroWide: {
    file: "model-hero.webp",
    alt: "Wide studio portrait of model in the Red.Line Burgundy leather jacket",
    width: 1600,
    height: 770,
  },
  journalLookbook: {
    file: "burgundy-w2.webp",
    alt: "Close-up of the Red.Line Burgundy leather jacket collar and metal zip",
    width: 1200,
    height: 744,
  },
  racingBanner: {
    file: "racing.webp",
    alt: "Red.Line Clothing Racing Collection lookbook banner",
    width: 1600,
    height: 800,
  },

  // Burgundy Leather Jacket (In Stock — 50 pcs)
  burgundyPrimary: {
    file: "burgundy-m1.webp",
    alt: "Burgundy leather jacket with shirt collar and contrast metal zip on model",
    width: 960,
    height: 1200,
  },
  burgundyWomen: {
    file: "burgundy-w1.webp",
    alt: "Burgundy leather jacket styled on female model",
    width: 960,
    height: 1200,
  },
  burgundyCloseup: {
    file: "burgundy-m2.webp",
    alt: "Close-up leather texture and metal zip of the Burgundy leather jacket",
    width: 961,
    height: 1200,
  },
  burgundyCollar: {
    file: "burgundy-w2.webp",
    alt: "Collar and zip detail of the Burgundy leather jacket",
    width: 1200,
    height: 744,
  },

  // Black Leather Jacket (In Stock — 50 pcs)
  blackPrimary: {
    file: "jet-m1.webp",
    alt: "Black leather jacket with shirt collar and metal zip on model",
    width: 960,
    height: 1200,
  },
  blackFront: {
    file: "black-front.webp",
    alt: "Front fit view of the Black leather jacket",
    width: 1200,
    height: 1072,
  },
  blackBack: {
    file: "black-2.webp",
    alt: "Back seam view of the Black leather jacket",
    width: 960,
    height: 1200,
  },
  blackCollarCuff: {
    file: "black-1.webp",
    alt: "Collar, metal zip, and snap-tab cuff detail of the Black leather jacket",
    width: 960,
    height: 1200,
  },
  blackPocket: {
    file: "black-3.webp",
    alt: "Slanted welt pocket, zip, and cuff detail of the Black leather jacket",
    width: 960,
    height: 1200,
  },
  blackShoulder: {
    file: "black-4.webp",
    alt: "Stitched shoulder seam detail of the Black leather jacket",
    width: 960,
    height: 1200,
  },
  blackLining: {
    file: "black-5.webp",
    alt: "Quilted inner lining of the Black leather jacket",
    width: 960,
    height: 1200,
  },

  // Clean Leather Coming Soon
  forestPrimary: {
    file: "forest-m1.webp",
    alt: "Forest green leather jacket with shirt collar and metal zip on model",
    width: 960,
    height: 1200,
  },
  forestCloseup: {
    file: "forest-m2.webp",
    alt: "Close-up view of the Forest green leather jacket",
    width: 961,
    height: 1200,
  },
  espressoPrimary: {
    file: "espresso-m1.webp",
    alt: "Espresso dark brown leather jacket with shirt collar on model",
    width: 960,
    height: 1200,
  },
  espressoCloseup: {
    file: "espresso-m2.webp",
    alt: "Close-up view of the Espresso dark brown leather jacket",
    width: 961,
    height: 1200,
  },
  cognacPrimary: {
    file: "cognac-m1.webp",
    alt: "Cognac tan brown leather jacket with slanted pockets on model",
    width: 960,
    height: 1200,
  },
  cognacCloseup: {
    file: "cognac-m2.webp",
    alt: "Close-up view of the Cognac tan brown leather jacket",
    width: 961,
    height: 1200,
  },

  // Racing Collection (Coming Soon)
  classicFront: {
    file: "classic-f.webp",
    alt: "Red.Line Classic racing leather jacket front view",
    width: 1200,
    height: 1200,
  },
  classicBack: {
    file: "classic-b.webp",
    alt: "Red.Line Classic racing leather jacket back view",
    width: 1200,
    height: 1200,
  },
  nightFront: {
    file: "night-f.webp",
    alt: "Red.Line Night racing leather jacket front view",
    width: 960,
    height: 1200,
  },
  nightBack: {
    file: "night-b.webp",
    alt: "Red.Line Night racing leather jacket back view",
    width: 900,
    height: 1200,
  },
  triFront: {
    file: "tri-f.webp",
    alt: "Red.Line Tri-Color racing leather jacket front view",
    width: 900,
    height: 1200,
  },
  triBack: {
    file: "tri-b.webp",
    alt: "Red.Line Tri-Color racing leather jacket back view",
    width: 799,
    height: 1200,
  },
  riderFront: {
    file: "rider-f.webp",
    alt: "Red.Line Rider racing leather jacket front view",
    width: 736,
    height: 920,
  },
  riderBack: {
    file: "rider-b.webp",
    alt: "Red.Line Rider racing leather jacket back view",
    width: 736,
    height: 920,
  },
  stormFront: {
    file: "storm-f.webp",
    alt: "Red.Line Storm racing leather jacket front view",
    width: 960,
    height: 1200,
  },
  stormBack: {
    file: "storm-b.webp",
    alt: "Red.Line Storm racing leather jacket back view",
    width: 960,
    height: 1200,
  },
  gridFront: {
    file: "grid-f.webp",
    alt: "Red.Line Grid racing leather jacket front view",
    width: 736,
    height: 1097,
  },
  gridBack: {
    file: "grid-b.webp",
    alt: "Red.Line Grid racing leather jacket back view",
    width: 675,
    height: 1200,
  },
} as const satisfies Record<string, MediaEntry>;

export type MediaKey = keyof typeof mediaConfig;

export function mediaUrl(file: string): string {
  if (/^https?:\/\//i.test(file) || file.startsWith("/")) return file;
  return `${MEDIA_BASE_URL.replace(/\/$/, "")}/${file.replace(/^\//, "")}`;
}

export function getMedia(key: MediaKey): MediaAsset {
  const entry = mediaConfig[key];
  return {
    src: mediaUrl(entry.file),
    alt: entry.alt,
    width: entry.width,
    height: entry.height,
  };
}
