import "server-only";
import { findVariant, marketPricing } from "@/lib/product";

/**
 * Storefront GraphQL answers synthesized from the catalog (PRODUCT + CART area), for queries whose answer does not
 * depend on data we lack:
 *  - cart.js `getVariantComponents($ids)` (run on every page load with the cart's variants): no Pepper variant is a
 *    Shopify bundle (live answer: `requiresComponents: false`, `components.nodes: []` for bras, packs, custom packs).
 * Returns the JSON text, or null to let the route continue (recorded answers / error).
 */
export function synthesizeStorefront(query: string, variables: unknown): string | null {
  if (!/query getVariantComponents\b/.test(query)) return null;
  const ids = ((variables as { ids?: unknown } | null)?.ids ?? []) as unknown[];
  const amount = (cents: number) => ({ amount: (cents / 100).toFixed(1) });
  const nodes = ids.map((gid) => {
    const id = Number(String(gid).split("/").pop());
    const found = Number.isFinite(id) ? findVariant(id) : null;
    const pricing = found ? marketPricing(found.product, found.variant) : null;
    if (!found || !pricing) return null;
    return {
      id: `gid://shopify/ProductVariant/${id}`,
      requiresComponents: false,
      price: amount(pricing.price),
      compareAtPrice: pricing.compareAt == null ? null : amount(pricing.compareAt),
      product: { title: found.product.title, handle: found.product.handle },
      components: { nodes: [] },
    };
  });
  return JSON.stringify({ data: { nodes }, extensions: { cost: { requestedQueryCost: 17 } } });
}
