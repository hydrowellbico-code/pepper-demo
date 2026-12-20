import { NOT_FOUND_KEY } from "@/lib/page-key";

export { NOT_FOUND_KEY, pageKeyFor, pageKeyForPath, resolvedKeyForPath, CAPTURED_KEYS } from "@/lib/page-key";

/** Shopify template name of each page (body class `template-<name>`). */
export function pageTypeFor(key: string): string {
  if (key === "index") return "index";
  if (key === NOT_FOUND_KEY) return "404";
  if (key.startsWith("products__")) return "product";
  if (key === "collections") return "list-collections";
  if (key.startsWith("collections__")) return "collection";
  if (key.startsWith("blogs__")) return key.split("__").length > 2 ? "article" : "blog";
  if (key.startsWith("search")) return "search";
  if (key === "cart") return "cart";
  if (key.startsWith("account__")) return "customers";
  if (key.startsWith("policies__")) return "policy";
  return "page";
}
