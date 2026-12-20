import "server-only";
import fs from "node:fs";
import path from "node:path";
import pages from "@/data/pages.json";
import { currentMarket } from "@/lib/market";
import { localizeCaptured } from "@/lib/render/markets";

const DIR = path.join(process.cwd(), "src", "data", "sections");

/** One section of a page: its Shopify id, its type (part after "__") and the fragment file holding its markup. */
export type SectionRef = { id: string; type: string; file: string };

/**
 * A captured page (src/data/pages.json, built by scripts/prepare.py), keyed like the reference HTML files:
 * "index", "products__lift-up-bra-black", "collections__bras", "pages__faq", "404". Each part is a fragment file
 * of src/data/sections (identical fragments are shared between pages).
 */
export type CapturedPage = {
  title: string;
  /** Original <body class> (whitespace collapsed), e.g. "gradient animate--hover-default template-index template-class- country-US". */
  bodyClass: string;
  bodyAttrs: string;
  /** Attributes of the original <main> (id="MainContent" class="content-for-layout focus-none" …). */
  mainAttrs: string;
  /** Theme part of the original <head> (stylesheets, :root settings, Shopify globals, theme scripts). */
  head: string;
  /** <body> start -> header group (gwp / utm scripts, skip link, <header-group>). */
  prelude: string;
  /** Header group sections (scrollable nanobar announcement, header). */
  header: SectionRef[];
  /** Between the header group and <main>: </header-group>, `<!--section:<id>-->` slots, #PageContainer opening. */
  mid: string;
  /** Static sections of `mid` (search-drawer, cart-drawer). */
  static: SectionRef[];
  /** Template sections inside <main>. */
  sections: SectionRef[];
  /** </main> -> footer group (closes #PageContainer). */
  afterMain: string;
  footer: SectionRef[];
  /** After the footer group (theme strings, app blocks) -> </body>. */
  tail: string;
};

export const capturedPages = pages as Record<string, CapturedPage>;

const cache = new Map<string, string>();
const dev = process.env.NODE_ENV !== "production";

/**
 * Original server-rendered HTML of one fragment (assets point at /cdn/..., platform/app scripts stripped), as the
 * live store renders it in the market of the current request (MARKETS: src/lib/render/markets.ts; US = as captured).
 */
export function readSection(file: string): string {
  const market = currentMarket();
  const key = market.isDefault ? file : `${market.country}:${file}`;
  if (!dev) {
    const hit = cache.get(key);
    if (hit != null) return hit;
  }
  const raw = fs.readFileSync(path.join(DIR, file), "utf8");
  const html = market.isDefault ? raw : localizeCaptured(raw, file, market);
  if (!dev) cache.set(key, html);
  return html;
}

/** Template sections (inside <main>) of a captured page, in order. */
export function templateSections(pageKey: string): SectionRef[] {
  return capturedPages[pageKey]?.sections ?? [];
}
