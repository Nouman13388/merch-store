import { getMedia } from "./media.ts";
import type { MediaAsset, MediaKey } from "./media.ts";

export type ProductImage = MediaAsset;

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: "Clean Leather" | "Racing";
  price: number;
  compareAtPrice?: number;
  inStock: boolean;
  stockCount?: number;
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
  "Straight cut with a structured shirt collar",
  "Full-length metal zip",
  "Two slanted front welt pockets",
  "Stitched chest and back panel seams",
  "Available in sizes S, M, L, and XL",
];
const racingFeatures = [
  "Full-zip leather bomber with stand collar",
  "Padded rib panels across the shoulders",
  "Two side pockets with ribbed cuffs and hem",
  "Raised RED.LINE embroidery and gauge emblem",
  "Available in sizes S, M, L, and XL",
];

type ProductSeed = {
  id: string;
  slug: string;
  name: string;
  category: Product["category"];
  price: number;
  compareAtPrice: number;
  inStock: boolean;
  stockCount?: number;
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
    price: 6500,
    compareAtPrice: 10000,
    inStock: true,
    stockCount: 50,
    colors: ["Burgundy"],
    colorTags: ["Burgundy", "Brown"],
    media: [
      "burgundyPrimary",
      "burgundyWomen",
      "burgundyCloseup",
      "burgundyCollar",
    ],
    subtitle: "Deep burgundy finish with contrast metal zip",
    details:
      "Deep burgundy leather jacket with a clean shirt collar, contrast metal zip, straight hem and cuffs, and two slanted front pockets.",
    features: cleanFeatures,
  },
  {
    id: "rl-black",
    slug: "black-leather-jacket",
    name: "Black Leather Jacket",
    category: "Clean Leather",
    price: 6500,
    compareAtPrice: 10000,
    inStock: true,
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
    subtitle: "Quilted inner lining and snap-tab cuffs",
    details:
      "Jet black leather jacket with a shirt collar, full-length metal zip, snap tabs at the cuffs, two slanted welt pockets, and a quilted inner lining.",
    features: [
      "Structured shirt collar with full-length metal zip",
      "Snap tabs at the cuffs",
      "Two slanted front welt pockets",
      "Quilted inner lining for warmth",
      "Available in sizes S, M, L, and XL",
    ],
  },
  {
    id: "rl-forest",
    slug: "forest-green-leather-jacket",
    name: "Forest Green Leather Jacket",
    category: "Clean Leather",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Green"],
    media: ["forestPrimary", "forestCloseup"],
    subtitle: "Dark green leather with tonal stitching",
    details:
      "Clean dark green leather jacket with a shirt collar, full-length metal zip, and tonal panel stitching.",
    features: cleanFeatures,
  },
  {
    id: "rl-espresso",
    slug: "espresso-leather-jacket",
    name: "Espresso Leather Jacket",
    category: "Clean Leather",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Brown"],
    media: ["espressoPrimary", "espressoCloseup"],
    subtitle: "Rich dark brown silhouette with metal zip",
    details:
      "Clean dark brown espresso leather jacket with a shirt collar, metal zip, and tonal stitching.",
    features: cleanFeatures,
  },
  {
    id: "rl-cognac",
    slug: "cognac-leather-jacket",
    name: "Cognac Leather Jacket",
    category: "Clean Leather",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Cognac"],
    colorTags: ["Cognac", "Brown"],
    media: ["cognacPrimary", "cognacCloseup"],
    subtitle: "Warm tan brown leather with slanted pockets",
    details:
      "Clean tan brown cognac leather jacket with a shirt collar, metal zip, and tonal stitching.",
    features: cleanFeatures,
  },
  {
    id: "rl-classic",
    slug: "redline-classic-leather-jacket",
    name: "Red.Line Classic Leather Jacket",
    category: "Racing",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Red"],
    colorTags: ["Red", "Black"],
    media: ["classicFront", "classicBack"],
    subtitle: "Diagonal racing band & white chest piping",
    details:
      "Red leather bomber with a black diagonal band, white piping, gauge emblem on the back, and Red.Line embroidery across the chest.",
    features: racingFeatures,
  },
  {
    id: "rl-night",
    slug: "redline-night-leather-jacket",
    name: "Red.Line Night Leather Jacket",
    category: "Racing",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Black"],
    colorTags: ["Black", "Red"],
    media: ["nightFront", "nightBack"],
    subtitle: "Black bomber with red yoke lines",
    details:
      "Black leather bomber featuring a red yoke, contrast stripe piping, and a large Red.Line gauge emblem across the back.",
    features: racingFeatures,
  },
  {
    id: "rl-tri",
    slug: "redline-tri-color-leather-jacket",
    name: "Red.Line Tri-Color Leather Jacket",
    category: "Racing",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Red"],
    colorTags: ["Red", "White", "Black"],
    media: ["triFront", "triBack"],
    subtitle: "Three-tone V-panel motorsport cut",
    details:
      "Black, white, and red panels cut in a sharp V front and back, with RED.LINE lettering across the white panel.",
    features: racingFeatures,
  },
  {
    id: "rl-rider",
    slug: "redline-rider-leather-jacket",
    name: "Red.Line Rider Leather Jacket",
    category: "Racing",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Black"],
    media: ["riderFront", "riderBack"],
    subtitle: "Contrast V piping & sleeve embroidery",
    details:
      "Black leather bomber with contrast orange V piping, gauge emblem on the back, and Red.Line embroidered down both sleeves.",
    features: racingFeatures,
  },
  {
    id: "rl-storm",
    slug: "redline-storm-leather-jacket",
    name: "Red.Line Storm Leather Jacket",
    category: "Racing",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["White"],
    colorTags: ["White", "Red"],
    media: ["stormFront", "stormBack"],
    subtitle: "White bomber with red & black diagonal slashes",
    details:
      "White leather bomber with red and black diagonal slashes at the hem, red piping, and black ribbed trims.",
    features: racingFeatures,
  },
  {
    id: "rl-grid",
    slug: "redline-grid-leather-jacket",
    name: "Red.Line Grid Leather Jacket",
    category: "Racing",
    price: 7999,
    compareAtPrice: 10000,
    inStock: false,
    colors: ["Black"],
    colorTags: ["Black", "White"],
    media: ["gridFront", "gridBack"],
    subtitle: "Chequered racing band edged in red",
    details:
      "Black leather bomber featuring a chequered racing band wrapped around the body and edged in signature Red.Line crimson.",
    features: racingFeatures,
  },
];

export const products: Product[] = catalog.map((item) => ({
  id: item.id,
  slug: item.slug,
  name: item.name,
  category: item.category,
  price: item.price,
  compareAtPrice: item.compareAtPrice,
  inStock: item.inStock,
  stockCount: item.stockCount,
  colors: item.colors,
  colorTags: item.colorTags ?? item.colors,
  sizes,
  images: item.media.map(getMedia),
  badges: [item.inStock ? "In stock" : "Coming soon"],
  subtitle: item.subtitle,
  details: item.details,
  features: item.features,
}));

export const findProduct = (id: string) =>
  products.find((product) => product.id === id);

export const findProductBySlug = (slug: string) =>
  products.find((product) => product.slug === slug);
