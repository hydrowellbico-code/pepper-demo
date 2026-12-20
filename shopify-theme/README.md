# PEPPER — Shopify Online Store 2.0 theme

Installable reproduction of **wearpepper.com** (Pepper's live theme is a heavily customised Dawn — schema "Dawn" 1.2.1,
Dawn ≈ v9/v10 base). The theme ships Pepper's **original theme assets unchanged** (`index.css`, `main.min.css`,
`global.js`, `cart.js`, `product-form.js`, `product-info.js`, `product-swatches.js`, `subcollection.js`, `facets.js`,
`predictive-search.js`, `starter-kit.js`, `media-gallery.js`, the Canela / ABC Whyte / Moret fonts…) and every Liquid
section outputs the **same markup as the live store**, so the header, mega menu, mobile drawer, search drawer, cart
drawer, swatches, size pickers, sub-collection tabs, filters, sliders and accordions behave like the original.

Package: **`PEPPER-1.0.0.zip`** (theme folders at the zip root). Nothing was uploaded to any store.

Only five asset edits were needed to make the store-independent version (all documented in the files):
`index.css` / `main.min.css` font + logo URLs made relative (were absolute wearpepper.com CDN URLs),
`constants.js` Storefront token now read from **Theme settings → Pepper — storefront & integrations** (was Pepper's
private token), `product-swatches.js` / `custom-accordion.js` absolute wearpepper.com origins → current store. Seven
CSS files that the live pages link but that 404 on the live store too (`component-card.css`, `section-button.css`…)
exist as empty files so the links resolve.

## 1. Install

1. Admin → **Online Store → Themes → Add theme → Upload zip file** → `PEPPER-1.0.0.zip`.
2. **Content → Files → Upload files**: everything in `../shopify-files/` (images + 7 videos, original file names —
   templates reference them as `shopify://shop_images/<name>` / `shopify://files/videos/<name>`; keep the names).
   When the live master file was never captured, the largest captured rendition is provided under the original name.
3. Create the catalogue, collections, menus, pages, metafield + metaobject definitions and values listed below
   (all values are in `setup/*.json`, see §6), assign the product / collection / page templates (§3–§5).
4. **Theme settings → Pepper — storefront & integrations**: paste a Storefront API access token (colour swatches and
   bundle components are loaded with the Storefront API exactly like the live store). Optional: Loop Returns key.
5. Install the apps (§7) and drop their app blocks into the empty **Apps** slots.
6. Customize → check → Publish.

## 2. What is editable in the editor ("Personnaliser")

Every section is a real section with a readable name, settings and blocks — no raw-HTML blobs:
- **Header group**: *Scrolling announcement bar* (messages = blocks), *Header* (logo, menus as `link_list`, mega-menu
  cards / promo images = blocks with desktop + mobile image, mobile drawer cards & links = blocks, colours, sizes).
- **Footer group**: *Footer* (menus, newsletter texts, social links from Theme settings, legal links).
- Static sections (same ids as the live store, required by `cart.js` / `predictive-search.js`): *Search drawer*
  (popular searches, help links = blocks), *Cart drawer* (free-shipping bar, texts, upsell slots).
- Home / content: *Hero slider* (slides = blocks: desktop image **and mobile image**, heading with desktop/mobile font
  sizes, text, button colours, link), *Rotating text*, *Category cards*, *Rich text*, *Image with text*, *Perks banner*,
  *Feature row*, *Multicolumn*, *Stories*, *Image banner*, *Main text*, *Video carousel*, *Tabbed content*, buttons…
- Collections: *Collection banner* / *banner text*, *Hero columns*, *Product categories list*, *Collection product grid*
  (breadcrumbs, filter groups / facets = blocks, sort, sub-collection tabs), *API collection* (grid reloaded by
  `subcollection.js`), *Featured collection*, *Story grid*, *Icons grid*, *Before / after compare*, *Product image grid*,
  *Multi shop carousel*, *Styles comparison slider*.
- Product: *Main product* (gallery, breadcrumbs, title/subtitle, price, Judge.me badge block, swatches, size pickers,
  size chart modal, add to cart + sticky bar, Klarna, bundle upsell, accordions — every label is a setting; per-product
  content comes from product data/metafields like on the live store), *Product model images*, *Collection fit feature*
  (cotton pepper fit), *Shipping & returns*, *Accordion*, *Custom accordion*, *Waitlist* (Klaviyo back-in-stock ids are
  settings), *Style comparison*, *Bundle builder* (starter kit / custom packs), *Hero columns slider*.
- Pages: Fit guide (hero, before/after, size charts as editable tables, calculator, international sizes…), About,
  Creator program, Press, Returns, Email sign-up, Rivo loyalty / referral pages, Answers hub, size quiz.
- Every non-main section has a preset (Add section). Theme settings are organised like Dawn (logo/favicon, colour
  schemes with Pepper's 7 schemes, typography, layout, buttons, inputs, cards, media, popups, drawers, badges, social
  media, search, currency, cart) + *Pepper — storefront & integrations* and *Pepper — bundle discounts*
  (`window.discounts` used by the cart / bundle scripts).

## 3. Product templates
Assign in Products → product → Theme template (full list per product in `setup/assignments.json`).

| Template | Products |
| --- | --- |
| `product` | `all-over-lace-lift-up-bra-black`, `all-over-lace-lift-up-bra-cherie`, `all-over-lace-lift-up-bra-ecru`, `all-over-lace-lift-up-bra-sand`, `cameo-balconette-lift-up-bra-black`, `cameo-balconette-lift-up-bra-buff`, `cameo-balconette-lift-up-bra-duo-midnight-leo-black`, `cameo-balconette-lift-up-bra-duo-midnight-leo-buff`, `cameo-balconette-lift-up-bra-ecru`, `cameo-balconette-lift-up-bra-midnight-leo` ... (+150) |
| `product.accessories` | `gift-card`, `hair-scrunchie-cabana-riviera-white`, `hair-scrunchie-isla`, `laundry-bag`, `memoi-thigh-high-stockings-nude`, `nippies-skin-adhesive-reusable-nipple-covers-creme`, `pepper-petals-3-pack-buff`, `pepper-petals-3-pack-fawn`, `satin-travel-set-ballet`, `sculpting-headband` ... (+2) |
| `product.best-of-you-custom-pack` | `best-of-you-custom-pack` |
| `product.bundle` | `the-classic-all-you-bra-trio-3-pack`, `the-lift-up-bra-trio-3-pack`, `the-limitless-wirefree-bra-trio-3-pack` |
| `product.bundle-kit-jaclyn-s-favorites-bundle` | `jaclyn-s-favorites-custom-pack` |
| `product.bundle-kit-lifted-loved-bundle` | `lifted-loved-custom-pack` |
| `product.bundle-kit-pepper-icons` | `pepper-icons-bundle` |
| `product.bundle-kit-wirefree-bundle` | `the-wirefree-custom-pack` |
| `product.cameo-balconette-3-pack` | `cameo-balconette-lift-up-bra-trio-bundle` |
| `product.cotton-bikini-3-pack` | `cotton-bikini-custom-3-pack` |
| `product.cotton-bikini-5-pack` | `cotton-bikini-custom-5-pack` |
| `product.cotton-lu-bra-trio-bundle` | `supima-cotton-lift-up-bra-trio-bundle` |
| `product.cotton-thong-3-pack` | `cotton-string-thong-custom-3-pack` |
| `product.cotton-thong-5-pack` | `cotton-string-thong-custom-5-pack` |
| `product.effortless-bikini-3-pack` | `effortless-lace-bikini-3-pack` |
| `product.effortless-bikini-5-pack` | `effortless-lace-bikini-5-pack` |
| `product.fall-occasions-bundle` | `fall-occasions-bundle` |
| `product.lift-up-capsule-bundle` | `lift-up-capsule-bundle` |
| `product.lrlub-3-pack` | `lace-racerback-lift-up-bra-trio-bundle` |
| `product.new-ui` | `lift-up-bra-plume-lace-bikini-bundle`, `the-all-over-lace-lift-up-bra-lace-string-thong-bundle` |
| `product.no-show-hiphugger-3-pack` | `no-show-hiphugger-custom-3-pack` |
| `product.no-show-hiphugger-5-pack` | `no-show-hiphugger-custom-5-pack` |
| `product.no-show-thong-3-pack` | `no-show-thong-custom-3-pack` |
| `product.no-show-thong-5-pack` | `no-show-thong-custom-5-pack` |
| `product.sayb-trio-bundle` | `signature-all-you-bra-trio-bundle` |
| `product.sccb-cls-bundle` | `supima-cotton-cami-bra-cotton-lounge-short-set` |
| `product.sculpting-contour-bra` | `sculpting-contour-bra-black` |
| `product.sculpting-legging` | `sculpting-legging-black` |
| `product.sculpting-shrug` | `sculpting-shrug-olive` |
| `product.scwb-3-pack` | `supima-cotton-wirefree-bra-trio-bundle` |
| `product.scwb-cls-bundle` | `supima-cotton-wirefree-bra-cotton-lounge-short-set` |
| `product.slb-3pack` | `signature-lace-bikini-3-pack` |
| `product.sstb-3-pack` | `simply-smooth-t-shirt-bra-trio-3-pack` |
| `product.the-chelsea-bundle` | `the-chelsea-bundle` |
| `product.underwear` | `cheeky-string-bikini-black`, `cheeky-string-bikini-cabana-riviera-white`, `cheeky-string-bikini-parasol-azure-white`, `cheeky-string-bikini-riviera`, `cheeky-string-bikini-tigris`, `cheeky-string-bikini-zest`, `classic-bikini-black`, `classic-bikini-cabana-riviera-white`, `classic-bikini-gingham`, `classic-bikini-isla` ... (+77) |

## 4. Collection templates

| Template | Collections |
| --- | --- |
| `collection` | `maxi-sarong-colors`, `panties` |
| `collection.all-lace-collection` | `lace-collection` |
| `collection.bestsellers` | `best-sellers-1` |
| `collection.bestsellers-returning` | `pepper-bestsellers` |
| `collection.black-friday-sale` | `black-friday-sale` |
| `collection.bra-style-guide` | `bra-style-guide` |
| `collection.bra-subcategory` | `accessories`, `bikinis-and-hiphuggers`, `black-bras`, `built-in-bra-tops-bodysuits`, `cotton-underwear`, `easy-gifting`, `garter-belts-and-accessories`, `lace-underwear`, `lightly-lined`, `lingerie-bras` ... (+17) |
| `collection.bra-subcategory-sets` | `bundles` |
| `collection.bras` | `bras` |
| `collection.bridal-collection` | `bridal-collection` |
| `collection.cameo-balconette-bra` | `cameo-balconette-lift-up-bra-collection` |
| `collection.corded-lace-collection` | `corded-lace-collection` |
| `collection.crm-ally-lewber` | `crm-influencer-ally-lewber` |
| `collection.crm-chelseaasoflate` | `crm-influencer-chelseasoflate` |
| `collection.effortless-lace-collectio` | `effortless-lace-collection` |
| `collection.elemental-ease` | `elemental-ease-collection` |
| `collection.fall-edit` | `fall-occasions-edit-bras` |
| `collection.fall-occasions-edit` | `fall-occasions-edit` |
| `collection.gift-shop` | `gift-shop` |
| `collection.hot-tropics` | `hot-tropics` |
| `collection.influencer-ally-lewber` | `influencer-ally-lewber` |
| `collection.influencer-amanda-stanton` | `crm-influencer-amanda-stanton`, `influencer-amanda-stanton` |
| `collection.influencer-andrea-hannema` | `crm-influencer-andrea-hannemann`, `influencer-andrea-hannemann` |
| `collection.influencer-caitlyn-bilbo` | `influencer-caitlyn-kirkland-bilbo` |
| `collection.influencer-caitlyn-warako` | `crm-influencer-caitlyn-warakomski`, `influencer-caitlyn-warakomski` |
| `collection.influencer-candidly-chan` | `crm-influencer-candidly-chan`, `influencer-candidly-chan` |
| `collection.influencer-christina-mart` | `crm-influencer-christina-martinez`, `influencer-christina-martinez` |
| `collection.influencer-kristin` | `crm-influencer-kristin-pressley`, `influencer-kristin-pressley` |
| `collection.influencer-madison-messer` | `crm-influencer-madison-messer`, `influencer-madison-messer` |
| `collection.influencer-tasha-ball` | `crm-influencer-tasha-ball`, `influencer-tasha-ball` |
| `collection.la-vie` | `la-vie` |
| `collection.leisure` | `leisure` |
| `collection.lingerie` | `lingerie` |
| `collection.new-arrivals` | `new-arrivals` |
| `collection.next-level-neutrals` | `next-level-neutrals` |
| `collection.plume-lace-collection` | `plume-lace-collection` |
| `collection.prow-swim-test` | `prow-swim` |
| `collection.retro-riviera` | `retro-riviera` |
| `collection.sale` | `sale` |
| `collection.sale-bestsellers` | `sale-bestsellers` |
| `collection.sale-bras` | `sale-bras` |
| `collection.sale-bundles` | `labor-day-sale-extra-savings` |
| `collection.sale-lingerie` | `sale-lingerie` |
| `collection.sale-swim` | `sale-swim` |
| `collection.sale-underwear` | `sale-underwear` |
| `collection.shop-all` | `all-products` |
| `collection.shop-all-merch-test` | `all` |
| `collection.signature-lace-collection` | `signature-lace-collection` |
| `collection.simply-smooth-t-shirt-bra` | `smooth-collection` |
| `collection.spring-edit` | `spring-edit` |
| `collection.swim-bottoms` | `swim-bottoms` |
| `collection.swim-tops` | `swim-tops` |
| `collection.the-lounge-shop` | `the-lounge-shop` |
| `collection.underwear` | `underwear` |
| `collection.underwear-subcategory` | `bikini`, `hiphugger`, `thong`, `undies-bundles` |
| `collection.vacation-edit` | `vacation-edit` |
| `collection.valentines-2026` | `love-story-edit` |

## 5. Pages, blogs, menus

| Template | Pages |
| --- | --- |
| `page` | `a-list-creator-program-terms-conditions`, `accessibility`, `cookies-policy`, `data-subject-access-request-form`, `faq`, `international-gdpr`, `our-commit-to-accessibility`, `pepper-size-quiz`, `sign-up`, `size-quiz-results` ... (+2) |
| `page.ambassadors-new` | `creatorprogram`, `lift-up-bra` |
| `page.answers-hub` | `answers-hub` |
| `page.details` | `about` |
| `page.email-sign-up` | `email-sign-up` |
| `page.fit-guide-new` | `fit-guide` |
| `page.growth-offer` | `new-customer-welcome-offer` |
| `page.hot-tropics-teaser` | `hot-tropics-teaser` |
| `page.legal-guarantee-of-confor` | `legal-guarantee-of-conformity` |
| `page.press` | `press` |
| `page.return-and-exchange` | `returns-exchanges` |
| `page.rivo-loyalty-landing-page` | `pepper-rewards` |
| `page.rivo-referral-landing-page` | `refer-a-friend` |
| `page.test-page` | `lift-up-bra-page` |
| `page.without-title` | `size-quiz` |

Other templates: `index`, `cart` (the live /cart is a JS redirect to `/#cart-open`), `search`, `404`, `list-collections`, `blog`, `article`, `customers/*` (login, register, account, addresses, order, activate_account, reset_password), `password`, `gift_card.liquid`.

**Menus** (Online Store → Navigation; handles used by the header / footer settings; links in `setup/menus.json`):
`main-menu` (desktop nav: Shop, Bundle & Save, Holiday Gift Shop, Bestsellers, Fit Guide, Sale — mega menus),
`mobile-menu`, `mobile-menu-links`, `footer-shop`, `footer-about-us`, `footer-here-to-help`.

Page bodies (FAQ, policies…) are in `setup/pages.json`. Blogs `answers` and `small-talk` (blog metafield
`custom.subtitle`). Policies: Settings → Policies.

## 6. Product data: metafields and metaobjects

The live theme drives per-product content with tags and metafields; the theme uses the same. Definitions to create
(Settings → Custom data) — values for every captured product / collection are in `setup/metafields.json` and
`setup/metaobjects.json` (ready for an import script / Matrixify):

| Owner | Metafield | Type | Used for |
| --- | --- | --- | --- |
| Product | `custom.colors_collection` | collection reference | colour swatches (`product-swatches.js`, Storefront API) |
| Product | `custom.size_chart` | metaobject `size_chart` | size chart modal (tables, calculator, how to measure) |
| Product | `custom.accordion_items`, `custom.fit_tips` | list of metaobject `pdp_accordion_item` | product info accordion |
| Product | `custom.bundle_upsell` | metaobject `pdp_bundle_upsell` | "Bundle & save" card |
| Product | `custom.headline` | rich text | headline under the price |
| Product | `custom.breadcrumb_collection` | collection reference | breadcrumb category |
| Product | `custom.fabrications`, `custom.fabric_selector` | list of metaobject `fabrication`, boolean | fabric selector |
| Product | `custom.bundle_items` | list of product reference | bundle components (line item properties) |
| Product | `custom.card_description`, `custom.badges`, `custom.filters` | text, metaobject `badge`, list of metaobject `filter` | product cards, collection filters |
| Product | `custom.styles_comparison`, `custom.utm_media`, `custom.limited_time_offer`, `custom.hide_returns_message`, `custom.backup_option`, `custom.colors_count` | various | PDP details |
| Product | `pepper.model_images`, `pepper.model_images_heading`, `pepper.model_captions`, `pepper.hide_save_badge` | images / text / boolean | "See the fit" section, cards |
| Product | `judgeme.badge` | written by Judge.me | star badges (cards, PDP) |
| Collection | `custom.banner_title`, `custom.banner_subtitle`, `custom.breadcrumb_title`, `custom.breadcrumb_root_label`, `custom.card_full_title`, `custom.split_product_colors`, `custom.featured_block`, `custom.grid_blocks`, `custom.split_sale` | text / boolean / metaobjects `collection_featured_block`, `collection_grid_block` | banners, breadcrumbs, grid promo tiles, sale colour split |
| Collection | `custom.hidden_filters` (comma-separated filter ids), `custom.show_filters` (boolean) | text / boolean | per-collection filter facets on shared collection templates |
| Collection (colour collection) | `custom.split_sale` | boolean | "Labor Day Sale Colors" swatch split (racerback colours) |
| Product | `pepper.hide_collection_feature` | boolean | hides the "Collection fit feature" slides on a product (4 Supima products) |
| Swatch | metaobject `swatch` (`name`, `code`) | | colour dots |

Product tags used like on the live store: `card_description:…`, `Subtitle: …`, `label_<TEXT>_#hex`, `Color_<Name>: #hex`,
`buy:N for:X` (Mix & Match badge), `bundle_collection:…`, `button_note:…`, `product_upsell_<handle>`.

## 7. Apps (their widgets are app blocks, not theme code)

| App | Where | What to do |
| --- | --- | --- |
| Judge.me | PDP review widget, star badges | Install, enable the app embed, add the *Review widget* block in the product templates' **Apps** section; badges read `judgeme.badge` |
| Rebuy | "Goes Great With", "More to Love", "Recently viewed" (PDP, collections) | Install, add the Rebuy widget blocks in the **Apps** sections (loading skeletons are theme code) |
| Rivo | Loyalty / referral pages, favourites hearts | Install, enable the embed, add the Rivo blocks listed in each *Rivo* section |
| Klaviyo | Pop-ups, sign-up forms, back-in-stock | Install, enable onsite embed; set the list / company ids in the *Waitlist* and *Sign up* sections |
| Gorgias | FAQ help center (iframe), chat | The help-center loader is part of the FAQ page body; enable the chat embed |
| Digioh, Social Snowball, Intelligems, Osano, Global-e, Redo, Loop | quiz, affiliate page, A/B tests, consent, cross-border, returns | Install if needed; the theme keeps the hooks / classes these apps use |

## 8. Notification e-mails
See `../shopify-notifications/README.md` (13 templates + previews).

## 9. How it was verified (no store needed)

- **Shopify Theme Check** (official `@shopify/cli theme check`): **0 errors** (60 warnings: legacy `img_url` kept where the
  live markup uses `_90x`-style URLs, settings count, preload hints, a few unclosed-element warnings on markup copied
  from the live store).
- `check_theme.py` (template / section-group / settings_data consistency, block types, setting ids, range steps,
  label lengths, image files, render targets): **0 errors**.
- Local Liquid renderer (liquidjs + Shopify tags/filters/objects, catalogue from the capture) serving this theme, then:
  - section-by-section text / image / link / structure diff of **all 426 captured pages** vs the live server HTML:
    5 246 sections identical; 910 differences are app content (Judge.me / Rebuy / Klaviyo blocks, Rivo widgets) that
    the theme leaves to the apps; ~100 are data-only (image alt texts edited on the live store since the catalogue
    export, a dangling breadcrumb collection reference, search ranking, breadcrumb labels on 4 collections);
  - full-page pixel comparison vs the pixel-identical Next clone at 390 and 1440 (home, collections, product types,
    cart drawer, mobile menu, search, FAQ, fit guide, about, login, 404).

Tooling (not shipped in the zip): `../../pepper-theme-tools/` (renderer `serve.mjs`, `compare.py`, `vbatch.py`,
`check_theme.py`, `theme_check.sh`, build scripts) and `setup/` (store data: menus, pages, metafields, metaobjects,
template assignments, collection product lists).
