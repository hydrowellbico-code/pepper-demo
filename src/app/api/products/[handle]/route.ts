import type { NextRequest } from "next/server";
import { productJsForMarket } from "@/lib/product";
import { enterMarketFrom } from "@/lib/market";

/**
 * `/products/<handle>.js` (src/proxy.ts): Shopify's product JSON (`text/javascript`), prices in cents of the market
 * currency (src/lib/product.ts: live payload when captured, else synthesized from the catalog). 404 like Shopify.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/api/products/[handle]">) {
  enterMarketFrom(request.headers);
  const { handle } = await params;
  let decoded = handle;
  try {
    decoded = decodeURIComponent(handle);
  } catch {
    // keep the raw handle
  }
  const product = productJsForMarket(decoded);
  if (!product) {
    return new Response(JSON.stringify({ status: 404, message: "Not Found", description: "Not Found" }), {
      status: 404,
      headers: { "content-type": "application/json; charset=utf-8" },
    });
  }
  return new Response(JSON.stringify(product), { headers: { "content-type": "text/javascript; charset=utf-8" } });
}
