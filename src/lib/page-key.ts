import pageKeys from "@/data/page-keys.json";

/** Keys of the captured pages (src/data/page-keys.json, written by scripts/prepare.py). No fs: usable in src/proxy.ts. */
export const CAPTURED_KEYS = new Set(pageKeys as string[]);

/** Key of the page shown for unknown URLs (live 404 page, reference/html/404.html). */
export const NOT_FOUND_KEY = "404";

/**
 * URL -> key of the captured page, like the capture names its files (path with "/" -> "__", "?" -> "__q_", "=" -> "-"):
 * "/products/lift-up-bra-black" -> "products__lift-up-bra-black", "/search?q=bra" -> "search__q_q-bra".
 * `/collections/<c>/products/<p>` renders the product page (as on Shopify).
 */
/**
 * Pages rendered by a dedicated route on the shell (head, body class) of a captured page of the same template:
 * /pages/fit-results (size quiz results, src/app/(store)/pages/fit-results) uses "Size Quiz Results".
 */
const SHELL_ALIASES: Record<string, string> = { "pages__fit-results": "pages__size-quiz-results" };

export function pageKeyFor(segments: string[] = [], query?: string): string {
  if (segments.length === 0) return "index";
  const alias = SHELL_ALIASES[segments.join("__")];
  if (alias) return alias;
  if (segments[0] === "collections" && segments[2] === "products" && segments[3]) return `products__${segments[3]}`;
  const key = segments.join("__");
  if (key === "search" && query) {
    const own = `search__q_q-${query}`;
    // SEARCH area: results of other queries are rendered by the search agent; until then the captured "bra" results
    return CAPTURED_KEYS.has(own) ? own : CAPTURED_KEYS.has("search__q_q-bra") ? "search__q_q-bra" : key;
  }
  return key;
}

export function pageKeyForPath(path: string, search = ""): string {
  const q = new URLSearchParams(search).get("q") ?? undefined;
  let segments: string[];
  try {
    segments = path.split("/").filter(Boolean).map(decodeURIComponent);
  } catch {
    segments = path.split("/").filter(Boolean);
  }
  return pageKeyFor(segments, q);
}

/** Captured key of a URL, or the 404 page key when the URL was not captured (Shopify answers 404 there). */
export function resolvedKeyForPath(path: string, search = ""): string {
  const key = pageKeyForPath(path, search);
  return CAPTURED_KEYS.has(key) ? key : NOT_FOUND_KEY;
}
