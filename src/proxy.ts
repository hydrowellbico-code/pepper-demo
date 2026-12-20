import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { CAPTURED_KEYS, NOT_FOUND_KEY, pageKeyForPath } from "@/lib/page-key";
import { visitorCountry } from "@/lib/geo";
import { isMarketCountry, marketFor } from "@/lib/market";
import { storeRedirect } from "@/lib/redirects";

/**
 * Maps the Shopify storefront endpoints the original theme JS calls onto local route handlers:
 *   /cart.js(on), /cart/{add,change,update,clear}(.js)  -> /api/cart/<action>
 *   POST /cart (cart form / checkout button)            -> /api/cart/submit
 *   /products/<handle>.js                               -> /api/products/<handle>
 *   /search/suggest(.json)                              -> /api/search-suggest
 *   any page URL with ?section_id= / ?sections=         -> /api/sections (Section Rendering API)
 *   any page URL with ?view=<name> (Dawn alternate templates: products ?view=price, ?view=line-item-props)
 *                                                       -> /api/sections (type "view:<name>", no renderer yet -> 404)
 *   POST /localization (country selector)               -> src/app/localization/route.ts
 *   any other page URL that was not captured            -> /api/not-found (the store's 404 page, status 404)
 * The original path travels as `x-shopify-path` (+ `x-shopify-search` for the query): the rewritten URL's query does
 * not reach route handlers reliably, and the store layout picks the page (body class, head) from it.
 *
 * MARKETS: like Shopify, the market (country / currency / prices) of a request is the `localization` cookie; on a
 * first visit (no cookie) it is the visitor's IP country (src/lib/geo.ts: CDN geo headers, else a geo-IP lookup of the
 * client IP — localhost = this machine's public IP) when the store has a market for it, else the default market (US),
 * and the cookie is set on the response. The market travels to the app as `x-pep-country` (src/lib/market.ts).
 * Dev only: `?country=XX` on any page simulates a visitor from XX (IP country override cookie `pep_ip_country`).
 */
const IP_COOKIE = "pep_ip_country";
const YEAR = 60 * 60 * 24 * 365;

export async function proxy(request: NextRequest) {
  const url = request.nextUrl;
  const path = url.pathname;

  // dev-only market switch for testing: /any/page?country=FR
  const forced = url.searchParams.get("country")?.toUpperCase();
  if (process.env.NODE_ENV !== "production" && forced && /^[A-Z]{2}$/.test(forced) && request.method === "GET" &&
      !url.searchParams.has("section_id") && !url.searchParams.has("sections")) {
    const dest = url.clone();
    dest.searchParams.delete("country");
    const res = NextResponse.redirect(dest, 302);
    const m = marketFor(forced);
    res.cookies.set(IP_COOKIE, forced, { path: "/", sameSite: "lax" });
    res.cookies.set("localization", m.country, { path: "/", sameSite: "lax", maxAge: YEAR });
    res.cookies.set("cart_currency", m.info.currency, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 14 });
    return res;
  }

  const cookieCountry = request.cookies.get("localization")?.value?.toUpperCase();
  let country = cookieCountry && isMarketCountry(cookieCountry) ? cookieCountry : null;
  let setCookie = false;
  if (!country) {
    const ipCountry = request.cookies.get(IP_COOKIE)?.value?.toUpperCase() ?? (await visitorCountry(request.headers));
    country = marketFor(ipCountry).country;
    setCookie = true;
  }
  const market = marketFor(country);
  const headers = new Headers(request.headers);
  headers.set("x-pep-country", market.country);
  headers.set("x-shopify-path", path);
  headers.set("x-shopify-search", url.search);
  const finish = (res: NextResponse) => {
    if (setCookie) {
      res.cookies.set("localization", market.country, { path: "/", sameSite: "lax", maxAge: YEAR });
      res.cookies.set("cart_currency", market.info.currency, { path: "/", sameSite: "lax", maxAge: 60 * 60 * 24 * 14 });
    }
    return res;
  };

  const to = (pathname: string) => {
    const dest = url.clone();
    dest.pathname = pathname;
    return finish(NextResponse.rewrite(dest, { request: { headers } }));
  };

  if (path === "/cart.js" || path === "/cart.json") return to("/api/cart/get"); // .json: same answer (Digioh reads it)
  const cartAction = path.match(/^\/cart\/(add|change|update|clear)(?:\.js)?$/);
  if (cartAction) return to(`/api/cart/${cartAction[1]}`);
  if (path === "/cart" && request.method === "POST") return to("/api/cart/submit");
  const productJs = path.match(/^\/products\/([^/]+)\.js$/);
  if (productJs) return to(`/api/products/${productJs[1]}`);
  if (path.startsWith("/search/suggest")) return to("/api/search-suggest");
  if (url.searchParams.has("section_id") || url.searchParams.has("sections") || url.searchParams.has("view")) {
    return to("/api/sections");
  }
  // store URL redirects (301, like Shopify): src/lib/redirects.ts
  const redirect = request.method === "GET" ? storeRedirect(path) : null;
  if (redirect) return finish(NextResponse.redirect(new URL(redirect, url), 301));
  // a page that was not captured: the store's 404 page, status 404 (src/app/api/not-found)
  const isPage = (request.method === "GET" || request.method === "HEAD") && !/\.[a-z0-9]+$/i.test(path);
  const key = isPage ? pageKeyForPath(path, url.search) : "";
  if (isPage && (key === NOT_FOUND_KEY || !CAPTURED_KEYS.has(key))) return to("/api/not-found");
  return finish(NextResponse.next({ request: { headers } }));
}

export const config = {
  matcher: ["/((?!_next/|api/|cdn/|css/|js/|favicon|icon|extensions/).*)"],
};
