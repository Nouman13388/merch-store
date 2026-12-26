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
 * Drop your Red.Line image files into `public/images/` and update ONLY `file`
 * (and dimensions if needed) here—no component or product code changes required.
 */
export const mediaConfig = {
  heroEditorial: {
    file: "editorial.jpg", // e.g. "model-hero.jpg"
    alt: "Model wearing a Red.Line burgundy leather jacket",
    width: 1600,
    height: 2400,
  },
  journalLookbook: {
    file: "lookbook.jpg", // e.g. "racing.jpg"
    alt: "Red.Line leather jacket collection editorial lookbook",
    width: 1600,
    height: 1067,
  },
  burgundyPrimary: {
    file: "overshirt.jpg", // e.g. "burgundy-m1.jpg"
    alt: "Deep burgundy leather jacket with shirt collar and contrast metal zip",
    width: 900,
    height: 1200,
  },
  burgundySecondary: {
    file: "lookbook.jpg", // e.g. "burgundy-w1.jpg"
    alt: "Burgundy leather jacket styled on model",
    width: 1600,
    height: 1067,
  },
  blackPrimary: {
    file: "jacket.jpg", // e.g. "jet-m1.jpg"
    alt: "Black leather jacket with shirt collar, metal zip, and quilted lining",
    width: 900,
    height: 1200,
  },
  blackSecondary: {
    file: "overshirt.jpg", // e.g. "black-2.jpg"
    alt: "Back detail of the black leather jacket",
    width: 900,
    height: 1200,
  },
  forestPrimary: {
    file: "shirt.jpg", // e.g. "forest-m1.jpg"
    alt: "Forest green leather jacket with tonal stitching and metal zip",
    width: 900,
    height: 600,
  },
  espressoPrimary: {
    file: "trouser.jpg", // e.g. "espresso-m1.jpg"
    alt: "Espresso dark brown leather jacket with shirt collar",
    width: 900,
    height: 1350,
  },
  cognacPrimary: {
    file: "knit.jpg", // e.g. "cognac-m1.jpg"
    alt: "Cognac tan brown leather jacket with slanted front pockets",
    width: 900,
    height: 1292,
  },
  classicPrimary: {
    file: "tote.jpg", // e.g. "classic-f.webp"
    alt: "Red.Line Classic red leather bomber jacket with black diagonal band",
    width: 900,
    height: 600,
  },
  nightPrimary: {
    file: "jacket.jpg", // e.g. "night-f.webp"
    alt: "Red.Line Night black leather bomber jacket with red yoke lines",
    width: 900,
    height: 1200,
  },
  triPrimary: {
    file: "jersey.jpg", // e.g. "tri-f.webp"
    alt: "Red.Line Tri-Color black, white, and red V-panel leather bomber jacket",
    width: 900,
    height: 900,
  },
  riderPrimary: {
    file: "linen.jpg", // e.g. "rider-f.webp"
    alt: "Red.Line Rider black leather bomber with orange piping and sleeve lettering",
    width: 900,
    height: 1350,
  },
  stormPrimary: {
    file: "shoes.jpg", // e.g. "storm-f.webp"
    alt: "Red.Line Storm white leather bomber with red and black diagonal slashes",
    width: 900,
    height: 900,
  },
  gridPrimary: {
    file: "objects.jpg", // e.g. "grid-f.webp"
    alt: "Red.Line Grid black leather bomber jacket with chequered racing band",
    width: 900,
    height: 600,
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
