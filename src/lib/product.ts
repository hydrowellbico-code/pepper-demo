import "server-only";
import fs from "node:fs";
import path from "node:path";
import catalogJson from "@/data/catalog.json";
import extraJson from "@/data/product-extra.json";
import { toMarketCents } from "@/lib/market-catalog";

/**
 * Product data of the local storefront (PRODUCT + CART area).
 *
 * - `productJs(handle)`: the `/products/<handle>.js` payload (src/data/product-js, built by
 *   scripts/product-cart/build_product_data.py: the live payload when captured, else synthesized exactly like Shopify
 *   from products.json + the page's `variants-json` + gallery media ids). Prices in cents of the default market (USD).
 * - `findVariant(id)`: variant + product for the cart.
 *
 * MARKETS: prices / availability of a market are applied through `marketPricing()` below (single hook — the markets
 * area can make it market-aware; default market = the captured USD prices).
 */

export type JsImage = {
  id: number;
  product_id: number;
  position: number;
  created_at: string;
  updated_at: string;
  alt: string | null;
  width: number;
  height: number;
  src: string;
  variant_ids: number[];
};

export type JsVariant = {
  id: number;
  title: string;
  option1: string | null;
  option2: string | null;
  option3: string | null;
  sku: string | null;
  requires_shipping: boolean;
  taxable: boolean;
  featured_image: JsImage | null;
  available: boolean;
  name: string;
  public_title: string | null;
  options: string[];
  price: number;
  weight: number;
  compare_at_price: number | null;
  inventory_management: string | null;
  barcode: string | null;
  quantity_rule: { min: number; max: number | null; increment: number };
  quantity_price_breaks: unknown[];
  requires_selling_plan: boolean;
  selling_plan_allocations: unknown[];
};

export type JsMedia = {
  alt: string | null;
  id: number;
  position: number;
  preview_image: { aspect_ratio: number; height: number; width: number; src: string };
  aspect_ratio: number;
  height: number;
  media_type: string;
  src: string;
  width: number;
};

export type ProductJs = {
  id: number;
  title: string;
  handle: string;
  description: string;
  published_at: string;
  created_at: string;
  vendor: string;
  type: string;
  tags: string[];
  price: number;
  price_min: number;
  price_max: number;
  available: boolean;
  price_varies: boolean;
  compare_at_price: number | null;
  compare_at_price_min: number;
  compare_at_price_max: number;
  compare_at_price_varies: boolean;
  variants: JsVariant[];
  images: string[];
  featured_image: string | null;
  options: { name: string; position: number; values: string[] }[];
  url: string;
  media: JsMedia[];
  requires_selling_plan: boolean;
  selling_plan_groups: unknown[];
};

export type ProductExtra = {
  /** `.line-item-properties` inputs of the product form (`?view=line-item-props`). */
  lineItemProps: Record<string, string>;
  /** Price block of the product form (`?view=price`), null when the product has no form. */
  priceHtml: string | null;
  /** Judge.me preview badge of the product page. */
  rating: { average: string; count: number } | null;
};

type CatalogVariant = { id: number };
type CatalogProduct = { id: number; handle: string; variants: CatalogVariant[] };

const DIR = path.join(process.cwd(), "src", "data", "product-js");
const catalog = catalogJson as unknown as CatalogProduct[];
const extras = extraJson as unknown as Record<string, ProductExtra>;

const handleByVariant = new Map<number, string>();
const handleById = new Map<number, string>();
for (const p of catalog) {
  handleById.set(p.id, p.handle);
  for (const v of p.variants) handleByVariant.set(v.id, p.handle);
}

export const allHandles = (): string[] => catalog.map((p) => p.handle);

const cache = new Map<string, ProductJs | null>();

/** Raw `/products/<handle>.js` payload (default market). */
export function productJs(handle: string): ProductJs | null {
  if (!cache.has(handle)) {
    const file = path.join(DIR, `${handle}.json`);
    let data: ProductJs | null = null;
    if (/^[\w%.-]+$/.test(handle) && fs.existsSync(file)) data = JSON.parse(fs.readFileSync(file, "utf8")) as ProductJs;
    cache.set(handle, data);
  }
  return cache.get(handle) ?? null;
}

export const productById = (id: number) => {
  const handle = handleById.get(id);
  return handle ? productJs(handle) : null;
};

export function findVariant(id: number): { product: ProductJs; variant: JsVariant } | null {
  const handle = handleByVariant.get(id);
  const product = handle ? productJs(handle) : null;
  const variant = product?.variants.find((v) => v.id === id);
  return product && variant ? { product, variant } : null;
}

export const productExtra = (handle: string): ProductExtra =>
  extras[handle] ?? { lineItemProps: {}, priceHtml: null, rating: null };

/**
 * MARKETS hook: price / compare-at (cents of the market currency) and availability of a variant in the current
 * market. Default market: the captured USD values. Null when the market does not sell the product.
 */
export function marketPricing(product: ProductJs, variant: JsVariant): { price: number; compareAt: number | null; available: boolean } | null {
  // MARKETS: Pepper's market prices are fixed per product (src/lib/market-catalog.ts); US = the captured values
  const compare = variant.compare_at_price;
  return {
    price: toMarketCents(product.id, variant.price),
    compareAt: compare ? toMarketCents(product.id, compare, "compare") : compare,
    available: variant.available,
  };
}

/** `/products/<handle>.js` for the current market (prices replaced through `marketPricing`). */
export function productJsForMarket(handle: string): ProductJs | null {
  const product = productJs(handle);
  if (!product) return null;
  const variants = product.variants.flatMap((v) => {
    const p = marketPricing(product, v);
    return p ? [{ ...v, price: p.price, compare_at_price: p.compareAt, available: p.available }] : [];
  });
  if (!variants.length) return null;
  const prices = variants.map((v) => v.price);
  const compares = variants.map((v) => v.compare_at_price ?? 0);
  return {
    ...product,
    price: Math.min(...prices),
    price_min: Math.min(...prices),
    price_max: Math.max(...prices),
    available: variants.some((v) => v.available),
    price_varies: Math.min(...prices) !== Math.max(...prices),
    compare_at_price: product.compare_at_price == null ? null : Math.min(...compares),
    compare_at_price_min: Math.min(...compares),
    compare_at_price_max: Math.max(...compares),
    compare_at_price_varies: Math.min(...compares) !== Math.max(...compares),
    variants,
  };
}

/** Image URL as the theme prints it in sections (`//www.wearpepper.com/cdn/shop/files/x.jpg?v=1&width=150`): local copy. */
export function localImage(src: string | null | undefined): string | null {
  if (!src) return null;
  const m = src.match(/\/s\/files\/(?:\d+\/)+(files|products)\/([^?#]+)/) ?? src.match(/\/cdn\/shop\/(files|products)\/([^?#]+)/);
  if (!m) return src;
  return `/cdn/shop/${m[1]}/${m[2]}`;
}
