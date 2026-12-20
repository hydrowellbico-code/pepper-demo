import type { NextRequest } from "next/server";
import { renderSection } from "@/lib/render/registry";
import { fixLocalSrcset } from "@/lib/render/images";
import "@/lib/render";
import { enterMarketFrom } from "@/lib/market";

/**
 * Shopify Section Rendering API (src/proxy.ts rewrites any page URL carrying ?section_id= / ?sections= / ?view= here):
 *   <path>?section_id=<id>   -> the section's HTML (404 if unknown, like Shopify)
 *   <path>?sections=<a>,<b>  -> JSON { "<a>": html, "<b>": html } (null for unknown sections, like Shopify)
 *   <path>?view=<name>       -> alternate template, asked as section type "view:<name>" (404 until an area renders it)
 * Renderers are registered per area (src/lib/render/*.ts); unregistered sections fall back to the captured markup.
 */
export async function GET(request: NextRequest) {
  enterMarketFrom(request.headers); // MARKETS: sections render in the request's market
  const path = request.headers.get("x-shopify-path") ?? "/";
  const searchParams = new URLSearchParams(request.headers.get("x-shopify-search") ?? request.nextUrl.search);
  const cookieHeader = request.headers.get("cookie") ?? "";
  const render = async (sectionId: string, type = sectionId.includes("__") ? sectionId.split("__").pop()! : sectionId) => {
    const html = await renderSection({ sectionId, type, path, searchParams, cookieHeader });
    return html == null ? html : fixLocalSrcset(html);
  };

  const sections = searchParams.get("sections");
  if (sections != null) {
    const ids = sections.split(",").map((s) => s.trim()).filter(Boolean);
    const entries = await Promise.all(ids.map(async (id) => [id, await render(id)] as const));
    return Response.json(Object.fromEntries(entries));
  }
  const sectionId = searchParams.get("section_id");
  const view = searchParams.get("view");
  const html = sectionId ? await render(sectionId) : view ? await render(`view:${view}`, `view:${view}`) : null;
  if (html == null) return new Response("", { status: 404 });
  return new Response(html, { headers: { "content-type": "text/html; charset=utf-8" } });
}
