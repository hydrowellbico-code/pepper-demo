import type { NextRequest } from "next/server";
import { fixLocalSrcset } from "@/lib/render/images";
import { renderSuggest } from "@/lib/render/search";

/**
 * Shopify predictive search (src/proxy.ts: /search/suggest). The theme's predictive-search.js asks
 * `/search/suggest?q=<q>&resources[limit]=50&section_id=search-drawer` and reads `#predictive-search-results`.
 * Rendered for any query by src/lib/render/search.ts (live answers for the captured queries).
 */
export async function GET(request: NextRequest) {
  const search = new URLSearchParams(request.headers.get("x-shopify-search") ?? request.nextUrl.search);
  const html = renderSuggest(search.get("q") ?? "");
  return new Response(fixLocalSrcset(html), { headers: { "content-type": "text/html; charset=utf-8" } });
}
