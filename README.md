# Pepper — rebuild of a Shopify store (Next.js + Liquid OS 2.0 theme)

**Live demo: https://hydrowellbico-code.github.io/pepper-demo/**

![Demo home page](docs/home.jpg)

![Product page](docs/product.jpg)

Faithful rebuild of the **Pepper** lingerie store (heavily customized Dawn theme), delivered in two parts:

1. **A Next.js front-end clone** (`src/`) that renders the store's 430 pages (home, 96 collections,
   294 product pages, content pages, blog, search, cart, policies, 404) from the original section markup,
   with the theme's original JavaScript wired to **local route handlers** that mimic the
   Shopify APIs: `/cart.js` and `/cart/*.js`, `/products/<handle>.js`, Section Rendering API (`?section_id=` /
   `?sections=`), predictive search, Storefront GraphQL (color swatches), Judge.me widgets (reviews:
   sorting, filters, pagination) and Rebuy (recommendations), country selector (Shopify Markets: currency and price per country).
2. **An installable Shopify Liquid theme** (`shopify-theme/`, Online Store 2.0, ~100 sections, ~100 snippets,
   123 templates) that reproduces the same store in the theme editor.

## The Liquid theme (`shopify-theme/`)

- **OS 2.0 architecture**: `layout/theme.liquid`, section groups `header-group.json` / `footer-group.json` /
  `overlay-group.json`, JSON templates per type (`product.*.json` ×35, `collection.*.json` ×57, `page.*.json`,
  `customers/*.json`, `gift_card.liquid`, `password.json`), `config/settings_schema.json` + `locales/`.
- **Header and navigation**: scrolling announcement bar (`scrollable-nanobar`, messages as blocks), header with
  mega menu (cards and promo visuals as blocks, desktop + mobile image), mobile drawer, country selector
  (`header-country-dropdown`), predictive search drawer (`search-drawer`).
- **Product page** (`main-product` + `pdp-*` snippets): media gallery, breadcrumb, price and compare-at price
  (`pdp-price`, `pdp-ab-price`), color swatches (`pdp-swatches`, loaded via the Storefront API like the
  original), size selectors (`pdp-option-fieldsets`), size guide and calculator in a modal
  (`pdp-size-chart`, `pdp-size-calculator`, `pdp-size-conversion-table`), Judge.me badge, Klarna, bundle upsell
  (`pdp-bundle-upsell`, `pdp-bundle-items`), accordions, Klaviyo waitlist (`waitlist`), product JSON-LD.
- **Ajax cart drawer** (`cart-drawer`, `cart-drawer-line`, `cart-drawer-set`): free-shipping bar,
  quantities, upsell, bundle discounts (`window.discounts`).
- **Collections**: banners, product grid with filters/facets as blocks, sorting, sub-collection tabs
  reloaded by `subcollection.js` (`api-collection`), product cards (`card-product`), style comparator.
- **Pages**: size guide (editable tables, calculator, international sizes), about, ambassador
  program, Rivo loyalty/referral pages, answers hub, size quiz, returns and exchanges.
- **Modular content**: hero slider (dedicated mobile image), rotating texts, category cards, multicolumn,
  video carousel, before/after, stories… Every non-main section has a preset ("Add section").
- **Setup data** in `shopify-theme/setup/` (menus, collections, pages, metafields, metaobjects,
  template assignment) and an installable archive `PEPPER-1.0.0.zip`. Details are in
  [`shopify-theme/README.md`](shopify-theme/README.md).

## Online version (GitHub Pages)

The Next.js app is server-rendered (route handlers, market cookies), which doesn't fit
`output: "export"`. The demo is therefore produced by `scripts/static/export.mjs`, which crawls the production server
(`next build && next start`) and writes a static site:

- each page as static HTML (US market), paths prefixed with `/pepper-demo/`;
- the responses the theme's JavaScript needs, pre-rendered: product JSON, `api-collection` collection
  grids, Rebuy recommendations, search suggestions, recorded Storefront responses;
- images re-encoded for publication (`scripts/static/compress.mjs`, same path), videos scaled down to 720p;
- `scripts/static/shim.js` redirects the theme's calls to these files and computes the Judge.me reviews in the
  browser (sorting, rating filter, search, pagination).

Disabled in the demo: add to cart, checkout, newsletter signup, country change (message
"Portfolio demo"), as well as collection filters (the grid stays unfiltered). No tracking script,
no API key; pages are `noindex`.

```bash
npm ci
npm run dev                      # full clone with route handlers (requires the public/ media folder, not versioned)
npm run build && npx next start -p 3999 &
npm run export:static            # -> out/ (static site)
```

## Stack

Next.js 16 (App Router, route handlers, proxy), React 19, TypeScript · Shopify Liquid, Online Store 2.0, JSON
templates, Section Rendering API, Storefront API · original JavaScript of the customized Dawn theme.

---

Rebuilt for portfolio purposes only; the brand and its content belong to their respective owners. This is not the official site and no purchase is possible.
