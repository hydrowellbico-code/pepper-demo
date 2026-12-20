import "server-only";
import { marketFor } from "@/lib/market";
import { productOfId, toMarketCents } from "@/lib/market-catalog";

/**
 * MARKETS, Storefront GraphQL (constants.js `getStorefrontCollection` / `getStorefrontBundleProduct`, colour swatches):
 * the theme asks `query @inContext(country:<Shopify.country>)`. Recorded answers exist for the US market; for another
 * market the US answer of the same query is served with that market's fixed prices (`price.amount` /
 * `compareAtPrice.amount` of every variant, src/lib/market-catalog.ts). `read(query)` returns a recorded answer.
 */
export function storefrontForMarket(query: string, read: (query: string) => string | null): string | null {
  const m = query.match(/@inContext\(\s*country:\s*([A-Z]{2})\s*\)/);
  if (!m || m[1] === "US") return null;
  const market = marketFor(m[1]);
  const usQuery = query.replace(m[0], m[0].replace(m[1], "US"));
  const us = read(usQuery);
  if (!us || market.isDefault) return us;
  const data = JSON.parse(us) as unknown;
  const amount = (cents: number) => (cents % 100 === 0 ? `${cents / 100}.0` : (cents / 100).toFixed(2).replace(/0$/, ""));
  const walk = (node: unknown, product: string | null) => {
    if (Array.isArray(node)) {
      for (const n of node) walk(n, product);
      return;
    }
    if (!node || typeof node !== "object") return;
    const o = node as Record<string, unknown>;
    const gid = typeof o.id === "string" ? o.id.match(/\/(?:Product|ProductVariant)\/(\d+)$/)?.[1] : undefined;
    const owner = (gid && productOfId(gid)) || product;
    for (const [k, v] of Object.entries(o)) {
      if ((k === "price" || k === "compareAtPrice") && owner && v && typeof v === "object" && "amount" in v) {
        const money = v as { amount: string; currencyCode?: string };
        const us = Math.round(Number(money.amount) * 100);
        if (us > 0) money.amount = amount(toMarketCents(owner, us, k === "price" ? "price" : "compare", market));
        if (money.currencyCode) money.currencyCode = market.info.currency;
      } else walk(v, owner);
    }
  };
  walk(data, null);
  return JSON.stringify(data);
}
