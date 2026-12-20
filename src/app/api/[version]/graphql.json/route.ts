import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextRequest } from "next/server";
import { storefrontForMarket } from "@/lib/render/markets-storefront";
import { synthesizeStorefront } from "@/lib/storefront-synth";

/**
 * Storefront GraphQL API the theme calls (prepare.py points `https://${Shopify.shop}/api/<version>/graphql.json` here):
 * constants.js `getStorefrontCollection` / `getStorefrontBundleProduct` (product-swatches.js builds the colour swatches
 * of every product card and product page from it), cart.js variant components.
 *
 * Answers are the live responses captured for the exact same queries: src/data/storefront/<key>.json, key =
 * sha1(version + query with whitespace collapsed); the query embeds `@inContext(country: XX)`, so each market has its
 * own answers. Built by scripts/prepare.py from reference/storefront (raw captures, assets localised).
 *
 * Capture (dev only): run `next dev` with PEPPER_RECORD_STOREFRONT=1 and browse the clone; unknown queries are then
 * forwarded once to the live Storefront API and stored raw in reference/storefront/ (re-run prepare.py afterwards).
 * Without it, an unknown query answers a GraphQL error (the theme logs it, like a failed live call).
 */
const DATA = path.join(process.cwd(), "src", "data", "storefront");
const RAW = path.join(process.cwd(), "reference", "storefront");
const LIVE = "https://pepper-bra.myshopify.com/api";

const storefrontKey = (version: string, query: string) =>
  crypto.createHash("sha1").update(`${version}\n${query.replace(/\s+/g, " ").trim()}`).digest("hex").slice(0, 20);

export async function POST(request: NextRequest, { params }: RouteContext<"/api/[version]/graphql.json">) {
  const { version } = await params;
  let body: { query?: string; variables?: unknown } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return Response.json({ errors: [{ message: "Invalid JSON" }] }, { status: 400 });
  }
  const query = body.query ?? "";
  const key = storefrontKey(version, query + (body.variables ? JSON.stringify(body.variables) : ""));
  const file = path.join(DATA, `${key}.json`);
  if (fs.existsSync(file)) {
    return new Response(fs.readFileSync(file, "utf8"), { headers: { "content-type": "application/json" } });
  }
  // MARKETS: a query of another market (`@inContext(country:FR)`) not recorded -> the US answer of the same query with
  // the market's prices (src/lib/render/markets-storefront.ts)
  const marketAnswer = storefrontForMarket(query, (q) => {
    const f = path.join(DATA, `${storefrontKey(version, q + (body.variables ? JSON.stringify(body.variables) : ""))}.json`);
    return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : null;
  });
  if (marketAnswer) return new Response(marketAnswer, { headers: { "content-type": "application/json" } });
  // PRODUCT + CART: answers built from the catalog (cart.js getVariantComponents), src/lib/storefront-synth.ts
  const synthesized = synthesizeStorefront(query, body.variables);
  if (synthesized) return new Response(synthesized, { headers: { "content-type": "application/json" } });
  if (process.env.NODE_ENV !== "production" && process.env.PEPPER_RECORD_STOREFRONT === "1") {
    const raw = path.join(RAW, `${key}.json`);
    if (!fs.existsSync(raw)) {
      const res = await fetch(`${LIVE}/${version}/graphql.json`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-shopify-storefront-access-token": request.headers.get("x-shopify-storefront-access-token") ?? "",
        },
        body: JSON.stringify(body),
      });
      const json = (await res.json()) as unknown;
      fs.mkdirSync(RAW, { recursive: true });
      fs.writeFileSync(raw, JSON.stringify({ version, query, variables: body.variables ?? null, response: json }));
    }
    const saved = JSON.parse(fs.readFileSync(raw, "utf8")) as { response: unknown };
    return Response.json(saved.response);
  }
  return Response.json({ errors: [{ message: "Storefront query not captured", extensions: { key } }] });
}
