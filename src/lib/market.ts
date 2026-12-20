import { AsyncLocalStorage } from "node:async_hooks";
import { cache } from "react";
import marketsIndex from "@/data/markets/index.json";
import { formatMoney } from "@/lib/money";

/**
 * Shopify Markets of wearpepper.com (live probe: reference/markets/countries.json, built into src/data/markets by
 * `python -I scripts/markets.py build`). Every country of the header / footer country selector is its own Shopify
 * market (own currency, own FIXED prices — FR $65 -> €81,00, NL €77,00, AU $110 AUD… —, own announcement texts and
 * free-shipping threshold). The United States is the default market: the clone's captured pages are US pages; a
 * country without a market (e.g. Benin) gets the US market, like Shopify.
 *
 * The market of a request is the `localization` cookie (Shopify's; set from the visitor IP on a first visit by
 * src/proxy.ts, changed by the country selector POST /localization), passed by the proxy as `x-pep-country`.
 * Server code reads it synchronously with `currentMarket()`: every entry point (page shell, layout, route handlers)
 * enters it first with `enterMarketFrom(headers)`.
 */

export type MarketCountry = {
  name: string;
  currency: string;
  /** Selector currency symbol ("$", "€", "Kč"…). */
  symbol: string;
  /** Shopify.currency.rate (USD -> currency); the market's prices are fixed, not rate-converted. */
  rate: string;
  marketId: string;
  /** Shop `money_format` in this market (`€{{amount_with_comma_separator}}`). */
  moneyFormat: string;
  /** Theme `window.price.moneyFormat` / `moneyFormatFull` (JS-side formatting of the theme). */
  themeMoneyFormat: string;
  themeMoneyFormatFull: string;
  /** How the theme prints a price in this market (`$${{amount}} AUD`, `€{{amount_with_comma_separator}}`…), as read on the live cards. */
  displayFormat: string;
  /** `money_without_trailing_zeros`: `$110 AUD`, `£68` (not for "," decimals: `€81,00`). */
  stripZeros: boolean;
  /** `data-price-format` of the price blocks (`€[x]`). */
  priceFormat: string;
  /** Free shipping threshold of the market (cents): cart drawer bar, announcement bar (US $125, FR €160, GB £80…). */
  freeShippingThreshold: number;
  /** Flag image of the country selector. */
  flag: string;
};
type MarketsIndex = { defaultCountry: string; countries: Record<string, MarketCountry> };

export const MARKETS = marketsIndex as MarketsIndex;
export const DEFAULT_COUNTRY = MARKETS.defaultCountry;

export type Market = {
  /** Market country (Shopify.country / localization cookie). */
  country: string;
  info: MarketCountry;
  /** US market: the captured pages / prices as they are. */
  isDefault: boolean;
};

/** Country -> market. Countries without a market get the store's default market (Shopify's fallback). */
export function marketFor(country: string | null | undefined): Market {
  const code = (country ?? "").toUpperCase();
  const c = MARKETS.countries[code] ? code : DEFAULT_COUNTRY;
  return { country: c, info: MARKETS.countries[c], isDefault: c === DEFAULT_COUNTRY };
}

export const isMarketCountry = (country: string | null | undefined) => !!country && !!MARKETS.countries[country.toUpperCase()];

/**
 * Two carriers: an AsyncLocalStorage (route handlers: entered at the top of the handler) and a request-scoped React
 * `cache` holder (server components: layout, page and generateMetadata of one request share it). Outside a request,
 * the default market.
 */
const store = new AsyncLocalStorage<Market>();
const requestHolder = cache((): { market?: Market } => ({}));

function heldMarket(): Market | undefined {
  try {
    return requestHolder().market;
  } catch {
    return undefined;
  }
}

/** Market of the request being rendered (default market outside a request). */
export function currentMarket(): Market {
  return store.getStore() ?? heldMarket() ?? marketFor(DEFAULT_COUNTRY);
}

/** Market of a request from its headers (`x-pep-country` set by the proxy, else the `localization` cookie). */
export function marketFromHeaders(h: Headers): Market {
  const header = h.get("x-pep-country");
  if (header) return marketFor(header);
  const loc = (h.get("cookie") ?? "").match(/(?:^|;\s*)localization=([A-Za-z]{2})/)?.[1];
  return marketFor(loc);
}

/** Enter the request's market for the rest of this async flow (pages, layouts, route handlers call it first). */
export function enterMarketFrom(h: Headers): Market {
  const m = marketFromHeaders(h);
  store.enterWith(m);
  try {
    requestHolder().market = m;
  } catch {
    // not in a React render (route handler): the AsyncLocalStorage carries it
  }
  return m;
}

/** Run `fn` inside a given market. */
export function withMarket<T>(m: Market, fn: () => T): T {
  return store.run(m, fn);
}

/** A price as the theme prints it in the market (`$65`, `€81,00`, `$110 AUD`, `1.900,00 CZK`, `₩91,500`). */
export const marketMoney = (cents: number, m: Market = currentMarket()) => formatMoney(cents, m.info.displayFormat, m.info.stripZeros);
/** Shopify `money` filter with the market's shop `money_format` (`€81,00`, `$110.00`). */
export const marketMoneyFormat = (cents: number, m: Market = currentMarket()) => formatMoney(cents, m.info.moneyFormat);

/** Free shipping threshold of the market, cents of its currency (cart drawer "You're … away from free shipping"). */
export const marketFreeShippingThreshold = (m: Market = currentMarket()) => m.info.freeShippingThreshold;
