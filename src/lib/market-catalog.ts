import "server-only";
import fs from "node:fs";
import path from "node:path";
import catalog from "@/data/catalog.json";
import { currentMarket, type Market } from "@/lib/market";

/**
 * Per-market prices (src/data/markets/prices/<CC>.json, built by `python -I scripts/markets.py build` from the live
 * product grids of each country, reference/markets/<CC>/cards.json): Pepper's markets have FIXED prices per product
 * (not USD x rate), read from what the storefront renders in that country: `{ productId: [price, compareAt | null] }`
 * in cents of the market currency. The US (default) market keeps the captured data: helpers return null there.
 *
 * 297 of the 300 products have one price for all their variants, so the card price is every variant's price. The
 * three multi-price products (gift card, The Wirefree Custom Pack, Pepper Icons Bundle) get each US variant price
 * scaled by the market / US ratio of their lowest price (documented approximation, see README "Markets").
 */

type Prices = Record<string, [number, number | null]>;
type CatalogProduct = { id: number; handle: string; variants: { id: number; price: number; compareAtPrice: number }[] };

const DIR = path.join(process.cwd(), "src", "data", "markets", "prices");
const cache = new Map<string, Prices>();
const products = catalog as unknown as CatalogProduct[];
const byHandle = new Map(products.map((p) => [p.handle, p]));
const byId = new Map(products.map((p) => [String(p.id), p]));
const byVariant = new Map(products.flatMap((p) => p.variants.map((v) => [String(v.id), p] as const)));

/** Product id of a product id / variant id / handle of the catalogue (null if unknown). */
export function productOfId(id: string | number): string | null {
  const key = String(id);
  const p = byId.get(key) ?? byVariant.get(key) ?? byHandle.get(key);
  return p ? String(p.id) : null;
}

function pricesOf(m: Market): Prices | null {
  if (m.isDefault) return null;
  let hit = cache.get(m.country);
  if (!hit) {
    const file = path.join(DIR, `${m.country}.json`);
    hit = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Prices) : {};
    if (process.env.NODE_ENV === "production") cache.set(m.country, hit);
  }
  return hit;
}

const productIdOf = (product: string | number) => {
  const key = String(product);
  return byId.has(key) ? key : byHandle.get(key) ? String(byHandle.get(key)!.id) : key;
};

/**
 * Market price of a product (by id or handle), cents: `{ price, compareAt }` as its cards show it in that market.
 * Null in the default market, and when the product was not seen in the market's grids.
 */
export function marketProductPrice(product: string | number, m: Market = currentMarket()): { price: number; compareAt: number | null } | null {
  const row = pricesOf(m)?.[productIdOf(product)];
  return row ? { price: row[0], compareAt: row[1] } : null;
}

/** Lowest US price of a product in the captured catalogue (cents). */
function usMinPrice(product: string | number): number | null {
  const p = byId.get(productIdOf(product));
  if (!p?.variants.length) return null;
  return Math.round(Math.min(...p.variants.map((v) => v.price)) * 100);
}

/**
 * A US amount of a product (variant price / compare-at price in cents) -> the market amount. `kind` "compare" maps a
 * compare-at price. Returns `usCents` unchanged in the default market or when the product's market price is unknown.
 */
export function toMarketCents(product: string | number, usCents: number, kind: "price" | "compare" = "price", m: Market = currentMarket()): number {
  if (m.isDefault) return usCents;
  const mp = marketProductPrice(product, m);
  if (!mp) return usCents;
  const min = usMinPrice(product);
  if (kind === "compare") {
    if (mp.compareAt != null) return mp.compareAt;
    return min ? Math.round((usCents * mp.price) / min / 100) * 100 : usCents;
  }
  if (min == null || usCents === min) return mp.price;
  // multi-price product: scale by the market / US ratio of the lowest price, rounded like the market's whole prices
  return Math.round((usCents * mp.price) / min / 100) * 100;
}

/** Whether the market publishes the product (seen in its grids). Always true in the default market. */
export function inMarketCatalogue(product: string | number, m: Market = currentMarket()): boolean {
  const prices = pricesOf(m);
  return !prices || Object.keys(prices).length === 0 || productIdOf(product) in prices;
}
