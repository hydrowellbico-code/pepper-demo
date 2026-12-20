import "server-only";
import { headers } from "next/headers";
import { capturedPages, readSection, type CapturedPage, type SectionRef } from "@/lib/sections";
import { NOT_FOUND_KEY, resolvedKeyForPath } from "@/lib/pages";
import { applyChrome } from "@/lib/render/chrome";
import { fixLocalSrcset } from "@/lib/render/images";
import { platformStubs } from "@/lib/document";
import { enterMarketFrom } from "@/lib/market";
import { localizeBodyClass } from "@/lib/render/markets";
import "@/lib/render";

/** Placeholder prepare.py puts in the `return_to` inputs of the header / footer country selectors. */
const RETURN_TO_SLOT = "{{RETURN_TO}}";

const escapeAttr = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** Page of the current request (path from the `x-shopify-path` header set by src/proxy.ts), 404 page if not captured. */
export async function currentPageKey(): Promise<string> {
  const h = await headers();
  return resolvedKeyForPath(h.get("x-shopify-path") ?? "/", h.get("x-shopify-search") ?? "");
}

/**
 * The whole <body> content of a page as ONE string, in original document order:
 *   head (theme part of the original <head>) · prelude · header group · mid (search / cart drawers) · <main> ·
 *   afterMain · footer group · tail.
 * It is rendered by a single RawHtml so the original markup (not balanced across parts: #PageContainer opens in `mid`
 * and closes in `afterMain`) can't break React's tree. Group and static sections go through `applyChrome(type, …)`
 * so areas can patch them per request (cart count, cart drawer content…).
 *
 * `mainHtml` replaces the inner content of <main> (default: the page's captured template sections).
 */
export async function renderBody(key: string, mainHtml?: string): Promise<string> {
  const h = await headers();
  enterMarketFrom(h); // MARKETS: every fragment below is read in the request's market (src/lib/sections.ts)
  const cookie = h.get("cookie") ?? "";
  const page: CapturedPage = capturedPages[key] ?? capturedPages[NOT_FOUND_KEY];
  const returnTo = escapeAttr((h.get("x-shopify-path") ?? "/") + (h.get("x-shopify-search") ?? ""));
  const chrome = (refs: SectionRef[]) => refs.map((s) => applyChrome(s.type, readSection(s.file), cookie)).join("");
  const main = mainHtml ?? page.sections.map((s) => readSection(s.file)).join("");
  const mid = readSection(page.mid).replace(/<!--section:([^>]+?)-->/g, (all, id: string) => {
    const ref = page.static.find((s) => s.id === id);
    return ref ? applyChrome(ref.type, readSection(ref.file), cookie) : "";
  });
  const body = [
    readSection(page.head),
    readSection(page.prelude),
    "<!-- BEGIN sections: header-group -->",
    chrome(page.header),
    "<!-- END sections: header-group -->",
    mid,
    `<main ${page.mainAttrs}>`,
    main,
    "</main>",
    readSection(page.afterMain),
    "<!-- BEGIN sections: footer-group -->",
    chrome(page.footer),
    "<!-- END sections: footer-group -->",
    readSection(page.tail),
  ].join("");
  return fixLocalSrcset(body.split(RETURN_TO_SLOT).join(returnTo));
}

/**
 * A whole HTML document for a page, outside React (same <html> / <head> / <body> as the store layout renders):
 * used by the 404 route (src/app/api/not-found), which must answer with status 404 like Shopify.
 */
export async function renderDocument(key: string): Promise<string> {
  enterMarketFrom(await headers());
  const page = capturedPages[key] ?? capturedPages[NOT_FOUND_KEY];
  const links = headStylesheets(key)
    .map((href) => `<link rel="stylesheet" href="${escapeAttr(href)}"/>`)
    .join("");
  return (
    `<!DOCTYPE html><html lang="en" class="no-js"><head><meta charset="utf-8"/>` +
    `<meta name="viewport" content="width=device-width, initial-scale=1"/><title>${escapeAttr(page.title)}</title>` +
    `<link rel="icon" href="/cdn/shop/files/Pepper_Favicon_v2.jpg"/><script>${platformStubs}</script>${links}</head>` +
    `<body class="${escapeAttr(localizeBodyClass(page.bodyClass))}">${await renderBody(key)}</body></html>`
  );
}

/** Stylesheet URLs of the page's original <head>, in order (also linked in the real <head> by the root layout). */
export function headStylesheets(key: string): string[] {
  const page = capturedPages[key] ?? capturedPages[NOT_FOUND_KEY];
  const html = readSection(page.head);
  const out: string[] = [];
  for (const m of html.matchAll(/<link[^>]*>/gi)) {
    const tag = m[0];
    if (!/rel=["']?stylesheet/i.test(tag)) continue;
    const href = tag.match(/href=["']([^"']+)["']/i)?.[1];
    if (href) out.push(href.replace(/&amp;/g, "&"));
  }
  return out;
}
