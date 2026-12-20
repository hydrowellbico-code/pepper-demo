import "server-only";
import { bundleOf, cartJson, setOf, readCart, type CartItem, type CartJson } from "@/lib/cart";
import { findVariant, localImage, productJs } from "@/lib/product";
import { capturedPages, readSection } from "@/lib/sections";
import { SHIPPING_RATE, freeShippingThreshold, money } from "@/lib/shop-money";
import { currentMarket } from "@/lib/market";
import { formatMoney } from "@/lib/money";
import { registerChromePatch } from "./chrome";
import { registerSectionRenderer } from "./registry";
import { ICON_CLOSE, ICON_MINUS, ICON_PLUS, KLARNA_INFO, KLARNA_LOGO, SPINNER, TOOLTIP_INFO } from "./cart-icons";

/**
 * Cart drawer + header cart bubble (PRODUCT + CART area), rendered from the cookie cart:
 *  - `cart-drawer` section: the theme's cart-drawer markup (reference/states/cart-drawer-live-undies-3.html, live
 *    section with items; the empty state is the captured static section), for the page itself (chrome patch) and the
 *    Section Rendering API (`/cart?section_id=cart-drawer`, `sections: ["cart-drawer", …]` of /cart/add.js…);
 *  - `cart-icon-bubble` section and the header icon (count bubble).
 * The drawer's Rebuy widget (280842) is rendered client-side like the app does (public/js/pepper-apps.js).
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** `data-price-format` of the price blocks in the current market (`$[x]`, `€[x]`, `$[x] CAD`). */
const priceFormat = () => currentMarket().info.priceFormat || "$[x]";

/** Markets whose drawer offers Klarna ("4 interest free payments", live captures of every market). */
const KLARNA_MARKETS = new Set(["US", "AT", "AU", "BE", "CA", "DE", "DK", "ES", "FR", "GB", "IT", "NL", "NO", "SE"]);

/**
 * `data-gwp-cart-total` (read by the theme's gift-with-purchase script): the cart total without currency, decimals
 * with a point (live: US "55.00", FR "68.00", CZ "1600.00", MX "1,300.00", JP "10600", KR "77400").
 */
function gwpTotal(cents: number) {
  const placeholder = (currentMarket().info.moneyFormat.match(/\{\{\s*(\w+)\s*\}\}/) ?? [])[1] ?? "amount";
  const text = formatMoney(cents, `{{${placeholder}}}`);
  // as the live drawers print it per money format (SE "75900", JP "10600", CZ "1600.00", MX "1,300.00")
  if (/space_separator/.test(placeholder)) return text.replace(/[^\d]/g, "");
  if (/no_decimals/.test(placeholder)) return text.replace(/,/g, "");
  if (/comma_separator/.test(placeholder)) return text.replace(/[.\s]/g, "").replace(",", ".");
  return text;
}

/** Theme `price-a-b` snippet (control / Intelligems test spans). */
const abPrice = (cents: number) => `

	<span class="price-a-b-control">${money(cents)}</span>
	<span class="price-a-b-test hidden"></span>



`;

/** Theme `price` snippet, small size (cart lines). */
function priceSnippet(productId: number, price: number, compareAt: number | null) {
  if (compareAt && compareAt > price) {
    return `


	<div
		class="price price__holder price--small "
		data-price-format="${priceFormat()}"
		data-info-price="${price}"
	>
		<div class="price__container ${currentMarket().isDefault ? "" : "rows"}">
				<span class="visually-hidden visually-hidden--inline">Sale price</span>

				<span
					class="igPrice a-b-control price-item price-item--sale "
					data-product-id="${productId}"
				>${money(price)}</span>
				<span
					class="igPrice price-item price-item--sale hidden "
					data-lion-price-for-product-id="${productId}"
					data-product-id="${productId}"
				>${money(price)}</span>

				<span
					class="hidden loyalty-points-cart"
					data-lion-points-for-product-id="${productId}"
				></span>

				<span class="visually-hidden visually-hidden--inline">Regular price</span>
				<s data-product-id="${productId}" class="igComparePrice price-item price-item--regular">${money(compareAt)}</s></div>
	</div>


`;
  }
  return `


	<div
		class="price price__holder price--small "
		data-price-format="${priceFormat()}"
		data-info-price="${price}"
	>
		<div class="price__container ${currentMarket().isDefault ? "" : "rows"}">


				<span class="visually-hidden visually-hidden--inline">Regular price</span>
				<span
					class="igPrice price-item price-item--regular"
					data-lion-price-for-product-id="${productId}"
					data-product-id="${productId}"

				>${money(price)}</span>
				<span
					class="hidden loyalty-points-cart"
					data-lion-points-for-product-id="${productId}"
				></span>
			</div>
	</div>


`;
}

/** Product title without its colour (the Intelligems "a-b-test" line title): "Classic All You Bra Buff" -> "Classic All You Bra ". */
function titleWithoutColor(item: CartItem) {
  const color = item.options_with_values.find((o) => /^colou?r$/i.test(o.name))?.value;
  return color && item.product_title.endsWith(color) ? item.product_title.slice(0, -color.length) : item.product_title;
}

function mixMatchLabel(item: CartItem) {
  const found = findVariant(item.variant_id);
  const tag = found?.product.tags.find((t) => /^buy:\d+ for:\d+$/i.test(t));
  if (!tag) return "";
  const [, n, x] = tag.match(/^buy:(\d+) for:(\d+)$/i)!;
  return `\n<div class="cart-item__mix-match abc-whyte-book text-12 lh-15">Mix & Match ${n} for ${money(Number(x) * 100)}</div>\n`;
}

type Row = {
  /** "1" or "1-2-3" (positions of the lines in the cart). */
  index: string;
  /** data-id / remove target of a pack: its line keys. */
  ref: string;
  bundle: boolean;
  item: CartItem;
  handle: string;
  productId: number;
  /** data-product-id of the row (a pack row: the product of its last component line, as the live theme prints it). */
  rowProductId: number;
  title: string;
  shortTitle: string;
  image: string | null;
  alt: string;
  price: number;
  compareAt: number | null;
  options: { name: string; value: string }[];
};

/** One drawer row per line; the component lines of a pack (`_bundle_handle`) are shown as the pack, like the theme. */
function rows(cart: CartJson): Row[] {
  const out: Row[] = [];
  const done = new Set<number>();
  cart.items.forEach((item, i) => {
    if (done.has(i)) return;
    const b = bundleOf(item.properties);
    const pack = b ? productJs(b.handle) : null;
    if (b && pack) {
      const members = cart.items
        .map((it, j) => ({ it, j }))
        .filter(({ it }) => {
          const o = bundleOf(it.properties);
          return !!o && o.handle === b.handle && o.ids === b.ids;
        });
      members.forEach(({ j }) => done.add(j));
      const size = item.variant_options[0];
      const variant = pack.variants.find((v) => v.options[0] === size) ?? pack.variants[0];
      const media = pack.media[0];
      const sizeName = pack.options[0]?.name ?? "Size";
      const colorName = pack.options.find((o) => /^colou?r$/i.test(o.name))?.name ?? "Color";
      out.push({
        index: members.map(({ j }) => j + 1).join("-"),
        ref: members.map(({ it }) => it.key).join(","),
        bundle: true,
        item,
        handle: pack.handle,
        productId: pack.id,
        rowProductId: members[members.length - 1].it.product_id,
        title: pack.title,
        shortTitle: pack.title,
        image: media ? localImage(media.src) : null,
        alt: media?.alt ?? pack.title,
        price: variant.price,
        compareAt: variant.compare_at_price,
        options: [{ name: sizeName, value: size }, ...(item.properties._color ? [{ name: colorName, value: item.properties._color }] : [])],
      });
      return;
    }
    done.add(i);
    out.push({
      index: String(i + 1),
      ref: String(item.variant_id),
      bundle: false,
      item,
      handle: item.handle,
      productId: item.product_id,
      rowProductId: item.product_id,
      title: item.product_title,
      shortTitle: titleWithoutColor(item),
      image: item.image ? localImage(item.image) : null,
      alt: item.featured_image?.alt ?? "",
      price: item.original_price,
      compareAt: findVariant(item.variant_id)?.variant.compare_at_price ?? null,
      options: item.product_has_only_default_variant ? [] : item.options_with_values,
    });
  });
  return out;
}

/** Price block of a set (`price` snippet; product id "loyalty-product-id" like the live set markup). */
function setPrice(price: number, compareAt: number, small: boolean) {
  return `

	<div
		class="price price__holder${small ? " price--small " : ""}"
		data-price-format="${priceFormat()}"
		data-info-price="${price}"
	>
		<div class="price__container ${currentMarket().isDefault ? "" : "rows"}">
				<span class="visually-hidden visually-hidden--inline">Sale price</span>

				<span
					class="igPrice a-b-control price-item price-item--sale "
					data-product-id="loyalty-product-id"
				>${money(price)}</span>
				<span
					class="igPrice price-item price-item--sale hidden "
					data-lion-price-for-product-id="loyalty-product-id"
					data-product-id="loyalty-product-id"
				>${money(price)}</span>

				<span
					class="hidden loyalty-points-cart"
					data-lion-points-for-product-id="loyalty-product-id"
				></span>

				<span class="visually-hidden visually-hidden--inline">Regular price</span>
				<s data-product-id="loyalty-product-id" class="igComparePrice price-item price-item--regular">${money(compareAt)}</s></div>
	</div>

`;
}

/** One line inside a set (no quantity / price / remove: the set carries them). */
function setLine(item: CartItem) {
  const title = esc(item.product_title);
  const shortTitle = esc(titleWithoutColor(item));
  const img = item.image ? localImage(item.image) : "";
  const options = item.product_has_only_default_variant
    ? ""
    : `<div class="size-color-wrapper">${item.options_with_values
        .map(
          (o) => `
                    <div class="product-option abc-whyte-book text-12 lh-15 ${esc(o.name.toLowerCase())}">
                      <div class="option-name-wrapper">${esc(o.name)}:</div>
                      ${esc(o.value)}
                    </div>`,
        )
        .join("")}</div>`;
  const props = Object.entries(item.properties)
    .filter(([k, v]) => !k.startsWith("_") && v !== "")
    .map(
      ([k, v]) => `
      <div class="product-option abc-whyte-book text-12 lh-15 ${esc(k.toLowerCase())}">

        ${esc(k)}: ${esc(v)}

      </div>
    `,
    )
    .join("");
  const finalSale = item.properties["Final Sale"] != null;
  return `
<div
  id="CartDrawer-Item-${item.key}"
  class="cart-item"
  role="row"
  data-id="${item.variant_id}"
  data-product-id="${item.product_id}"
  data-is-gift-card="${item.gift_card}">
  <div class="cart-item__container">
    <div
      class="cart-item__media"
      role="cell"
      headers="CartDrawer-ColumnProductImage">


        <a
          href="/products/${item.handle}"
          class="cart-item__link"
          tabindex="-1"
          aria-hidden="true"
          data-producttitle="${title}">
          <img
            data-producttitle="${title}"
            class="cart-item__image rounded-4"
            src="${esc(img ?? "")}"
            alt="${esc(item.featured_image?.alt ?? "")}"
            loading="lazy"
            width="96"
            height="96">
        </a>

    </div>
    <div class="cart-item__details">
      <div
        class="cart-item__content"
        role="cell"
        headers="CartDrawer-ColumnProduct">
        <div class="cart-item__title-container">
          <a
            href="/products/${item.handle}"
            class="cart-item__name control abc-whyte-bold color-black text-14 lh-12"
            data-producttitle="${title}">${title}</a>


          <a
            href="/products/${item.handle}"
            class="cart-item__name a-b-test hidden abc-whyte-bold color-black text-14 lh-12"
            data-producttitle="${shortTitle}">${shortTitle}</a>




        </div><div class="cart-item__product-options">${options}
${props}



          </div>
        ${finalSale ? `

            <div class="cart-item__final-sale a-b-test hidden">Final Sale</div>

        ` : ""}



      </div>

    </div>
  </div>

</div>`;
}

/** A kit / prism set (lines sharing `_set_bundle_title` + item ids), as the live drawer groups them. */
function setRow(members: { item: CartItem; index: number }[], set: NonNullable<ReturnType<typeof setOf>>) {
  const title = esc(set.title);
  const keys = members.map(({ item }) => item.key).join(",");
  const price = members.reduce((s, { item }) => s + item.final_line_price, 0);
  const compareAt = members.reduce((s, { item }) => s + item.original_line_price, 0);
  const qty = Math.min(...members.map(({ item }) => item.quantity));
  const ids = members.map(({ index }) => index).join("-");
  return `<div class="cart-item__set bg-white rounded-11">
	<div class="cart-item__set-header">
		<h3 class="text-22">

				<a href="${esc(set.link)}" class="cart-item__set-header-link">



			${title}


				</a>

		</h3>


		<div class="cart-item__set-price a-b-test hidden">

${setPrice(price, compareAt, false)}
		</div>



<cart-remove-button
  data-index="${keys}"
>
  <button
    type="button"
    class="cart-remove-button "
    aria-label="Remove ${title} from cart"
    data-variant-id=""
    data-type=
  >
    ✕
  </button>
</cart-remove-button>

	</div>
${members.map(({ item }) => setLine(item)).join("")}
	<cart-remove-button class="cart-remove-link set-remove-link a-b-test hidden" data-index="${keys}">
		<button
			type="button"
			class="cart-remove-button"
			aria-label="Remove ${title} from cart"
			data-type="set"
		>
			Remove
		</button>
	</cart-remove-button>

	<div class="cart-item__set-footer">
		<div
			class="cart-item__quantity"
			role="cell"
			headers="CartDrawer-ColumnQuantity"
		>
			<div class="quantity-text text-14">Qty: ${qty}</div>
			<div class="cart-item__quantity-wrapper hidden">
				<quantity-input class="quantity cart-quantity">
					<button class="quantity__button no-js-hidden" name="minus" type="button">
						<span class="visually-hidden">Decrease quantity for ${esc(title)}</span>
						${ICON_MINUS}

					</button>
					<input
						class="quantity__input"
						type="number"
						data-quantity-variant-id="${ids}"
						name="updates[]"
						value="${qty}"

						data-cart-quantity="0"
						min="0"
						step="1"

						aria-label="Quantity for ${esc(title)}"
						id="Drawer-quantity-${ids}"
						data-index="${keys}"
						disabled
					>
					<button class="quantity__button no-js-hidden" name="plus" type="button">
						<span class="visually-hidden">Increase quantity for ${esc(title)}</span>
						${ICON_PLUS}

					</button>
				</quantity-input>
			</div>
		</div>

${setPrice(price, compareAt, true)}

	</div>
</div>
`;
}

/** Drawer rows in cart order: a set at its first line's position, packs grouped, single lines. */
function drawerItems(cart: CartJson) {
  const setKey = (item: CartItem) => {
    const s = setOf(item.properties);
    return s ? `${s.kind}|${s.title}|${s.ids}` : null;
  };
  const handled = new Set<string>();
  const rowByIndex = new Map(rows(cart).map((r) => [r.index.split("-")[0], r]));
  const out: string[] = [];
  cart.items.forEach((item, i) => {
    const k = setKey(item);
    if (k) {
      if (handled.has(k)) return;
      handled.add(k);
      const members = cart.items.map((it, j) => ({ item: it, index: j + 1 })).filter(({ item: it }) => setKey(it) === k);
      out.push(setRow(members, setOf(item.properties)!));
      return;
    }
    const row = rowByIndex.get(String(i + 1));
    if (row) out.push(cartItem(row));
  });
  return out.join("");
}

function cartItem(row: Row) {
  const { item, index } = row;
  const img = row.image;
  const title = esc(row.title);
  const shortTitle = esc(row.shortTitle);
  const price = priceSnippet(row.productId, row.price, row.compareAt);
  const finalSale = !row.bundle && item.properties["Final Sale"] != null;
  const options = !row.options.length
    ? ""
    : `<div class="size-color-wrapper">${row.options
        .map(
          (o) => `
                    <div class="product-option abc-whyte-book text-12 lh-15 ${esc(o.name.toLowerCase())}">
                      <div class="option-name-wrapper">${esc(o.name)}:</div>
                      ${esc(o.value)}
                    </div>`,
        )
        .join("")}</div>
`;
  const props = (row.bundle ? [] : Object.entries(item.properties))
    .filter(([k, v]) => !k.startsWith("_") && v !== "")
    .map(
      ([k, v]) => `
      <div class="product-option abc-whyte-book text-12 lh-15 ${esc(k.toLowerCase())}">

        ${esc(k)}: ${esc(v)}

      </div>
    `,
    )
    .join("");
  return `





<div
  id="CartDrawer-Item-${index}"
  class="cart-item"
  role="row"
  data-id="${row.bundle ? row.ref : item.variant_id}"
  data-product-id="${row.rowProductId}"
  data-is-gift-card="${item.gift_card}">
  <div class="cart-item__container">
    <div
      class="cart-item__media"
      role="cell"
      headers="CartDrawer-ColumnProductImage">


        <a
          href="/products/${row.handle}"
          class="cart-item__link"
          tabindex="-1"
          aria-hidden="true"
          data-producttitle="${title}">
          <img
            data-producttitle="${title}"
            class="cart-item__image rounded-4"
            src="${esc(img ?? "")}"
            alt="${esc(row.alt)}"
            loading="lazy"
            width="96"
            height="96">
        </a>

    </div>
    <div class="cart-item__details">
      <div
        class="cart-item__content"
        role="cell"
        headers="CartDrawer-ColumnProduct">
        <div class="cart-item__title-container">
          <a
            href="/products/${row.handle}"
            class="cart-item__name control abc-whyte-bold color-black text-14 lh-12"
            data-producttitle="${title}">${title}</a>


          <a
            href="/products/${row.handle}"
            class="cart-item__name a-b-test hidden abc-whyte-bold color-black text-14 lh-12"
            data-producttitle="${shortTitle}">${shortTitle}</a>


            <div
              class="cart-item__totals right a-b-test hidden"
              role="cell"
              headers="CartDrawer-ColumnTotal"
              >

              ${finalSale ? `
                <div class="cart-item__final-sale">Final Sale</div>
              ` : ""}
              <div class="cart-item__price-wrapper">
                ${price}
              </div>
            </div>





<cart-remove-button
  data-index="${row.bundle ? row.ref : index}"
>
  <button
    type="button"
    class="cart-remove-button "
    aria-label="Remove ${title} from cart"
    data-variant-id="${row.ref}"
    data-type=${row.bundle ? "bundle" : ""}
  >
    ✕
  </button>
</cart-remove-button>


        </div><div class="cart-item__product-options">${options}${props}



          </div>


        ${row.bundle ? "" : mixMatchLabel(item)}
      </div>

        <div class="cart-item__footer  text-14">

            <div
              class="cart-item__quantity"
              role="cell"
              headers="CartDrawer-ColumnQuantity">
              <div class="cart-item__quantity-wrapper">
                ${row.bundle ? `
                  <div class="quantity-text text-14">Qty: ${item.quantity}</div>
                ` : ""}
                <quantity-input class="quantity cart-quantity${row.bundle ? " hidden" : ""}">
                  <button
                    class="quantity__button no-js-hidden"
                    name="minus"
                    type="button">
                    <span class="visually-hidden">Decrease quantity for ${title}</span>
                    ${ICON_MINUS}

                  </button>
                  <input
                    class="quantity__input"
                    type="number"
                    data-quantity-variant-id="${index}"
                    name="updates[]"
                    value="${item.quantity}"

                    data-cart-quantity="${item.quantity}"
                    min="0"
                    step="1"

                    aria-label="Quantity for ${title}"
                    id="Drawer-quantity-${index}"

                    data-index="${row.bundle ? row.ref : index}"

                    disabled>
                  <button
                    class="quantity__button no-js-hidden"
                    name="plus"
                    type="button">
                    <span class="visually-hidden">Increase quantity for ${title}</span>
                    ${ICON_PLUS}

                  </button>
                </quantity-input>
              </div>
            </div>

          <div
            class="cart-item__totals right"
            role="cell"
            headers="CartDrawer-ColumnTotal"
            >
            <div class="cart-item__price-wrapper">
              ${price}
            </div>
          </div>



            <cart-remove-button class="cart-remove-link hidden" data-index="${row.bundle ? row.ref : index}">
              <button
                type="button"
                class="cart-remove-button "
                aria-label="Remove ${title} from cart"
                data-variant-id="${row.ref}"
                data-type="${row.bundle ? "bundle" : ""}">
                Remove
              </button>
            </cart-remove-button>

        </div>

    </div>
  </div>



</div>`;
}

const header = `<div
	class="drawer__header"
>
	<div
		class="empty-box hidden "


	></div>
	<button
		class="drawer__close"
		type="button"
		onclick="this.closest('cart-drawer').close()"
		aria-label="Close cart"
	>
		${ICON_CLOSE}

	</button>
	<div class="title-items-count-wrapper">

			<h2 class="drawer__heading abc-whyte-book uppercase text-18 text-center">Your cart</h2>


		<h2 class="drawer__heading a-b-test hidden abc-whyte-bold uppercase text-18">CART</h2>
	</div>
</div>`;

const bundleNotice = `<cart-bundle-notice class="cart-bundle-notice" role="status" hidden>
	<p class="cart-bundle-notice__text abc-whyte-bold text-12">One or more items in your cart are no longer available and were removed.</p>
	<button type="button" class="cart-bundle-notice__close" aria-label="Close">
		${ICON_CLOSE}

	</button>
</cart-bundle-notice>`;

function progressBar(total: number) {
  const threshold = freeShippingThreshold();
  if (total >= threshold) {
    return `<div class="drawer__progress-bar">
	<span
		class="bar rounded-11 overflow-hidden abc-whyte-bold js"
		style="--percentage: 100%;"
		data-calculation="Calculating..."
	>Hooray! You get <span class="price-a-b-control">Free Shipping</span>!</span>
</div>`;
  }
  const percent = (total / threshold) * 100;
  const left = threshold - total;
  return `<div class="drawer__progress-bar">
	<span
		class="bar rounded-11 overflow-hidden abc-whyte-bold js"
		style="--percentage: ${Number.isInteger(percent) ? percent.toFixed(1) : String(percent)}%;"
		data-calculation="Calculating..."
	>You're
${abPrice(left)}  away from free shipping.</span>
</div>`;
}

function footer(cart: CartJson) {
  // the loyalty tooltip's image / text are market metafields, empty in the AU market (live capture)
  const tooltipOn = currentMarket().country !== "AU";
  // international markets (live FR / GB / CA / JP drawers): no "Shipping:" line, the Intelligems test spans carry the
  // amounts too (shown by the theme's `body:not(.country-US)` rules: subtotal and total appear twice)
  const intl = !currentMarket().isDefault;
  const shipping = intl || cart.total_price >= freeShippingThreshold() ? 0 : SHIPPING_RATE;
  // kit / prism set discounts are part of the set price (live: a $86 -> $78 prism set shows "Subtotal: $78", no discount row)
  const setDiscount = cart.items.reduce(
    (s, i) => s + i.line_level_discount_allocations.filter((a) => /^(Pack|Bundle) Discount$/.test(a.discount_application.title)).reduce((t, a) => t + a.amount, 0),
    0,
  );
  const subtotal = cart.original_total_price - setDiscount;
  const discount = subtotal - cart.total_price;
  const discountRow = discount > 0
    ? `

			<div class="totals text-14 color-red-dark discounts-wrapper a-b-control" role="status">
				<p class="totals__total-value">Discount applied:</p>
				<p class="totals__total-value discounted-price">
					-
${abPrice(discount)}
		<span class="price-item price-item--sale hidden" data-lion-price-for-product-id="discount-loyalty-id">${money(discount)}</span>
		<span class="loyalty-points-cart-discount hidden" data-lion-points-for-product-id="discount-loyalty-id"></span>


</p>
			</div>
		`
    : "";
  const klarnaPrice = `<span class="price">
${abPrice(Math.round(cart.total_price / 4))}</span>`;
  return `<div class="drawer__footer">

	<div class="gwp-box-total-money hidden" data-gwp-cart-total="${gwpTotal(cart.total_price)}"></div>

	<div class="cart-drawer__footer" >

			<div class="totals text-14" role="status">
				<p class="totals__total-value">Subtotal:</p>
				<p class="totals__total-value checkout_subtotal">
					<span class="a-b-control">
						${abPrice(subtotal)}
					</span>
					<span class="a-b-test hidden">${intl ? abPrice(subtotal) : ""}</span>
				</p>
			</div>

${discountRow}


${intl ? "" : `			<div class="totals text-14" role="status">
				<p class="totals__total-value">Shipping:</p>
				<p class="totals__total-value uppercase">
					${shipping ? `
						<div>
							${abPrice(shipping)}
						</div>
					` : `
						<span class="abc-whyte-bold color-sage">Free</span>
					`}
				</p>
			</div>


`}			<div class="totals abc-whyte-bold text-14" role="status">
				<strong class="totals__total">Estimated Total:</strong>
				<p class="a-b-control totals__total-value cart-total-price">
					${abPrice(cart.total_price + shipping)}
				</p>
				<p class="a-b-test totals__total-value cart-total-price hidden">
					${intl ? abPrice(cart.total_price + shipping) : ""}
				</p>
			</div>

	</div>
	<div class="cart__ctas" >
		<noscript>
			<button type="submit" class="cart__update-button button button--secondary" form="CartDrawer-Form">
				Update
			</button>
		</noscript>


${KLARNA_MARKETS.has(currentMarket().country) ? `			<div class="klarna text-13 text-12-mobile center hidden">

				<modal-dialog
	id="klarna-modal-cart"
	class="modal"
>
	<div
		class="modal-wrapper rounded-11"
		role="dialog"
		aria-label=""
		aria-modal="true"
		tabindex="-1"
	>
		<button
			class="modal-close link"
			id="ModalClose-klarna-modal-cart"
			type="button"
			aria-label="Close"
		>
			${ICON_CLOSE}

		</button>
		<div class="modal-content">

		<div class="klarna-modal">
			<div class="klarna-logo">${KLARNA_LOGO}</div>

				<h2 class="klarna-pricing abc-whyte-book text-28">
					4 interest free payments of ${klarnaPrice}
				</h2>


				<h3 class="klarna-headline abc-whyte-book text-20">
					Buy what you love and split the cost. It's easy and interest-free.
				</h3>


				<div class="klarna-content">
					<p>See payment <a href="https://cdn.klarna.com/1.0/shared/content/legal/terms/0/en_us/sliceitinx" target="_blank">terms</a>. A highter initial payment may be required for some consumers. CA residents: Loans made or arranged pursuant to a California Finance Lenders Law license.</p>
				</div>


				<button
					type="button"
					id="ModalClose-klarna-modal-cart"
					class="button button--full-width"
					aria-label="Close"
				>
					Close
				</button>

		</div>



		</div>
	</div>
</modal-dialog>

		or 4 interest free payments of ${klarnaPrice} with
		<modal-opener
			class="no-js-hidden"
			data-modal="#klarna-modal-cart"
		>
			<button class="link" type="button" aria-haspopup="dialog" aria-label="Open klarna modal">
				<i class="klarna-logo">${KLARNA_LOGO}</i>
				<i class="klarna-info">${KLARNA_INFO}</i>
			</button>
		</modal-opener>


			</div>` : ""}


		<button
			type="submit"
			id="CartDrawer-Checkout"
			class="cart__checkout-button button button--full-width "
			name="checkout"
			form="CartDrawer-Form"

		>
			Checkout
		</button>
	</div>



		<div class="loyalty-points-cart-wrapper">
			<loyalty-points-cart>
				<div class="loyalty-points-minicart text-13 text-12-mobile center">
					Earn
					<span class="abc-whyte-bold minicart-loyalty-price">
						<div class="loading-overlay__spinner hidden">
	${SPINNER}
</div>

					</span>
					<span class="abc-whyte-bold points-control">points</span>
					on this purchase!
					<custom-tooltip>
						<div class="tooltip-overlay stealth"></div>
						<button class="loyalty-points-tooltip link">
							${TOOLTIP_INFO}

						</button>
						<div class="tooltip-content">
							<div class="tooltip-img-wrapper">

${tooltipOn ? `									<img
										loading="lazy"
										src="/cdn/shop/files/PepperPerks_Black_2_4d5bddc1-65c3-4ae0-81e8-47dfae1ecf0f.png"
										alt=""
										width="140"
										height="12"
									>` : ""}

							</div>
							<div class="tooltip-text-wrapper text-14">

									${tooltipOn ? `<div class="metafield-rich_text_field"><p>Earn rewards on every purchase, plus unlock exclusive perks. 100 points = $5 USD reward! </p><p><a href="/account/login"><strong>Join now for FREE</strong></a>.</p></div>` : ""}

							</div>
						</div>
					</custom-tooltip>
				</div>
			</loyalty-points-cart>
		</div>

</div>`;
}

/** `let CART_ATTRIBUTES = {…}` as Liquid prints `cart.attributes | json` inside the section's script. */
const attributesScript = (attributes: Record<string, string>) => {
  const json = JSON.stringify(attributes).replace(/&/g, "\\u0026").replace(/</g, "\\u003c").replace(/>/g, "\\u003e");
  return `<script defer>
    	let CART_ATTRIBUTES = ${json};
</script>`;
};

/** The empty drawer: the captured static section of the page (identical on every page). */
function emptyDrawer(): string {
  const ref = capturedPages.index?.static.find((s) => s.type === "cart-drawer");
  return ref ? readSection(ref.file) : "";
}

export function renderCartDrawer(cart: CartJson): string {
  if (!cart.items.length) return emptyDrawer();
  const items = drawerItems(cart);
  return `<div id="shopify-section-cart-drawer" class="shopify-section cart-drawer">

<script src="/cdn/shop/t/870/assets/product-form.js" defer="defer"></script>
<script src="/cdn/shop/t/870/assets/upsell-product.js" defer="defer"></script>

<cart-drawer id="CartDrawer" class="drawer cart-popup-wrapper">
  <div id="CartDrawer-Overlay" class="cart-drawer__overlay"></div>
  <div
    class="drawer__inner"
    role="dialog"
    aria-modal="true"
    aria-label="Your cart"
    tabindex="-1">
    <form
      action="/cart"
      id="CartDrawer-Form"
      class="cart__contents"
      method="post">
      <input
        id="cart_attributes"
        type="hidden"
        name="attributes[refactor]"
        value="true">
    </form>



${header}





${bundleNotice}

${progressBar(cart.total_price)}



<div
	class="drawer__content"

>

	<cart-drawer-items>

		<div id="CartDrawer-CartItems" class="drawer__contents js-contents"><div class="drawer__cart-items-wrapper">
					<div class="cart-items" role="table">
						${items}
					</div>
				</div><p id="CartDrawer-LiveRegionText" class="visually-hidden" role="status"></p>
			<p id="CartDrawer-LineItemStatus" class="visually-hidden" aria-hidden="true" role="status">
				Loading...
			</p>
		</div>
		<div id="CartDrawer-CartErrors" role="alert"></div>
	</cart-drawer-items>
</div>


${footer(cart)}

<div class="drawer__recommendations">


	<div data-rebuy-id="280842"></div>
</div>


  </div>
</cart-drawer>

${attributesScript(cart.attributes)}

</div>`;
}

const CART_ICON = `<svg
  width="28"
  height="23"
  viewBox="0 0 28 23"
  fill="none"
  xmlns="http://www.w3.org/2000/svg"
  class="icon icon-cart"
  >
  <path d="M5 5H27L25 17H7L5 5Z" stroke="black"></path>
  <circle cx="22.5" cy="20.5" r="1.5" stroke="black"></circle>
  <circle cx="9.5" cy="20.5" r="1.5" stroke="black"></circle>
  <path d="M5 5L4 1H0.5" stroke="black"></path>
</svg>`;

const countBubble = (count: number) =>
  count > 0
    ? `<div class="cart-count-bubble"><span aria-hidden="true">${count}</span><span class="visually-hidden">${count} ${count === 1 ? "item" : "items"}</span>
	</div>`
    : "";

export const renderCartIconBubble = (cart: CartJson) =>
  `<div id="shopify-section-cart-icon-bubble" class="shopify-section">${CART_ICON}<span class="visually-hidden">Cart</span>${countBubble(cart.item_count)}</div>`;

registerSectionRenderer(({ type, cookieHeader }) => {
  if (type === "cart-drawer") return renderCartDrawer(cartJson(readCart(cookieHeader)));
  if (type === "cart-icon-bubble") return renderCartIconBubble(cartJson(readCart(cookieHeader)));
  return null;
}, "product-cart:cart");

/** The page's own drawer (static section slot) with the cookie cart. */
registerChromePatch(
  "cart-drawer",
  (html, cookieHeader) => {
    const cart = cartJson(readCart(cookieHeader));
    return cart.items.length ? renderCartDrawer(cart) : html;
  },
  "cart",
);

/** Header icon: count bubble after the "Cart" label. */
registerChromePatch(
  "header",
  (html, cookieHeader) => {
    const count = readCart(cookieHeader).l.reduce((s, l) => s + l.q, 0);
    if (!count) return html;
    return html.replace(
      /(id="cart-icon-bubble">[\s\S]*?<span class="visually-hidden">Cart<\/span>)(<\/button>)/,
      (_all, open: string, close: string) => `${open}${countBubble(count)}${close}`,
    );
  },
  "cart",
);
