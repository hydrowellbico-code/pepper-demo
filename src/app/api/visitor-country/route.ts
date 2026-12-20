import type { NextRequest } from "next/server";
import { visitorGeo } from "@/lib/geo";
import { marketFromHeaders } from "@/lib/market";

/**
 * `{ ip, country, market }` of the visitor: IP country (CDN header / geo-IP, src/lib/geo.ts; dev override
 * `?country=XX`) and the market the store serves them (US for a country without a market). Debug / integration aid.
 */
export async function GET(request: NextRequest) {
  const geo = await visitorGeo(request.headers);
  const m = marketFromHeaders(request.headers);
  return Response.json({ ip: geo?.query ?? "", country: geo?.countryCode ?? "", market: m.country, currency: m.info.currency });
}
