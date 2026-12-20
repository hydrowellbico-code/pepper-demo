import "server-only";
import fs from "node:fs";
import path from "node:path";
import { headers } from "next/headers";
import { registerSectionRenderer } from "@/lib/render/registry";
import { readSection } from "@/lib/sections";

/**
 * COLLECTIONS: `<collection>?section_id=api-collection` with the collection filters applied.
 *
 * How the live theme filters (customised Dawn, `facets.js` + `subcollection.js`): the filter form's inputs are named
 * after filter ids (`70618611795` Bra Size, `81425039443` Product Type…), the URL carries them
 * (`/collections/bras?70618087507=Push+Up`), `subcollection.js` copies them into cart attributes
 * (`filter_<id>=<encoded values>`) and fetches `?section_id=api-collection`, which the server renders with only the
 * matching products. The clone reads the same filters from the page URL (Referer of that fetch = the page with its
 * filter params, the same values the theme writes into the cart attributes).
 *
 * The answer keeps the live markup: captured unfiltered answer (src/data/sections/_api_collection__…) cut into its
 * product cards, in-grid image blocks (re-inserted after the same card counts while cards follow), the featured block
 * and the `subcollection-data` script (filter options, independent of the applied filters, as on live).
 *
 * Matching (worked out from live answers, reference/states/filters/single-filter-results.json):
 *  - defined filters (Product Type, Fabric, Bra Style, Lining Level, Underwear Style): the product's `filters`
 *    metafield (metaobject ids, recorded Storefront answers) contains a selected value; values of one filter are
 *    OR-ed, filters are AND-ed. On collections showing one product per colour family (/collections/all-products…),
 *    any colour of the family counts.
 *  - sizes (Bra Size / Wirefree Size / Bottoms Size): the product has that size facet and the size available; a
 *    card whose colour lacks it is replaced by the first colour of its family that has it.
 *  - colours: the product's Color option; same family replacement.
 *  Live single-filter results recorded on /collections/all-products override the rules for those products.
 */

type ProductInfo = { f: string[]; s: string[]; c: string[]; inferred?: boolean };
type Evidence = { collection: string; name: string; value: string; shown: string[]; base: string[] };
type Family = { handle: string; members: string[] };

const DIR = path.join(process.cwd(), "src", "data");
const BRA_SIZE = "70618611795";
const WIREFREE_SIZE = "70618677331";
const BOTTOMS_SIZE = "70618710099";
const COLOR = "70618742867";
const SIZE_NAMES = new Set([BRA_SIZE, WIREFREE_SIZE, BOTTOMS_SIZE]);

let cache: {
  products: Record<string, ProductInfo>;
  families: Family[];
  values: Record<string, Record<string, string>>;
  evidence: Evidence[];
  cards: Record<string, string>;
  familyOf: Map<string, string[]>;
} | null = null;

function data() {
  if (cache && process.env.NODE_ENV === "production") return cache;
  const read = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(DIR, "listing", file), "utf8")) as T;
  const families = read<Family[]>("families.json");
  const familyOf = new Map<string, string[]>();
  for (const fam of families) for (const m of fam.members) if (!familyOf.has(m)) familyOf.set(m, fam.members);
  cache = {
    products: read("products.json"),
    families,
    values: read("values.json"),
    evidence: read("evidence.json"),
    cards: read("cards.json"),
    familyOf,
  };
  return cache;
}

/** Applied filters of a page URL: filter id -> selected values (form-encoded params whose name is a filter id). */
export function filtersFromSearch(search: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const [k, v] of new URLSearchParams(search)) {
    if (!/^\d+$/.test(k) || !v) continue;
    out.set(k, [...(out.get(k) ?? []), v]);
  }
  return out;
}

type Piece = { kind: "card"; handle: string; html: string } | { kind: "block"; after: number; html: string };

/** The captured answer cut into its parts (cards / in-grid blocks / tail = featured block + data script). */
function parseAnswer(html: string) {
  const open = html.match(/^<div id="shopify-section-api-collection"[^>]*>/)?.[0] ?? "";
  const body = html.slice(open.length);
  const pieces: Piece[] = [];
  let cardCount = 0;
  let pos = 0;
  let tailStart = body.length;
  const re = /<product-card[\s\S]*?<\/product-card>|<a\s+class="collection-img-block[\s\S]*?<\/a>/g;
  let m: RegExpExecArray | null;
  let lead = "";
  while ((m = re.exec(body))) {
    const gap = body.slice(pos, m.index);
    if (pieces.length === 0) lead = gap;
    const html = m[0];
    if (html.startsWith("<product-card")) {
      const handle = html.match(/href="\/products\/([^"?]+)"/)?.[1] ?? "";
      pieces.push({ kind: "card", handle, html: (pieces.length ? gap : "") + html });
      cardCount++;
    } else {
      pieces.push({ kind: "block", after: cardCount, html: (pieces.length ? gap : "") + html });
    }
    pos = m.index + html.length;
    tailStart = pos;
  }
  return { open, lead, pieces, tail: body.slice(tailStart) };
}

const isGrouped = (bases: string[], familyOf: Map<string, string[]>) => {
  const seen = new Set<string[]>();
  for (const h of bases) {
    const fam = familyOf.get(h);
    if (!fam) continue;
    if (seen.has(fam)) return false;
    seen.add(fam);
  }
  return true;
};

export function filterCollection(collectionHandle: string, html: string, filters: Map<string, string[]>): string {
  if (filters.size === 0) return html;
  const { products, values, evidence, cards, familyOf } = data();
  const parsed = parseAnswer(html);
  const bases = parsed.pieces.filter((p) => p.kind === "card").map((p) => (p as { handle: string }).handle);
  const baseSet = new Set(bases);
  const grouped = isGrouped(bases, familyOf);
  const info = (h: string): ProductInfo => products[h] ?? { f: [], s: [], c: [] };
  const famIds = (h: string) => {
    if (!grouped) return new Set(info(h).f);
    return new Set((familyOf.get(h) ?? [h]).flatMap((m) => info(m).f).concat(info(h).f));
  };

  // The live template counts the selected values a product has (all defined filters together) and keeps the product
  // when that count equals the number of active filters: one value per filter passes, two values of the same filter
  // (Product Type "Bras" + "Lingerie") count twice (/collections/lingerie?…=Lace&…=Bras&…=Lingerie, live).
  const defined = [...filters].filter(([name]) => !SIZE_NAMES.has(name) && name !== COLOR);
  const definedOk = (h: string) => {
    if (!defined.length) return true;
    const ids = famIds(h);
    let matches = 0;
    for (const [name, vals] of defined) {
      const map = values[name] ?? {};
      matches += vals.filter((v) => map[v] && ids.has(map[v])).length;
    }
    return matches === defined.length;
  };
  const sizeRule = (h: string, name: string, v: string) => {
    const p = info(h);
    if (name === BRA_SIZE) return p.f.includes(BRA_SIZE) ? p.s.includes(v) : p.f.includes(WIREFREE_SIZE);
    return p.f.includes(name) && p.s.includes(v);
  };
  const sizeOk = (h: string, name: string, v: string) => {
    for (const e of evidence) {
      if (e.name !== name || e.value !== v) continue;
      if (e.shown.includes(h)) return true;
      if (e.base.includes(h)) return false;
    }
    return sizeRule(h, name, v);
  };
  const variantOk = (h: string) => {
    for (const [name, vals] of filters) {
      if (SIZE_NAMES.has(name) && !vals.some((v) => sizeOk(h, name, v))) return false;
      if (name === COLOR && !vals.some((v) => info(h).c.includes(v))) return false;
    }
    return true;
  };
  const swaps = [...filters.keys()].some((n) => SIZE_NAMES.has(n) || n === COLOR);

  const shown = new Set<string>();
  const out: string[] = [];
  const blocks = parsed.pieces.filter((p) => p.kind === "block") as Extract<Piece, { kind: "block" }>[];
  const chosen: string[] = [];
  // live answers shown for the active size / colour values: preferred colour when a card is swapped
  const witnessed = new Set(
    evidence.filter((e) => filters.get(e.name)?.includes(e.value)).flatMap((e) => e.shown.filter((h) => !e.base.includes(h))),
  );
  const shownFamilies = new Set<string[]>();
  for (const piece of parsed.pieces) {
    if (piece.kind !== "card") continue;
    const family = familyOf.get(piece.handle);
    // with a size / colour filter, one card per colour family
    if (swaps && family && shownFamilies.has(family)) continue;
    const others = swaps ? (family ?? []).filter((m) => m !== piece.handle && !baseSet.has(m)) : [];
    others.sort((a, b) => Number(witnessed.has(b)) - Number(witnessed.has(a)));
    const pick = [piece.handle, ...others].find((h) => !shown.has(h) && definedOk(h) && variantOk(h) && (h === piece.handle || cards[h]));
    if (!pick) continue;
    shown.add(pick);
    if (family) shownFamilies.add(family);
    chosen.push(pick === piece.handle ? piece.html : piece.html.replace(/<product-card[\s\S]*$/, () => cards[pick]));
  }
  chosen.forEach((card, i) => {
    out.push(card);
    for (const b of blocks) if (b.after === i + 1 && chosen.length > i + 1) out.push(b.html);
  });
  return parsed.open + parsed.lead + out.join("") + parsed.tail;
}

registerSectionRenderer(async ({ type, path: pagePath }) => {
  if (type !== "api-collection") return null;
  const m = pagePath.match(/^\/collections\/([^/]+)\/?$/);
  if (!m) return null;
  const file = `_api_collection__collections__${m[1]}.html`;
  if (!fs.existsSync(path.join(DIR, "sections", file))) return null;
  const html = readSection(file);
  const h = await headers();
  let search = "";
  try {
    const ref = new URL(h.get("referer") ?? "");
    if (ref.pathname.replace(/\/$/, "") === pagePath.replace(/\/$/, "")) search = ref.search;
  } catch {
    // no referer: unfiltered
  }
  return filterCollection(m[1], html, filtersFromSearch(search));
}, "foundation:api-collection");
