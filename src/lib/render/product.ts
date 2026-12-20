import "server-only";
import { findVariant, productExtra, productJs } from "@/lib/product";
import { money } from "@/lib/shop-money";
import { capturedSection, registerSectionRenderer } from "./registry";

/**
 * Product alternate templates and section re-renders (PRODUCT + CART area):
 *  - `?view=line-item-props`: JSON of the product form's line item properties (cart.js `initCartBundleProps` copies
 *    them onto cart lines: "Final Sale" products) — live: `{"properties":{"Final Sale":"Not eligible…"}}`;
 *  - `?view=price`: the product's price block (theme `price` snippet, large);
 *  - `?section_id=<main>&variant=<id>` (global.js `renderProductInfo` on products without colour swatches, e.g. the
 *    gift card amounts): the main section rendered for that variant. Live (reference/states/gift-card-section-
 *    variants.json) only the selected variant's price, `data-info-price`, `data-gift-card-price-gwp` and
 *    `data-product-variant-id` change from the default render — the same substitutions on the captured section.
 * Without `variant` the main section is the captured one (registry fallback by id).
 */

const handleOf = (path: string) => {
  const m = path.match(/\/products\/([^/?#]+)/);
  if (!m) return null;
  try {
    return decodeURIComponent(m[1]);
  } catch {
    return m[1];
  }
};

registerSectionRenderer(({ type, path }) => {
  if (type !== "view:line-item-props" && type !== "view:price") return null;
  const handle = handleOf(path);
  if (!handle || !productJs(handle)) return null;
  const extra = productExtra(handle);
  if (type === "view:line-item-props") return `\n\n${JSON.stringify({ properties: extra.lineItemProps })}\n`;
  return extra.priceHtml ? `\n\n\n\t${extra.priceHtml}\n\n` : null;
}, "product-cart:views");

registerSectionRenderer(({ type, sectionId, path, searchParams }) => {
  if (type !== "main") return null;
  const variantId = Number(searchParams.get("variant"));
  const handle = handleOf(path);
  if (!variantId || !handle) return null;
  const product = productJs(handle);
  const found = findVariant(variantId);
  if (!product || !found || found.product.id !== product.id) return null;
  const base = capturedSection(path, sectionId, type);
  if (!base) return null;
  const def = product.variants.find((v) => v.available) ?? product.variants[0];
  const chosen = found.variant;
  if (chosen.id === def.id) return base;
  let html = base
    .split(`data-product-variant-id="${def.id}"`)
    .join(`data-product-variant-id="${chosen.id}"`);
  if (chosen.price !== def.price) {
    html = html
      .split(`data-info-price="${def.price}"`)
      .join(`data-info-price="${chosen.price}"`)
      .split(`data-gift-card-price-gwp="${(def.price / 100).toFixed(2)}"`)
      .join(`data-gift-card-price-gwp="${(chosen.price / 100).toFixed(2)}"`)
      .split(`>${money(def.price)}</span>`)
      .join(`>${money(chosen.price)}</span>`);
  }
  return html;
}, "product-cart:variant-section");
