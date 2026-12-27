import { getMedia } from "./media.ts";
import type { MediaAsset, MediaKey } from "./media.ts";

export type ProductImage = MediaAsset;

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: "Clean Leather" | "Racing";
  defaultStatus?: "active" | "draft";
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
  stockCount: number;
  colors: string[];
  colorTags: string[];
  sizes: string[];
  images: ProductImage[];
  badges: string[];
  subtitle: string;
  details: string;
  features: string[];
};

export const editorialImage: ProductImage = getMedia("heroEditorial");
export const journalImage: ProductImage = getMedia("journalLookbook");

const sizes = ["S", "M", "L", "XL"];
const cleanFeatures = [
  "Premium PU (faux) leather outer with smooth matte finish",
  "Quilted polyester inner lining for everyday warmth",
  "Straight cut with structured shirt collar & full metal zip",
  "Two slanted front welt pockets & stitched panel seams",
  "Available in sizes S, M, L, and XL (see size chart below)",
];
const racingFeatures = [
  "Premium PU (faux) leather bomber with stand collar",
  "Quilted polyester inner lining with ribbed cuffs and hem",
  "Motorsport-inspired colour blocking & contrast piping",
  "Two side pockets with full-length front zipper",
  "Available in sizes S, M, L, and XL",
];

type ProductSeed = {
  id: string;
  slug: string;
  name: string;
  category: Product["category"];
  defaultStatus: "active" | "draft";
  price: number;
  compareAtPrice: number;
  stockCount: number;
  colors: string[];
  colorTags?: string[];
  media: MediaKey[];
  subtitle: string;
  details: string;
  features: string[];
};

const catalog: ProductSeed[] = [
  {
    id: "rl-burgundy",
    slug: "burgundy-leather-jacket",
    name: "Burgundy Leather Jacket",
    category: "Clean Leather",
    defaultStatus: "active",
    price: 6500,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Burgundy"],
    colorTags: ["Burgundy", "Brown"],
    media: [
      "burgundyPrimary",
      "burgundyWomen",
      "burgundyCloseup",
      "burgundyCollar",
    ],
    subtitle: "Deep burgundy PU leather with quilted lining & metal zip",
    details:
      "Deep burgundy premium PU (faux) leather jacket finished with a quilted polyester lining, structured shirt collar, contrast metal zip, straight hem and cuffs, and two slanted front pockets.",
    features: cleanFeatures,
  },
  {
    id: "rl-black",
    slug: "black-leather-jacket",
    name: "Black Leather Jacket",
    category: "Clean Leather",
    defaultStatus: "active",
    price: 6500,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Black"],
    media: [
      "blackPrimary",
      "blackBack",
      "blackCollarCuff",
      "blackPocket",
      "blackShoulder",
      "blackLining",
    ],
    subtitle: "Jet black PU leather with quilted lining & snap-tab cuffs",
    details:
      "Jet black premium PU (faux) leather jacket featuring a structured shirt collar, full-length metal zip, snap tabs at the cuffs, two slanted welt pockets, and a warm quilted polyester inner lining.",
    features: [
      "Premium PU (faux) leather outer with smooth matte finish",
      "Quilted polyester inner lining for everyday warmth",
      "Structured shirt collar with full-length metal zip",
      "Snap tabs at the cuffs & two slanted front welt pockets",
      "Available in sizes S, M, L, and XL (see size chart below)",
    ],
  },
  {
    id: "rl-forest",
    slug: "forest-green-leather-jacket",
    name: "Forest Green Leather Jacket",
    category: "Clean Leather",
    defaultStatus: "active",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Green"],
    media: ["forestPrimary", "forestCloseup"],
    subtitle: "Dark green PU leather with quilted lining & tonal stitching",
    details:
      "Clean dark green premium PU (faux) leather jacket with a quilted polyester lining, structured shirt collar, full-length metal zip, and tonal panel stitching.",
    features: cleanFeatures,
  },
  {
    id: "rl-espresso",
    slug: "espresso-leather-jacket",
    name: "Espresso Leather Jacket",
    category: "Clean Leather",
    defaultStatus: "active",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Brown"],
    media: ["espressoPrimary", "espressoCloseup"],
    subtitle: "Rich dark brown PU leather with quilted lining & metal zip",
    details:
      "Clean dark brown espresso premium PU (faux) leather jacket with a quilted polyester lining, structured shirt collar, metal zip, and tonal stitching.",
    features: cleanFeatures,
  },
  {
    id: "rl-cognac",
    slug: "cognac-leather-jacket",
    name: "Cognac Leather Jacket",
    category: "Clean Leather",
    defaultStatus: "active",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Cognac"],
    colorTags: ["Cognac", "Brown"],
    media: ["cognacPrimary", "cognacCloseup"],
    subtitle: "Warm tan PU leather with quilted lining & slanted pockets",
    details:
      "Clean tan brown cognac premium PU (faux) leather jacket with a quilted polyester lining, structured shirt collar, metal zip, and tonal stitching.",
    features: cleanFeatures,
  },
  {
    id: "rl-classic",
    slug: "redline-classic-leather-jacket",
    name: "Black Piping Racing Bomber",
    category: "Racing",
    defaultStatus: "draft",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Black"],
    colorTags: ["Black", "White"],
    media: ["classicFront", "classicBack"],
    subtitle: "Black racing bomber with contrast white chest piping",
    details:
      "Black motorsport-inspired bomber with contrast white piping across the chest and back, stand collar, full front zipper, and quilted polyester lining.",
    features: racingFeatures,
  },
  {
    id: "rl-night",
    slug: "redline-night-leather-jacket",
    name: "Red.Line Night Racing Jacket",
    category: "Racing",
    defaultStatus: "draft",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Black"],
    colorTags: ["Black", "Red"],
    media: ["nightFront", "nightBack"],
    subtitle: "Black bomber with red chest band & white piping",
    details:
      "Black racing bomber featuring a bold crimson chest band, contrast white piping, stand collar, and quilted polyester lining.",
    features: racingFeatures,
  },
  {
    id: "rl-tri",
    slug: "redline-tri-color-leather-jacket",
    name: "Red.Line Crimson Racing Jacket",
    category: "Racing",
    defaultStatus: "draft",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Red"],
    colorTags: ["Red", "Black", "White"],
    media: ["triFront", "triBack"],
    subtitle: "Crimson red racing bomber with black & white trim",
    details:
      "Crimson red motorsport bomber with black chest trim, white shoulder piping, stand collar, and quilted polyester lining.",
    features: racingFeatures,
  },
  {
    id: "rl-rider",
    slug: "redline-rider-leather-jacket",
    name: "Red.Line Rider Racing Jacket",
    category: "Racing",
    defaultStatus: "draft",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Black"],
    colorTags: ["Black"],
    media: ["riderFront", "riderBack"],
    subtitle: "Black bomber with contrast gold stitching",
    details:
      "Black racing bomber with contrast yellow-gold sleeve and chest detailing, stand collar, and quilted polyester lining.",
    features: racingFeatures,
  },
  {
    id: "rl-storm",
    slug: "redline-storm-leather-jacket",
    name: "Red.Line Tri-Tone Racing Jacket",
    category: "Racing",
    defaultStatus: "draft",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["White"],
    colorTags: ["White", "Red", "Black"],
    media: ["stormFront", "stormBack"],
    subtitle: "White, red & black colour-blocked racing bomber",
    details:
      "Three-tone white, red, and black colour-blocked racing bomber with stand collar, ribbed trims, and quilted polyester lining.",
    features: racingFeatures,
  },
  {
    id: "rl-grid",
    slug: "redline-grid-leather-jacket",
    name: "Pink & White Racing Jacket",
    category: "Racing",
    defaultStatus: "draft",
    price: 7999,
    compareAtPrice: 10000,
    stockCount: 50,
    colors: ["Pink"],
    colorTags: ["Pink", "White"],
    media: ["gridFront", "gridBack"],
    subtitle: "Pastel pink racing bomber with white chest stripe",
    details:
      "Pastel pink motorsport bomber with a bold white chest stripe, contrast black piping, stand collar, and quilted polyester lining.",
    features: racingFeatures,
  },
];

export const products: Product[] = catalog.map((item) => ({
  id: item.id,
  slug: item.slug,
  name: item.name,
  category: item.category,
  defaultStatus: item.defaultStatus,
  price: item.price,
  compareAtPrice: item.compareAtPrice,
  inStock: item.stockCount > 0,
  stockCount: item.stockCount,
  colors: item.colors,
  colorTags: item.colorTags ?? item.colors,
  sizes,
  images: item.media.map(getMedia),
  badges: item.stockCount > 0 ? [] : ["Out of stock"],
  subtitle: item.subtitle,
  details: item.details,
  features: item.features,
}));

export const activeSeedProducts: Product[] = products.filter(
  (p) => p.defaultStatus !== "draft",
);

export const findProduct = (id: string) =>
  products.find((product) => product.id === id);

export const findProductBySlug = (slug: string) =>
  products.find((product) => product.slug === slug);
