import "server-only";
import { currentMarket } from "@/lib/market";
import { registerChromePatch } from "./chrome";

/**
 * App widgets (PRODUCT + CART area): the apps' own stylesheets + the local runtime that rebuilds their widgets
 * (public/js/pepper-apps.js: Judge.me badges / review widget, Rebuy widgets, Rivo hearts, Redo toggle, Klaviyo
 * waitlist stub). Loaded on every page with the footer group, after the theme stylesheets like the apps load theirs.
 */
/**
 * LoyaltyLion SDK stub: the theme's cart drawer (cart.js `loyalty-points-cart`) calls `loyaltylion.ui.refresh()` and
 * counts the points of the lines' `.loyalty-points-cart` spans, which the SDK leaves empty for a visitor: "Earn 0
 * points" like the live drawer. Inline, so it exists before the deferred theme scripts upgrade the drawer.
 */
const LOYALTYLION_STUB =
  "<script>window.loyaltylion=window.loyaltylion||{ui:{refresh:function(){}},on:function(e,f){if(e==='ready'&&f)setTimeout(f,0)}};</script>";

const APP_ASSETS = [
  LOYALTYLION_STUB,
  '<link rel="stylesheet" href="/cdn/apps/judgeme/review-widget.css">',
  '<link rel="stylesheet" href="/cdn/apps/rebuy/rebuy.css">',
  '<script src="/js/pepper-apps-assets.js" defer></script>',
  '<script src="/js/pepper-apps.js" defer></script>',
].join("");

/** Redo's page style (hides the theme checkout button for its toggle): US market only, like the toggle itself. */
const REDO_PAGE_CSS = '<link rel="stylesheet" href="/cdn/apps/redo/redo-page.css">';

registerChromePatch(
  "footer",
  (html) => (html.includes("/js/pepper-apps.js") ? html : `${html}${APP_ASSETS}${currentMarket().country === "US" ? REDO_PAGE_CSS : ""}`),
  "apps",
);
