/**
 * Shopify URL redirects of the store (Online Store > Navigation > URL redirects), checked live (2026-11-16) for the
 * links of the header / footer / search drawer. fs-free: used by src/proxy.ts.
 */
const REDIRECTS: Record<string, string> = {
  "/pages/fit-guide-new": "/pages/fit-guide",
  "/products/plunge-halter-top-white": "/collections/all-products",
};

export function storeRedirect(path: string): string | null {
  return REDIRECTS[path.replace(/\/+$/, "") || "/"] ?? null;
}
