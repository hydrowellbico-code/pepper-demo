import { renderDocument } from "@/lib/shell";
import { NOT_FOUND_KEY } from "@/lib/pages";

/**
 * The store's own 404 page (live markup captured as reference/html/404.html) with status 404, like Shopify.
 * src/proxy.ts rewrites every page URL that was not captured here. Rendered as a plain document (not a React
 * not-found boundary, which Next renders client-side in dev, where the original theme scripts would not run).
 */
async function notFound() {
  return new Response(await renderDocument(NOT_FOUND_KEY), {
    status: 404,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

export const GET = notFound;
export const HEAD = notFound;
