/** Theme asset folder (local copies of the original customised Dawn bundle, theme t/870). */
export const THEME_ASSETS = "/cdn/shop/t/870/assets";

/**
 * Rendered in the real <head>, before anything else. The `window.Shopify` globals themselves (shop, locale,
 * currency {"active":"USD","rate":"1.0"}, country, theme, routes…) come from the ORIGINAL inline script kept in each
 * page's captured head (src/data/sections/_head__*.html) — a market capture brings its own (currency / country).
 * Only the platform pieces whose loaders are removed are stubbed here:
 * - `Shopify.loadFeatures` (Shopify's feature loader: model viewer / Plyr / consent API) calls back with no error;
 * - `Shopify.Plyr` minimal wrapper of a native <video> for product media.
 */
export const platformStubs = `window.Shopify = window.Shopify || {};
Shopify.loadFeatures = Shopify.loadFeatures || function (features, cb) { if (cb) setTimeout(function () { cb(); }, 0); };
Shopify.Plyr = Shopify.Plyr || function (video) {
  var self = this; this.media = video;
  this.on = function (name, fn) { if (video && video.addEventListener) video.addEventListener(name, fn); };
  this.play = function () { if (video && video.play) video.play(); };
  this.pause = function () { if (video && video.pause) video.pause(); };
  this.destroy = function () {}; return self;
};`;
