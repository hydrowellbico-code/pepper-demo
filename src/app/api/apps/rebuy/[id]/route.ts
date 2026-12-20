import type { NextRequest } from "next/server";
import rebuyJson from "@/data/apps/rebuy.json";
import urlRules from "@/data/apps/rebuy-url-rules.json";
import { enterMarketFrom } from "@/lib/market";
import { productJs, marketPricing } from "@/lib/product";
import { moneyFull } from "@/lib/shop-money";

/**
 * Local answers of the Rebuy widgets (public/js/pepper-apps.js renders them like the Rebuy runtime):
 * GET /api/apps/rebuy/<widget id>?shopify_product_ids=1,2 -> { products: [...] }, the recommendation lists the live
 * widgets returned for each product (scripts/product-cart/capture_rebuy.py). Widgets:
 *   284944 "Goes Great With" (PDP form), 305870 "More to Love", 32619 (PDP bottom), 280842 cart drawer "You Might Also Like".
 * Prices are the current market's (catalog), formatted like Rebuy (`| money`).
 */
type RebuyVariant = {
  id: number;
  title: string;
  price: string;
  compare_at_price: string | null;
  inventory_quantity: number | null;
  inventory_policy: string | null;
  inventory_management: string | null;
  image: { src: string; alt: string } | null;
};
type RebuyProduct = { id: number; handle: string; title: string; tags: string; image: string | null; alt: string; options: { name: string; values: string[] }[]; variants: RebuyVariant[] };
const data = rebuyJson as unknown as { widgets: Record<string, Record<string, string[]>>; products: Record<string, RebuyProduct> };

/** Product data as Rebuy returns it: captured, else built from the catalog (`/products/<h>.js` data). */
function productOf(handle: string): RebuyProduct | null {
  if (data.products[handle]) return data.products[handle];
  const js = productJs(handle);
  if (!js) return null;
  const media = js.media[0];
  return {
    id: js.id,
    handle: js.handle,
    title: js.title,
    tags: js.tags.join(", "),
    image: media ? media.src : null,
    alt: media?.alt ?? js.title,
    options: js.options.map((o) => ({ name: o.name, values: o.values })),
    variants: js.variants.map((v) => ({
      id: v.id,
      title: v.title,
      price: (v.price / 100).toFixed(2),
      compare_at_price: v.compare_at_price ? (v.compare_at_price / 100).toFixed(2) : null,
      inventory_quantity: null,
      inventory_policy: null,
      inventory_management: v.inventory_management,
      image: null,
    })),
  };
}

const LIMITS: Record<string, number> = { "284944": 4, "305870": 8, "32619": 8, "280842": 4 };

export async function GET(request: NextRequest, { params }: RouteContext<"/api/apps/rebuy/[id]">) {
  enterMarketFrom(request.headers);
  const { id } = await params;
  // the cart widget (280842) recommends from the same data as the PDP widget 32619 for the cart's products (live: a
  // Classic All You Bra Buff cart shows Lift Up Bra, MVP Multiway Strapless Bra, Limitless Wirefree Scoop Bra…)
  const lists = data.widgets[id === "280842" ? "32619" : id];
  if (!lists) return Response.json({ products: [] }, { status: 404 });
  const ids = (request.nextUrl.searchParams.get("shopify_product_ids") ?? "").split(",").filter(Boolean);
  const exclude = new Set((request.nextUrl.searchParams.get("exclude_product_ids") ?? "").split(",").filter(Boolean));
  const handles: string[] = [];
  // Recently Viewed (32619): the products the visitor viewed (newest first, the current one excluded) come first, then
  // the widget's list for a new visitor (live: after viewing the Cheeky String Bikini, the Classic All You Bra page
  // shows Cheeky String Bikini Black, Lift Up Bra Buff, MVP Multiway Strapless Bra Buff…)
  if (id === "32619") {
    for (const h of (request.nextUrl.searchParams.get("viewed") ?? "").split(",").filter(Boolean)) {
      if (!handles.includes(h) && productOf(h)) handles.push(h);
    }
  }
  // URL rules of the data source (live: on /pages/lift-up-bra-page widget 284944 shows the top sellers under the title
  // "You Might Also Like"; scripts/build_rebuy_url_rules.py)
  const pageUrl = request.nextUrl.searchParams.get("url") ?? "";
  const urlRule = urlRules.find((r) => r.widget === id && pageUrl.includes(r.urlContains));
  if (urlRule) handles.push(...urlRule.handles);
  else for (const pid of ids) for (const h of lists[pid] ?? []) if (!handles.includes(h)) handles.push(h);
  const products = handles
    .map((h) => productOf(h))
    .filter((p): p is RebuyProduct => !!p && !exclude.has(String(p.id)))
    .slice(0, LIMITS[id] ?? 8)
    .map((p) => {
      const js = productJs(p.handle);
      const variants = p.variants.map((v) => {
        const own = js?.variants.find((x) => x.id === v.id);
        const pricing = js && own ? marketPricing(js, own) : null;
        const price = pricing ? pricing.price : Math.round(Number(v.price) * 100);
        const compare = pricing ? pricing.compareAt : v.compare_at_price ? Math.round(Number(v.compare_at_price) * 100) : null;
        const available = own ? own.available : !(v.inventory_management === "shopify" && v.inventory_policy === "deny" && (v.inventory_quantity ?? 0) <= 0);
        return { id: v.id, title: v.title, image: v.image, price, compareAt: compare, priceHtml: moneyFull(price), compareHtml: compare && compare > price ? moneyFull(compare) : null, available };
      });
      return { id: p.id, handle: p.handle, title: p.title, tags: p.tags, image: p.image, alt: p.alt, options: p.options, variants };
    });
  return Response.json(urlRule?.title ? { products, title: urlRule.title } : { products }, { headers: { "cache-control": "no-store" } });
}
