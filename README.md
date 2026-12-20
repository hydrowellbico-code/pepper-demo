# Pepper — reproduction d'une boutique Shopify (Next.js + thème Liquid OS 2.0)

**Démo en ligne : https://hydrowellbico-code.github.io/pepper-demo/**

![Accueil de la démo](docs/home.jpg)

![Fiche produit](docs/product.jpg)

Reproduction fidèle de la boutique de lingerie **Pepper** (thème Dawn fortement personnalisé), en deux livrables :

1. **Un clone front-end en Next.js** (`src/`) qui rend les 430 pages de la boutique (accueil, 96 collections,
   294 fiches produit, pages de contenu, blog, recherche, panier, politiques, 404) à partir du balisage d'origine des
   sections, avec le JavaScript d'origine du thème branché sur des **route handlers locaux** qui imitent les API
   Shopify : `/cart.js` et `/cart/*.js`, `/products/<handle>.js`, Section Rendering API (`?section_id=` /
   `?sections=`), recherche prédictive, Storefront GraphQL (pastilles de couleur), widgets Judge.me (avis :
   tri, filtres, pagination) et Rebuy (recommandations), sélecteur de pays (Shopify Markets : devise et prix par pays).
2. **Un thème Shopify Liquid installable** (`shopify-theme/`, Online Store 2.0, ~100 sections, ~100 snippets,
   123 templates) qui reproduit la même boutique dans l'éditeur de thème.

## Le thème Liquid (`shopify-theme/`)

- **Architecture OS 2.0** : `layout/theme.liquid`, groupes de sections `header-group.json` / `footer-group.json` /
  `overlay-group.json`, templates JSON par type (`product.*.json` ×35, `collection.*.json` ×57, `page.*.json`,
  `customers/*.json`, `gift_card.liquid`, `password.json`), `config/settings_schema.json` + `locales/`.
- **En-tête et navigation** : barre d'annonces défilante (`scrollable-nanobar`, messages en blocs), header avec
  méga-menu (cartes et visuels promo en blocs, image desktop + mobile), tiroir mobile, sélecteur de pays
  (`header-country-dropdown`), tiroir de recherche prédictive (`search-drawer`).
- **Fiche produit** (`main-product` + snippets `pdp-*`) : galerie média, fil d'Ariane, prix et prix barré
  (`pdp-price`, `pdp-ab-price`), pastilles couleur (`pdp-swatches`, chargées via la Storefront API comme
  l'original), sélecteurs de taille (`pdp-option-fieldsets`), guide et calculateur de taille en modale
  (`pdp-size-chart`, `pdp-size-calculator`, `pdp-size-conversion-table`), badge Judge.me, Klarna, upsell de lots
  (`pdp-bundle-upsell`, `pdp-bundle-items`), accordéons, liste d'attente Klaviyo (`waitlist`), JSON-LD produit.
- **Panier tiroir Ajax** (`cart-drawer`, `cart-drawer-line`, `cart-drawer-set`) : barre de livraison offerte,
  quantités, upsell, remises de lots (`window.discounts`).
- **Collections** : bannières, grille produits avec filtres/facettes en blocs, tri, onglets de sous-collections
  rechargés par `subcollection.js` (`api-collection`), cartes produit (`card-product`), comparateur de styles.
- **Pages** : guide des tailles (tableaux éditables, calculateur, tailles internationales), à propos, programme
  ambassadrices, pages fidélité/parrainage Rivo, hub de réponses, quiz de taille, retours et échanges.
- **Contenu modulable** : hero slider (image mobile dédiée), textes rotatifs, cartes catégories, multicolonnes,
  carrousel vidéo, avant/après, stories… Chaque section non principale a un preset (« Ajouter une section »).
- **Données de mise en place** dans `shopify-theme/setup/` (menus, collections, pages, métachamps, métaobjets,
  affectation des templates) et archive installable `PEPPER-1.0.0.zip`. Le détail est dans
  [`shopify-theme/README.md`](shopify-theme/README.md).

## Version en ligne (GitHub Pages)

L'application Next.js est rendue côté serveur (route handlers, cookies de marché), ce qui ne correspond pas à
`output: "export"`. La démo est donc produite par `scripts/static/export.mjs`, qui parcourt le serveur de production
(`next build && next start`) et écrit un site statique :

- chaque page en HTML statique (marché US), chemins préfixés par `/pepper-demo/` ;
- les réponses dont le JavaScript du thème a besoin, pré-rendues : JSON produit, grilles `api-collection` des
  collections, recommandations Rebuy, suggestions de recherche, réponses Storefront enregistrées ;
- images réencodées pour la publication (`scripts/static/compress.mjs`, même chemin), vidéos ramenées en 720p ;
- `scripts/static/shim.js` redirige les appels du thème vers ces fichiers et calcule les avis Judge.me dans le
  navigateur (tri, filtre par note, recherche, pagination).

Désactivé dans la démo : ajout au panier, paiement, inscription newsletter, changement de pays (message
« Démo portfolio »), ainsi que les filtres de collection (la grille reste non filtrée). Aucun script de suivi,
aucune clé d'API ; pages en `noindex`.

```bash
npm ci
npm run dev                      # clone complet avec route handlers (nécessite le dossier public/ des médias, non versionné)
npm run build && npx next start -p 3999 &
npm run export:static            # -> out/ (site statique)
```

## Stack

Next.js 16 (App Router, route handlers, proxy), React 19, TypeScript · Shopify Liquid, Online Store 2.0, JSON
templates, Section Rendering API, Storefront API · JavaScript d'origine du thème Dawn personnalisé.

---

Reproduction réalisée à des fins de portfolio ; la marque Pepper, les visuels et les contenus appartiennent à leurs
propriétaires. Ce n'est pas le site officiel et aucun achat n'est possible.
