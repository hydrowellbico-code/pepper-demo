import "server-only";
import { formatMoney } from "@/lib/money";
import { currentMarket, marketMoney, marketFreeShippingThreshold } from "@/lib/market";
import { toMarketCents } from "@/lib/market-catalog";

/**
 * Money of the PRODUCT + CART area (cart drawer, alternate templates, app widgets), in ONE place.
 * Amounts are cents of the current market currency. Default market: US / USD, theme money format `${{amount}}`.
 *
 * MARKETS (src/lib/market.ts): the market of the request is `currentMarket()` (entered by the page shell / route
 * handlers with `enterMarketFrom(request.headers)`). Pepper's market prices are FIXED per product (FR: $65 -> €81,00),
 * so a catalogue (US) price becomes a market price with `marketPrice(productIdOrHandle, usCents)` — never USD x rate.
 */
export const DEFAULT_MONEY_FORMAT = "${{amount}}";

/** Shop `money_format` of the current market (`${{amount}}`, `€{{amount_with_comma_separator}}`…). */
export function marketMoneyFormat(): string {
  return currentMarket().info.moneyFormat;
}

export function marketCurrency(): string {
  return currentMarket().info.currency;
}

/** The theme's prices as the live store prints them in the market ("$55", "$13.75", "€68,00", "$110 AUD"). */
export const money = (cents: number) => marketMoney(cents);

/** Liquid `| money` ("$65.00", "€81,00"; Rebuy widgets). */
export const moneyFull = (cents: number) => formatMoney(cents, marketMoneyFormat(), false);

/** Catalogue (US) price of a product / variant in cents -> the current market's price (cents of its currency). */
export const marketPrice = (product: string | number, usCents: number, kind: "price" | "compare" = "price") =>
  toMarketCents(product, usCents, kind);

/** Free shipping threshold of the cart drawer bar in the current market (US $125, FR €160, NL €165, GB £80…). */
export const freeShippingThreshold = () => marketFreeShippingThreshold();
/** Free shipping threshold of the US market (cents). */
export const FREE_SHIPPING_THRESHOLD = 12500;
/** Flat shipping rate shown in the drawer under the threshold. */
export const SHIPPING_RATE = 900;
