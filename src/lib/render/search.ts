import "server-only";
import fs from "node:fs";
import path from "node:path";
import catalogJson from "@/data/catalog.json";
import { capturedPages, readSection } from "@/lib/sections";

/**
 * SEARCH: /search?q=<any> results page and the predictive search drawer (/search/suggest?section_id=search-drawer).
 *
 * Markup = live markup: the search template section captured for "bra" (header, form, grid, Dawn pagination), the
 * live search result cards (src/data/listing/search.json, one per product, positions / loading filled in), the live
 * predictive answers. Result lists: the live ones for the captured queries (reference/states/search/live-search*.json);
 * for any other query, Shopify's ranking is approximated from the catalog: products matching every word (title first,
 * then type / tags / vendor / description), the rest of the catalog after them (the store's semantic search returns
 * ~all products for any real word: 288 for "bra", "thong"…), live popularity order ("bra" results) as tie-break.
 */

type Product = {
  id: number;
  handle: string;
  title: string;
  vendor: string;
  type: string;
  tags: string[];
  bodyHtml: string;
  variants: { title: string; sku: string }[];
};
type SearchData = {
  cards: Record<string, string>;
  orders: Record<string, string[]>;
  suggest: Record<string, string>;
  shell: string | null;
  empty: string | null;
};

const catalog = catalogJson as unknown as Product[];
const DIR = path.join(process.cwd(), "src", "data", "listing");
const PER_PAGE = 24;
const MAX_RESULTS = 288;

let cached: SearchData | null = null;
function data(): SearchData {
  if (cached && process.env.NODE_ENV === "production") return cached;
  const raw = JSON.parse(fs.readFileSync(path.join(DIR, "search.json"), "utf8")) as SearchData;
  // live captures are the inner HTML of <main> (renderBody adds the original <main>)
  const inner = (h: string | null) => h && h.replace(/^<main[^>]*>/, "").replace(/<\/main>\s*$/, "");
  cached = { ...raw, shell: inner(raw.shell), empty: inner(raw.empty) };
  return cached;
}

const norm = (q: string) => q.trim().toLowerCase().replace(/\s+/g, " ");
const words = (s: string) => s.toLowerCase().match(/[a-z0-9]+/g) ?? [];
const stripHtml = (s: string) => s.replace(/<[^>]+>/g, " ");

/** Search session id like Shopify's `_sid` / `_psid` (9 hex chars), stable per query. */
function sid(q: string, salt: string): string {
  let h = 2166136261;
  for (const ch of salt + q) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0") + ((h >>> 28) & 15).toString(16);
}

/** Ordered product handles for a query (live order when captured). */
export function searchHandles(qRaw: string): string[] {
  const q = norm(qRaw);
  const { orders, cards } = data();
  if (orders[q]) return orders[q];
  const terms = words(q);
  if (!terms.length) return [];
  const popularity = new Map((orders["bra"] ?? []).map((h, i) => [h, i]));
  const pop = (h: string) => popularity.get(h) ?? 10_000;
  const scored: { h: string; s: number }[] = [];
  for (const p of catalog) {
    if (!cards[p.handle]) continue;
    const title = words(p.title);
    const meta = words([p.type, p.vendor, p.tags.join(" ")].join(" "));
    const body = words(stripHtml(p.bodyHtml) + " " + p.variants.map((v) => `${v.title} ${v.sku}`).join(" "));
    let score = 0;
    let all = true;
    terms.forEach((t, i) => {
      const last = i === terms.length - 1; // options[prefix]=last
      const hit = (ws: string[]) => ws.some((w) => w === t || (last && w.startsWith(t)) || w === `${t}s` || `${w}s` === t);
      if (hit(title)) score += 100;
      else if (hit(meta)) score += 10;
      else if (hit(body)) score += 1;
      else all = false;
    });
    if (all) scored.push({ h: p.handle, s: score });
  }
  // no word matches: the store's semantic search still answers a few dozen products (55 for "xyzzyq")
  if (!scored.length) return orders["xyzzyq"] ?? [];
  scored.sort((a, b) => b.s - a.s || pop(a.h) - pop(b.h));
  const lexical = scored.map((x) => x.h);
  const seen = new Set(lexical);
  const rest = catalog.map((p) => p.handle).filter((h) => !seen.has(h) && cards[h] && popularity.has(h));
  rest.sort((a, b) => pop(a) - pop(b));
  return [...lexical, ...rest].slice(0, MAX_RESULTS);
}

function resultCard(handle: string, pos: number, q: string): string {
  const tpl = data().cards[handle];
  if (!tpl) return "";
  const lazy = "\n" + "\t".repeat(9) + 'loading="lazy"' + "\n" + "\t".repeat(8);
  return tpl
    .split("{{pos}}").join(String(pos))
    .split("{{sid}}").join(sid(q, "r"))
    .split("{{loading}}").join(pos <= 2 ? "" : lazy);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Dawn pagination (`paginate.parts`, window 2 around the current page), markup copied from the live search pages. */
function pagination(page: number, pages: number, q: string): string {
  if (pages <= 1) return "";
  const url = (n: number) => `/search?page=${n}&amp;q=${encodeURIComponent(q).replace(/%20/g, "+")}`;
  const caret =
    '<svg aria-hidden="true" focusable="false" class="icon icon-caret" viewBox="0 0 10 6">\n  <path fill-rule="evenodd" clip-rule="evenodd" d="M9.354.646a.5.5 0 00-.708 0L5 4.293 1.354.646a.5.5 0 00-.708.708l4 4a.5.5 0 00.708 0l4-4a.5.5 0 000-.708z" fill="currentColor">\n</svg>\n';
  let out = "";
  if (page > 1)
    out += `<li>\n            <a\n              href="${url(page - 1)}"\n              class="pagination__item pagination__item--next pagination__item-arrow link motion-reduce"\n              aria-label="Previous page"\n            >\n              ${caret}\n            </a>\n          </li>`;
  let gap = false;
  for (let n = 1; n <= pages; n++) {
    const show = n === 1 || n === pages || Math.abs(n - page) <= 2;
    if (!show) {
      if (!gap) out += '<li><span class="pagination__item">&hellip;</span></li>';
      gap = true;
      continue;
    }
    gap = false;
    out +=
      n === page
        ? `<li><a\n                  role="link"\n                  aria-disabled="true"\n                  class="pagination__item pagination__item--current light"\n                  aria-current="page"\n                  aria-label="Page ${n}"\n                >${n}</a></li>`
        : `<li><a\n                href="${url(n)}"\n                class="pagination__item link"\n                aria-label="Page ${n}"\n              >${n}</a></li>`;
  }
  if (page < pages)
    out += `<li>\n            <a\n              href="${url(page + 1)}"\n              class="pagination__item pagination__item--prev pagination__item-arrow link motion-reduce"\n              aria-label="Next page"\n            >${caret}</a>\n          </li>`;
  return `<link href="/cdn/shop/t/870/assets/component-pagination.css" rel="stylesheet" type="text/css" media="all" />\n<div class="pagination-wrapper">\n    <nav class="pagination" role="navigation" aria-label="Pagination">\n      <ul class="pagination__list list-unstyled" role="list">${out}</ul>\n    </nav>\n  </div>\n`;
}

/** <main> content of /search?q=… (and the page title). */
export function renderSearch(qRaw: string, pageRaw: string | undefined): { html: string; title: string } | null {
  const q = qRaw.trim();
  const shell = data().shell;
  if (!q || !shell) return null;
  const handles = searchHandles(q);
  const pages = Math.ceil(handles.length / PER_PAGE);
  const page = Math.min(Math.max(1, parseInt(pageRaw ?? "1", 10) || 1), Math.max(pages, 1));
  const title = `Search: ${handles.length} results found for "${q}"\n\n        – Pepper`;
  let html = shell.replace(/(id="Search-In-Template"[^>]*?value=")[^"]*(")/, `$1${esc(q)}$2`);
  if (!handles.length) {
    const empty = data().empty;
    if (empty) return { html: empty.replace(/(id="Search-In-Template"[^>]*?value=")[^"]*(")/, `$1${esc(q)}$2`), title };
  }
  const start = (page - 1) * PER_PAGE;
  const items = handles
    .slice(start, start + PER_PAGE)
    .map((h, i) => resultCard(h, start + i + 1, q))
    .join("");
  html = html.replace(/(<ul class="grid product-grid[^>]*>)[\s\S]*?<\/ul>/, (_, open: string) => `${open}\n${items}</ul>`);
  html = html.replace(/<link href="\/cdn\/shop\/t\/870\/assets\/component-pagination\.css"[\s\S]*?<\/nav>\s*<\/div>\s*/, pagination(page, pages, q));
  return { html, title };
}

/* ---------------- predictive search (search drawer) ---------------- */

type Collection = { handle: string; title: string };
let collectionsCache: Collection[] | null = null;
function collections(): Collection[] {
  if (collectionsCache) return collectionsCache;
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(process.cwd(), "reference", "collections.json"), "utf8")) as {
      collections: Collection[];
    };
    collectionsCache = raw.collections.map((c) => ({ handle: c.handle, title: c.title }));
  } catch {
    collectionsCache = [];
  }
  return collectionsCache;
}

/** First sentence / `card_description:` tag, like the drawer's product cards. */
function cardDescription(p: Product): string {
  const tag = p.tags.find((t) => t.toLowerCase().startsWith("card_description:"));
  if (tag) return tag.slice("card_description:".length);
  const text = stripHtml(p.bodyHtml).replace(/\s+/g, " ").trim();
  const dot = text.indexOf(". ");
  return dot === -1 ? text : text.slice(0, dot + 1);
}

function suggestCard(handle: string, pos: number, q: string, psid: string): string {
  const p = catalog.find((x) => x.handle === handle);
  const card = data().cards[handle];
  if (!p || !card) return "";
  const img = card.match(/<img\s+src="([^"]+)"\s+alt="([^"]*)"/);
  const price = card.match(/<div\s+class="price price__holder\s*"[\s\S]*?<\/div>\s*<\/div>/)?.[0].replace(/class="price price__holder\s*"/, 'class="price price__holder"') ?? "";
  const href = `/products/${handle}?_pos=${pos}&_psq=${encodeURIComponent(q)}&_psid=${psid}&_ss=e`;
  const src = img?.[1] ?? "";
  return `<a href="${href}" class="search-card">
          <div class="image-wrapper rounded-11" style="overflow: hidden;">
            <img src="${src}" alt="${img?.[2] ?? ""}" srcset="${src} 250w" width="250" height="250" loading="lazy">
          </div>
          <div class="content-wrapper">
            <div class="product-title abc-whyte-bold">${esc(p.title)}</div>
            <div class="product-price abc-whyte-bold">
\t\t\t  ${price}
            </div>
            <div class="product-description">${esc(cardDescription(p))}</div>
          </div>
        </a>`;
}

function collectionLink(c: Collection, pos: number, q: string, psid: string): string {
  const href = `/collections/${c.handle}?_pos=${pos}&_psq=${encodeURIComponent(q)}&_psid=${psid}&_ss=e`;
  return `
  <a href="${href}"

      aria-label="Navigate to collection: ${esc(c.title)}"
      data-type="collection"

    class="search-category"

    data-parent="search"

  >

    <span class="category-title">${esc(c.title)}</span>
  </a href="${href}">
  `;
}

/** `#shopify-section-search-drawer` answer of /search/suggest for any query. */
export function renderSuggest(qRaw: string): string {
  const q = qRaw.trim();
  const key = norm(q);
  const { suggest } = data();
  if (suggest[key]) return suggest[key];
  const base = suggest["bra"];
  if (!base) return "";
  const psid = sid(key, "e");
  const terms = words(key);
  const titleHit = (title: string) => {
    const ws = words(title);
    return terms.length > 0 && terms.every((t, i) => ws.some((w) => w === t || w === `${t}s` || (i === terms.length - 1 && w.startsWith(t))));
  };
  const products = searchHandles(key).filter((h) => titleHit(catalog.find((p) => p.handle === h)?.title ?? "")).slice(0, 4);
  const cols = collections().filter((c) => titleHit(c.title)).sort((a, b) => a.title.localeCompare(b.title)).slice(0, 10);

  let html = base;
  // query echoed in the empty-state texts and "View All" buttons
  html = html.replace(/(<strong class="abc-whyte-bold">)[^<]*(<\/strong>)/, `$1${esc(q)}$2`);
  html = html.replace(/(View All\s*“)[^”]*(”)/g, `$1${esc(q)}$2`);
  // collections block of the sidebar
  html = html.replace(/(\n[ \t]*<h3 class="abc-whyte-bold">Collections<\/h3>)[\s\S]*?(<\/div>\s*<div class="search-results">)/, (_, h3: string, end: string) =>
    cols.length ? `${h3}\n${cols.map((c, i) => collectionLink(c, i + 1, q, psid)).join("")}\n\t\t\t\t\t\t\t${end}` : `\n\t\t\t\t\t\t\t${end}`,
  );
  // products (no match: the drawer keeps the store's fallback products, as live answers for a query without match)
  const cards = products.length
    ? products.map((h, i) => suggestCard(h, i + 1, q, psid)).join("\n\n        ")
    : (suggest["xyzzyq"] ?? "").match(/<div class="predictive-search-products"[^>]*>([\s\S]*?)<\/div>\s*<\/div>\s*<\/div>\s*<button/)?.[1] ?? "";
  html = html.replace(/(<div class="predictive-search-products"[^>]*>)[\s\S]*?(<\/div>\s*<\/div>\s*<\/div>\s*<button class="btn search-button)/, (_, open: string, close: string) => `${open}\n        ${cards.replace(/_psq=[^&"]*/g, `_psq=${encodeURIComponent(q)}`)}${close}`);
  return html;
}

/** Captured page used for /search (template, head): the "bra" results page. */
export const SEARCH_PAGE_KEY = "search__q_q-bra";
export const searchPageExists = () => !!capturedPages[SEARCH_PAGE_KEY];
export const capturedSearchMain = () => capturedPages[SEARCH_PAGE_KEY].sections.map((s) => readSection(s.file)).join("");
