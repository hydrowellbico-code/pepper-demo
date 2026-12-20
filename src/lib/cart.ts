import "server-only";
import crypto from "node:crypto";
import { findVariant, localImage, marketPricing, productJs, type JsVariant, type ProductJs } from "@/lib/product";
import { marketCurrency } from "@/lib/shop-money";

/**
 * Local "mini Shopify" cart (PRODUCT + CART area). State lives in the `pepper_cart` cookie (JSON), so every
 * server-rendered piece (header bubble, cart drawer) is right on first paint. `cartJson()` answers exactly like
 * Shopify's `/cart.js` (prices in cents of the market currency, default USD), including the store's automatic
 * discounts as the live cart applies them (see `applyDiscounts`).
 */

export const CART_COOKIE = "pepper_cart";

type StoredLine = { v: number; q: number; p?: Record<string, string>; h: string };
export type StoredCart = { t: string; n: string; a: Record<string, string>; l: StoredLine[] };

const newToken = () => {
  const id = crypto.randomBytes(18).toString("base64url").replace(/[-_]/g, "").slice(0, 24);
  return `${id}?key=${crypto.randomBytes(16).toString("hex")}`;
};
const emptyStored = (): StoredCart => ({ t: newToken(), n: "", a: {}, l: [] });

export function parseCookieHeader(cookieHeader: string, name: string): string | null {
  for (const part of cookieHeader.split(";")) {
    const i = part.indexOf("=");
    if (i > 0 && part.slice(0, i).trim() === name) return part.slice(i + 1).trim();
  }
  return null;
}

const inMarket = (l: StoredLine) => {
  const found = findVariant(Number(l.v));
  return !!found && marketPricing(found.product, found.variant) !== null;
};

export function readCart(cookieHeader: string | null | undefined): StoredCart {
  const raw = parseCookieHeader(cookieHeader ?? "", CART_COOKIE);
  if (!raw) return emptyStored();
  try {
    const data = JSON.parse(decodeURIComponent(raw)) as Partial<StoredCart>;
    const lines = Array.isArray(data.l) ? data.l.filter((l) => l && l.q > 0 && inMarket(l)) : [];
    return { t: data.t || newToken(), n: data.n ?? "", a: data.a ?? {}, l: lines };
  } catch {
    return emptyStored();
  }
}

export function cartCookie(cart: StoredCart): string {
  return `${CART_COOKIE}=${encodeURIComponent(JSON.stringify(cart))}; Path=/; Max-Age=1209600; SameSite=Lax`;
}

/** Shopify line key: `<variant id>:<32 hex>`, the hex depends on the line properties. */
const propsHash = (props?: Record<string, string>) => crypto.createHash("md5").update(JSON.stringify(props ?? {})).digest("hex");
export const lineKey = (l: StoredLine) => `${l.v}:${l.h}`;

const cleanProps = (props: unknown): Record<string, string> | undefined => {
  if (!props || typeof props !== "object") return undefined;
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(props as Record<string, unknown>)) {
    if (v == null || v === "") continue;
    out[k] = typeof v === "string" ? v : JSON.stringify(v);
  }
  return Object.keys(out).length ? out : undefined;
};

export class CartError extends Error {
  constructor(
    public status: number,
    public description: string,
    public message422 = "Cart Error",
  ) {
    super(description);
  }
}

export type AddItem = { id: number | string; quantity?: number | string; properties?: unknown };

/** Adds like Shopify: same variant + same properties merges (quantity added), a new line goes to the top. */
export function addItems(cart: StoredCart, items: AddItem[]): string[] {
  const keys: string[] = [];
  for (const item of items) {
    const id = Number(item.id);
    const found = findVariant(id);
    if (!found) throw new CartError(404, "Cannot find variant", "Not Found");
    const pricing = marketPricing(found.product, found.variant);
    if (!pricing) throw new CartError(404, "Cannot find variant", "Not Found");
    if (!pricing.available) {
      throw new CartError(422, `The product '${found.product.title}' is already sold out.`);
    }
    const qty = Math.max(1, Math.floor(Number(item.quantity ?? 1) || 1));
    const p = cleanProps(item.properties);
    const h = propsHash(p);
    const existing = cart.l.find((l) => l.v === id && l.h === h);
    if (existing) {
      existing.q += qty;
      keys.push(lineKey(existing));
    } else {
      const line: StoredLine = { v: id, q: qty, h, ...(p ? { p } : {}) };
      cart.l.unshift(line);
      keys.push(lineKey(line));
    }
  }
  return keys;
}

/** A line by key, variant id or 1-based line number (the /cart/change.js identifiers). */
export function findLine(cart: StoredCart, ref: { id?: unknown; line?: unknown }): StoredLine | undefined {
  if (ref.line != null && ref.line !== "") return cart.l[Number(ref.line) - 1];
  const id = String(ref.id ?? "");
  if (id.includes(":")) return cart.l.find((l) => lineKey(l) === id);
  return cart.l.find((l) => String(l.v) === id);
}

export function setQuantity(cart: StoredCart, line: StoredLine, quantity: number) {
  const q = Math.max(0, Math.floor(quantity));
  if (q === 0) cart.l = cart.l.filter((l) => l !== line);
  else line.q = q;
}

export function setProperties(line: StoredLine, properties: unknown) {
  const p = cleanProps(properties);
  if (p) line.p = p;
  else delete line.p;
  line.h = propsHash(p);
}

export function updateQuantities(cart: StoredCart, updates: unknown) {
  if (Array.isArray(updates)) {
    const lines = [...cart.l];
    updates.forEach((q, i) => lines[i] && setQuantity(cart, lines[i], Number(q)));
    return;
  }
  if (updates && typeof updates === "object") {
    for (const [ref, q] of Object.entries(updates as Record<string, unknown>)) {
      const line = findLine(cart, { id: ref });
      if (line) setQuantity(cart, line, Number(q));
      else if (Number(q) > 0 && findVariant(Number(ref))) addItems(cart, [{ id: Number(ref), quantity: Number(q) }]);
    }
  }
}

// ---------- discounts ----------

type Application = {
  type: string;
  key: string;
  title: string;
  description: null;
  value: string;
  created_at: string;
  value_type: "fixed_amount" | "percentage";
  allocation_method: "across" | "each";
  target_selection: "entitled" | "all";
  target_type: "line_item";
  total_allocated_amount: number;
};
type Allocation = { amount: number; application: Application };
type Line = { l: StoredLine; product: ProductJs; variant: JsVariant; price: number; allocations: Allocation[] };

const uuidFrom = (seed: string) => {
  const h = crypto.createHash("md5").update(seed).digest("hex");
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
};

/**
 * The store's automatic discounts, as the live cart applies them:
 * - "Undies Bundle": products tagged `buy:N for:X` (Mix & Match "3 for $45" no-show underwear, "3 for $33" Supima
 *   cotton): every complete set of N units of the same offer costs X (one fixed-amount application per offer,
 *   allocated across the lines, sets filled in cart order). Live: 7 x $18 -> 2 sets -> $18 off.
 * - "PACK BUNDLE DISCOUNT!": the component lines of a pack bought from its page (properties `_bundle_handle` +
 *   `_bundle_items_ids`, also the prism kits `_prism_kit_bundle_handle`) cost the pack's price: 3 x $55 -> $140,
 *   $25 off spread over the lines (one application per line, value = its amount: 8.33 / 8.33 / 8.34).
 */
/** Ruby BigDecimal#to_s of an amount (the `value` of fixed-amount applications): "18.0", "8.33". */
const decimalValue = (cents: number) => {
  const v = (cents / 100).toFixed(2).replace(/0$/, "");
  return v.endsWith(".") ? `${v}0` : v;
};

/** Properties of a pack component line: its pack handle + the component variant ids. */
export function bundleOf(props: Record<string, string> | undefined): { handle: string; ids: string } | null {
  if (!props) return null;
  const handle = props._bundle_handle;
  const ids = props._bundle_items_ids;
  return handle && ids ? { handle, ids } : null;
}

/**
 * Spreads `total` over the lines in proportion to `bases` (the live store: one application per line, `value` = the
 * line's amount, rounded down except the last line which takes the rest: 833 / 833 / 834).
 */
function allocateLines(lines: Line[], bases: number[], total: number, title: string, seed: string, createdAt: string) {
  const sum = bases.reduce((s, a) => s + a, 0);
  let left = total;
  lines.forEach((line, i) => {
    const amount = i === lines.length - 1 ? left : Math.floor((bases[i] * total) / sum);
    left -= amount;
    if (amount <= 0) return;
    line.allocations.push({
      amount,
      application: {
        type: "",
        key: uuidFrom(`${seed}:${i}:${line.l.v}:${line.l.h}`),
        title,
        description: null,
        value: decimalValue(amount),
        created_at: createdAt,
        value_type: "fixed_amount",
        allocation_method: "across",
        target_selection: "entitled",
        target_type: "line_item",
        total_allocated_amount: amount,
      },
    });
  });
}

function applyBundleDiscounts(lines: Line[], createdAt: string, token: string) {
  const groups = new Map<string, Line[]>();
  for (const line of lines) {
    const b = bundleOf(line.l.p);
    if (!b) continue;
    const k = `${b.handle}|${b.ids}`;
    groups.set(k, [...(groups.get(k) ?? []), line]);
  }
  for (const [k, group] of groups) {
    const [handle, idList] = k.split("|");
    const pack = productJs(handle);
    if (!pack) continue;
    const need = new Map<number, number>();
    for (const id of idList.split(",").filter(Boolean)) need.set(Number(id), (need.get(Number(id)) ?? 0) + 1);
    const sets = Math.min(...[...need].map(([id, n]) => Math.floor(group.filter((g) => g.l.v === id).reduce((s, g) => s + g.l.q, 0) / n)));
    if (!sets || !Number.isFinite(sets)) continue;
    const size = group[0].variant.options[0];
    const packVariant = pack.variants.find((v) => v.options[0] === size) ?? pack.variants[0];
    const packPricing = marketPricing(pack, packVariant);
    if (!packPricing) continue;
    const full = group.reduce((s, g) => s + g.price * Math.min(g.l.q, sets * (need.get(g.l.v) ?? 0)), 0);
    const total = full - packPricing.price * sets;
    if (total <= 0) continue;
    const bases = group.map((line) => line.price * Math.min(line.l.q, sets * (need.get(line.l.v) ?? 0)));
    allocateLines(group, bases, total, "PACK BUNDLE DISCOUNT!", `${token}:${k}`, createdAt);
  }
}

/**
 * Sets built on a pack page (theme `_set_type`): kits (`_from_bundle_kit`, `_kit_bundle_handle`: custom packs, the
 * Pepper Icons Bundle) -> "Pack Discount"; prism bundles (`_from_prism_bundle`, `_prism_kit_bundle_handle`) ->
 * "Bundle Discount". The set costs the pack product's price (kits: its lowest variant, e.g. Icons $175 -> $140,
 * thong 5 pack $90 -> $75; prism: $86 -> $78). The live store splits the discount in whole currency units, evenly
 * over the set's lines with running rounding (Icons $35 -> 12 / 11 / 12, prism $8 -> 4 / 4).
 */
export function setOf(props: Record<string, string> | undefined): { kind: "kit" | "prism"; handle: string; ids: string; title: string; link: string } | null {
  if (!props) return null;
  const ids = props._bundle_items_ids || props._starter_kit_ids;
  if (props._from_bundle_kit && props._kit_bundle_handle && ids) {
    const handle = props._kit_bundle_handle;
    return { kind: "kit", handle, ids, title: props._set_bundle_title || "", link: props._set_bundle_link || `/products/${handle}` };
  }
  if (props._from_prism_bundle && props._prism_kit_bundle_handle && ids) {
    const handle = props._prism_kit_bundle_handle;
    return { kind: "prism", handle, ids, title: props._set_bundle_title || "", link: `/products/${handle}` };
  }
  return null;
}

function applySetDiscounts(lines: Line[], createdAt: string, token: string) {
  const groups = new Map<string, Line[]>();
  for (const line of lines) {
    const set = setOf(line.l.p);
    if (!set) continue;
    const k = `${set.kind}|${set.handle}|${set.ids}`;
    groups.set(k, [...(groups.get(k) ?? []), line]);
  }
  for (const [k, group] of groups) {
    const [kind, handle, idList] = k.split("|");
    const pack = productJs(handle);
    if (!pack) continue;
    // complete sets only: every listed variant present
    const need = idList.split(",").filter(Boolean);
    const have = group.flatMap((g) => Array.from({ length: g.l.q }, () => String(g.l.v)));
    if (need.some((id) => have.filter((h) => h === id).length < need.filter((n) => n === id).length)) continue;
    const prices = pack.variants.map((v) => marketPricing(pack, v)?.price).filter((x): x is number => x != null);
    if (!prices.length) continue;
    const packPrice = kind === "kit" ? Math.min(...prices) : prices[0];
    const full = group.reduce((s, g) => s + g.price * g.l.q, 0);
    const units = Math.round((full - packPrice) / 100);
    if (units <= 0) continue;
    let done = 0;
    group.forEach((line, i) => {
      const upto = Math.round((units * (i + 1)) / group.length);
      const amount = (upto - done) * 100;
      done = upto;
      if (amount <= 0) return;
      line.allocations.push({
        amount,
        application: {
          type: "",
          key: uuidFrom(`${token}:${k}:${i}:${line.l.v}`),
          title: kind === "kit" ? "Pack Discount" : "Bundle Discount",
          description: null,
          value: decimalValue(amount),
          created_at: createdAt,
          value_type: "fixed_amount",
          allocation_method: "across",
          target_selection: "entitled",
          target_type: "line_item",
          total_allocated_amount: amount,
        },
      });
    });
  }
}

function applyDiscounts(lines: Line[], createdAt: string, token: string) {
  applyBundleDiscounts(lines, createdAt, token);
  applySetDiscounts(lines, createdAt, token);
  const offers = new Map<string, { n: number; x: number; lines: Line[] }>();
  for (const line of lines) {
    const tag = line.product.tags.find((t) => /^buy:\d+ for:\d+$/i.test(t));
    if (!tag || bundleOf(line.l.p) || setOf(line.l.p)) continue;
    const [, n, x] = tag.match(/^buy:(\d+) for:(\d+)$/i)!;
    const offer = offers.get(tag) ?? { n: Number(n), x: Number(x) * 100, lines: [] };
    offer.lines.push(line);
    offers.set(tag, offer);
  }
  for (const [tag, offer] of offers) {
    const units = offer.lines.flatMap((line) => Array.from({ length: line.l.q }, () => line)).sort((a, b) => b.price - a.price);
    const sets = Math.floor(units.length / offer.n);
    if (!sets) continue;
    const inSets = units.slice(0, sets * offer.n);
    const total = inSets.reduce((s, u) => s + u.price, 0) - sets * offer.x;
    if (total <= 0) continue;
    const entitled = offer.lines.filter((line) => inSets.includes(line));
    const amounts = entitled.map((line) => inSets.filter((u) => u === line).length * line.price);
    allocateLines(entitled, amounts, total, "Undies Bundle", `${token}:${tag}`, createdAt);
  }
}

// ---------- /cart.js ----------

/** Liquid `strip_html` (tags removed, text and newlines kept). */
const stripHtml = (html: string) => html.replace(/<!--[\s\S]*?-->/g, "").replace(/<[^>]+>/g, "");

const variantImage = (product: ProductJs, variant: JsVariant) => {
  if (variant.featured_image?.src) {
    const fi = variant.featured_image;
    return { src: fi.src, width: fi.width, height: fi.height, alt: fi.alt ?? product.title };
  }
  const m = product.media.find((x) => x.media_type === "image") ?? product.media[0];
  return m ? { src: m.src, width: m.width, height: m.height, alt: m.alt ?? product.title } : null;
};

const absoluteImage = (src: string) => localImage(src) ?? src;

export function cartJson(cart: StoredCart) {
  const createdAt = new Date().toISOString();
  const lines: Line[] = cart.l.map((l) => {
    const { product, variant } = findVariant(l.v)!;
    return { l, product, variant, price: marketPricing(product, variant)!.price, allocations: [] };
  });
  applyDiscounts(lines, createdAt, cart.t);

  const items = lines.map(({ l, product, variant, price, allocations }) => {
    const img = variantImage(product, variant);
    const discount = allocations.reduce((s, a) => s + a.amount, 0);
    const finalLine = price * l.q - discount;
    const finalPrice = Math.round(finalLine / l.q);
    const defaultOnly = variant.title === "Default Title";
    return {
      id: variant.id,
      properties: l.p ?? {},
      quantity: l.q,
      variant_id: variant.id,
      key: lineKey(l),
      title: defaultOnly ? product.title : `${product.title} - ${variant.title}`,
      price,
      original_price: price,
      presentment_price: price / 100,
      discounted_price: finalPrice,
      line_price: finalLine,
      original_line_price: price * l.q,
      total_discount: discount,
      discounts: allocations.map((a) => ({ amount: a.amount, title: a.application.title })),
      sku: variant.sku,
      grams: variant.weight,
      vendor: product.vendor,
      taxable: variant.taxable,
      product_id: product.id,
      product_has_only_default_variant: defaultOnly,
      gift_card: product.type === "Gift Card",
      final_price: finalPrice,
      final_line_price: finalLine,
      url: `/products/${product.handle}?variant=${variant.id}`,
      featured_image: img
        ? { aspect_ratio: +(img.width / img.height).toFixed(3), alt: img.alt, height: img.height, url: absoluteImage(img.src), width: img.width }
        : null,
      image: img ? absoluteImage(img.src) : null,
      handle: product.handle,
      requires_shipping: variant.requires_shipping,
      product_type: product.type,
      product_title: product.title,
      product_description: stripHtml(product.description),
      variant_title: defaultOnly ? null : variant.title,
      variant_options: variant.options,
      options_with_values: product.options.map((o, i) => ({ name: o.name, value: variant.options[i] })),
      line_level_discount_allocations: allocations.map((a) => ({ amount: a.amount, discount_application: a.application })),
      line_level_total_discount: discount,
      quantity_rule: variant.quantity_rule,
      has_components: false,
    };
  });

  const original = items.reduce((s, i) => s + i.original_line_price, 0);
  const subtotal = items.reduce((s, i) => s + i.final_line_price, 0);
  return {
    token: cart.t,
    note: cart.n,
    attributes: cart.a,
    original_total_price: original,
    total_price: subtotal,
    total_discount: original - subtotal,
    total_weight: items.reduce((s, i) => s + i.grams * i.quantity, 0),
    item_count: items.reduce((s, i) => s + i.quantity, 0),
    items,
    requires_shipping: items.some((i) => i.requires_shipping),
    currency: marketCurrency(),
    items_subtotal_price: subtotal,
    cart_level_discount_applications: [] as Application[],
    discount_codes: [] as { code: string; applicable: boolean }[],
  };
}

export type CartJson = ReturnType<typeof cartJson>;
export type CartItem = CartJson["items"][number];

/** Item of the `/cart/add.js` answer: same data, Shopify's add.js key order (+ untranslated titles, no quantity rule). */
export function addedItemJson(item: CartItem) {
  const sortApp = (a: Application) => ({
    allocation_method: a.allocation_method,
    created_at: a.created_at,
    description: a.description,
    key: a.key,
    target_selection: a.target_selection,
    target_type: a.target_type,
    title: a.title,
    total_allocated_amount: a.total_allocated_amount,
    type: "automatic",
    value: a.value,
    value_type: a.value_type,
  });
  return {
    id: item.id,
    properties: item.properties,
    quantity: item.quantity,
    variant_id: item.variant_id,
    key: item.key,
    title: item.title,
    product_title: item.product_title,
    variant_title: item.variant_title,
    price: item.price,
    original_price: item.original_price,
    discounted_price: item.discounted_price,
    line_price: item.line_price,
    original_line_price: item.original_line_price,
    presentment_price: item.presentment_price,
    total_discount: item.total_discount,
    discounts: item.discounts,
    sku: item.sku,
    grams: item.grams,
    vendor: item.vendor,
    taxable: item.taxable,
    product_id: item.product_id,
    product_has_only_default_variant: item.product_has_only_default_variant,
    gift_card: item.gift_card,
    final_price: item.final_price,
    final_line_price: item.final_line_price,
    url: item.url,
    featured_image: item.featured_image
      ? { alt: item.featured_image.alt, aspect_ratio: item.featured_image.aspect_ratio, height: item.featured_image.height, url: item.featured_image.url, width: item.featured_image.width }
      : null,
    image: item.image,
    handle: item.handle,
    requires_shipping: item.requires_shipping,
    product_type: item.product_type,
    untranslated_product_title: item.product_title,
    product_description: item.product_description,
    untranslated_variant_title: item.variant_title,
    variant_options: item.variant_options,
    options_with_values: item.options_with_values,
    line_level_discount_allocations: item.line_level_discount_allocations.map((a) => ({ amount: a.amount, discount_application: sortApp(a.discount_application) })),
    line_level_total_discount: item.line_level_total_discount,
  };
}

/** Item count from the cookie header (header bubble). */
export const cartCount = (cookieHeader: string | null | undefined) => readCart(cookieHeader).l.reduce((s, l) => s + l.q, 0);

export { productJs };
