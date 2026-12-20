import type { NextRequest } from "next/server";
import { isMarketCountry, marketFor } from "@/lib/market";

/**
 * Shopify `/localization` (Dawn `localization-form`: header, mobile menu and footer country selectors POST
 * `country_code` + `return_to`): stores the chosen country in the `localization` cookie (+ `cart_currency`) and
 * returns to `return_to`, where the page renders in that market (currency, prices, market texts). An unknown country
 * leaves the market unchanged, like Shopify.
 */
export async function POST(request: NextRequest) {
  let returnTo = "/";
  let code = "";
  try {
    const form = await request.formData();
    const value = String(form.get("return_to") ?? "/");
    if (value.startsWith("/") && !value.startsWith("//")) returnTo = value;
    code = String(form.get("country_code") ?? "").toUpperCase();
  } catch {
    // keep "/"
  }
  const headers = new Headers({ location: new URL(returnTo, request.url).toString() });
  if (isMarketCountry(code)) {
    const m = marketFor(code);
    headers.append("set-cookie", `localization=${m.country}; Path=/; Max-Age=31536000; SameSite=Lax`);
    headers.append("set-cookie", `cart_currency=${m.info.currency}; Path=/; Max-Age=1209600; SameSite=Lax`);
  }
  return new Response(null, { status: 302, headers });
}
