#!/usr/bin/env node
/**
 * Static export for GitHub Pages.
 *
 * The clone is a server-rendered Next.js app (captured Shopify section markup + route handlers that answer the theme's
 * storefront calls), so `output: "export"` does not fit it. Instead this script crawls the production server
 * (`next build && next start -p 3999`) and writes a static site to ./out:
 *   - every captured page as <path>/index.html (US market), Next runtime scripts removed (the pages are raw HTML;
 *     React has nothing to hydrate), root-relative URLs prefixed with the repo base path, portfolio banner + noindex
 *     + scripts/static/shim.js injected;
 *   - the endpoints the theme JS calls, pre-rendered: /products/<handle>.js, /cart.js, ?section_id=api-collection of
 *     every collection, ?view=price of every product, predictive search answers, Rebuy widget lists of every page;
 *   - the raw data the shim needs in the browser: Judge.me reviews, recorded Storefront GraphQL answers;
 *   - from public/: every script / stylesheet / font, and only the images / videos that the exported files reference.
 *
 * Usage: node scripts/static/export.mjs [--origin http://127.0.0.1:3999] [--public ./public] [--out ./out]
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : def;
};
const ORIGIN = arg("origin", "http://127.0.0.1:3999");
const PUBLIC = path.resolve(arg("public", path.join(ROOT, "public")));
const OUT = path.resolve(arg("out", path.join(ROOT, "out")));
const BASE = "/pepper-demo";
const REPO_URL = "https://github.com/hydrowellbico-code/pepper-demo";
const PORTFOLIO_URL = "https://hydrowellbico-code.github.io/";
const DATA = path.join(ROOT, "src", "data");
const COOKIE = "localization=US; cart_currency=USD";

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const B = esc(BASE);
const SEG =
  "cdn|apps|extensions|gorgias|js|me\\.judge\\.public-static-assets|19512903|products|collections|pages|blogs|cart|search|account|policies|localization|api|_next|checkout|checkouts|discount|tools|services|contact|recommendations";
const ASSET_SEG = "cdn|apps|extensions|gorgias|js|me\\.judge\\.public-static-assets|19512903";

/** Root-relative URLs -> under BASE (attributes, srcset candidates, url(), quoted strings and escaped JSON). */
function rewrite(text, { html = false } = {}) {
  let t = text;
  t = t.replace(/(["'])\/collections\/[^/"'?#\s]+\/products\//g, "$1/products/");
  t = t.replace(/(\\\/)collections\\\/[^"'?#\s\\]+\\\/products\\\//g, "$1products\\/");
  if (html) {
    t = t.replace(
      new RegExp(`(\\s(?:href|src|action|poster|srcset|data-src|data-srcset|data-url|data-href|data-link|content)=["'])\\/(?!\\/)(?!${B.slice(1)}(?:[/"']))`, "g"),
      `$1${BASE}/`,
    );
  }
  t = t.replace(new RegExp(`(["'\`(\\s,=])\\/(${SEG})(?=[/"'\`?#.\\s),\\\\]|$)`, "g"), `$1${BASE}/$2`);
  t = t.replace(new RegExp(`(["'(\\s,])\\\\\\/(${SEG})(?=\\\\\\/|["'?#.])`, "g"), `$1\\/${BASE.slice(1)}\\/$2`);
  t = t.replace(new RegExp(`(\\\\u0022)\\/(${SEG})(?=[/?#.])`, "g"), `$1${BASE}/$2`);
  t = t.replace(/(Shopify\.routes\.root\s*=\s*["'])\/(["'])/g, `$1${BASE}/$2`);
  t = t.replace(/((?:root_url|root)["']?\s*:\s*["'])\/(["'])/g, `$1${BASE}/$2`);
  return t;
}

const shim = fs.readFileSync(path.join(ROOT, "scripts", "static", "shim.js"), "utf8").replace("__BASE__", BASE);
const banner =
  `<div id="portfolio-banner" role="note" translate="no" style="position:relative;z-index:2147483000;display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:.35rem 1rem;padding:6px 12px;background:#111;color:#f5f0e8;font:500 12px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;text-align:center;letter-spacing:0;text-transform:none">` +
  `<span>Reproduction réalisée pour mon portfolio — ce n'est pas le site officiel de la marque. Aucun achat possible.</span>` +
  `<a href="${REPO_URL}" target="_blank" rel="noopener" style="color:inherit;text-decoration:underline">Voir le code</a>` +
  `<a href="${PORTFOLIO_URL}" style="color:inherit;text-decoration:underline">← Portfolio</a></div>`;

/** Next.js server output -> static page. */
function finishPage(raw) {
  let t = raw;
  // Next runtime: flight data + chunks (nothing to hydrate: the page is one raw HTML fragment)
  t = t.replace(/<script>\s*\(?self\.__next_f[\s\S]*?<\/script>/g, "");
  t = t.replace(/<script[^>]*src="\/_next\/static\/chunks\/[^"]*"[^>]*><\/script>/g, "");
  t = t.replace(/<link[^>]*rel="(?:preload|modulepreload)"[^>]*as="script"[^>]*\/?>/g, "");
  t = t.replace(/<link[^>]*as="script"[^>]*rel="(?:preload|modulepreload)"[^>]*\/?>/g, "");
  t = t.replace(/<script[^>]*id="__next[^"]*"[^>]*>[\s\S]*?<\/script>/g, "");
  t = rewrite(t, { html: true });
  t = t.replace(/<meta name="robots"[^>]*>/gi, "");
  t = t.replace(/<head>/, `<head><meta name="robots" content="noindex, nofollow"/><script>${shim}</script>`);
  t = t.replace(/(<body[^>]*>)/, `$1${banner}`);
  return t;
}

async function get(url, extra = {}) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(ORIGIN + url, { headers: { cookie: COOKIE, ...extra }, redirect: "manual" });
      const body = Buffer.from(await res.arrayBuffer());
      return { status: res.status, body, type: res.headers.get("content-type") || "" };
    } catch (e) {
      if (attempt === 2) throw e;
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
}

function write(rel, data) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, data);
}

async function pool(items, n, fn) {
  let i = 0;
  let done = 0;
  const workers = Array.from({ length: n }, async () => {
    while (i < items.length) {
      const item = items[i++];
      try {
        await fn(item);
      } catch (e) {
        console.error("FAIL", item, e.message);
      }
      if (++done % 50 === 0) console.log(`  ${done}/${items.length}`);
    }
  });
  await Promise.all(workers);
}

const urlOfKey = (key) => (key === "index" ? "/" : "/" + key.split("__").map(encodeURIComponent).join("/"));
const dirOfKey = (key) => (key === "index" ? "" : key.split("__").join("/"));

async function main() {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(OUT, { recursive: true });
  const keys = JSON.parse(fs.readFileSync(path.join(DATA, "page-keys.json"), "utf8")).filter(
    (k) => k !== "404" && !k.includes("__q_"),
  );
  const pages = keys.map((k) => ({ key: k, url: urlOfKey(k), dir: dirOfKey(k) }));
  pages.push({ key: "pages__fit-results", url: "/pages/fit-results", dir: "pages/fit-results" });

  console.log(`pages: ${pages.length}`);
  const rebuyJobs = new Map();
  await pool(pages, 4, async (p) => {
    const r = await get(p.url);
    if (r.status !== 200) {
      console.warn("page", p.url, r.status);
      return;
    }
    const htmlText = r.body.toString("utf8");
    write(path.join(p.dir, "index.html"), finishPage(htmlText));
    // Rebuy widgets of the page (public/js/pepper-apps.js initRebuy, non-cart widgets)
    for (const m of htmlText.matchAll(/<[^>]*data-rebuy-id="(\d+)"[^>]*>/g)) {
      const id = m[1];
      if (id === "280842") continue; // cart drawer widget: cart is empty
      const ids = (m[0].match(/data-rebuy-shopify-product-ids="([^"]*)"/) || [])[1] || "";
      const exclude = id === "32619" ? ids : "";
      const viewed = id === "32619" ? "&viewed=" : "";
      const pathName = p.url === "/" ? "/" : p.url;
      const slug = (pathName.replace(/\/+$/, "") || "").replace(/\//g, "_") || "_";
      const query = `?shopify_product_ids=${ids}&exclude_product_ids=${exclude}${viewed}&url=${encodeURIComponent(pathName)}`;
      rebuyJobs.set(`${id}/${ids.replace(/,/g, "-")}@${slug}`, `/api/apps/rebuy/${id}${query}`);
    }
  });

  console.log("404 page");
  const nf = await get("/this-page-does-not-exist-pepper-demo");
  write("404.html", finishPage(nf.body.toString("utf8")));

  console.log("product JSON + ?view=price");
  const products = keys.filter((k) => k.startsWith("products__")).map((k) => k.slice("products__".length));
  await pool(products, 6, async (h) => {
    const js = await get(`/products/${encodeURIComponent(h)}.js`);
    if (js.status === 200) write(`products/${h}.js`, rewrite(js.body.toString("utf8")));
    const price = await get(`/products/${encodeURIComponent(h)}?view=price`);
    if (price.status === 200) write(`products/${h}/__sections/view-price.html`, rewrite(price.body.toString("utf8"), { html: true }));
  });

  console.log("collections ?section_id=api-collection");
  const collections = keys.filter((k) => k.startsWith("collections__")).map((k) => k.slice("collections__".length));
  await pool(collections, 4, async (c) => {
    const u = `/collections/${encodeURIComponent(c)}`;
    const r = await get(`${u}?section_id=api-collection`, { referer: ORIGIN + u });
    if (r.status === 200) write(`collections/${c}/__sections/api-collection.html`, rewrite(r.body.toString("utf8"), { html: true }));
  });

  console.log("cart.js");
  for (const f of ["cart.js", "cart.json"]) {
    const r = await get(`/${f}`);
    if (r.status === 200) write(f, rewrite(r.body.toString("utf8")));
  }

  console.log(`rebuy: ${rebuyJobs.size}`);
  await pool([...rebuyJobs.entries()], 6, async ([file, url]) => {
    const r = await get(url);
    if (r.status === 200) write(`api/apps/rebuy/${file}.json`, rewrite(r.body.toString("utf8")));
  });

  console.log("predictive search");
  const terms = new Set([""]);
  for (const w of ["bra", "bras", "underwear", "lift up", "lace", "bikini", "thong", "swim", "bundle", "wirefree", "cotton", "sale", "gift card", "bralette", "push up", "strapless", "hiphugger", "pack", "black", "nude"]) {
    for (let i = 1; i <= w.length; i++) terms.add(w.slice(0, i).trim());
  }
  await pool([...terms], 6, async (term) => {
    const r = await get(`/search/suggest?q=${encodeURIComponent(term)}&resources[limit]=50&section_id=search-drawer`);
    if (r.status === 200) write(`search/suggest/${term || "_empty"}.html`, rewrite(r.body.toString("utf8"), { html: true }));
  });

  console.log("Judge.me + Storefront data");
  for (const [from, to] of [["apps/judgeme", "api/apps/judgeme-data"], ["storefront", "api/storefront"]]) {
    for (const f of fs.readdirSync(path.join(DATA, from))) {
      write(path.join(to, f), rewrite(fs.readFileSync(path.join(DATA, from, f), "utf8")));
    }
  }

  console.log("Next CSS");
  const chunks = path.join(ROOT, ".next", "static", "chunks");
  for (const f of fs.existsSync(chunks) ? fs.readdirSync(chunks) : []) {
    if (f.endsWith(".css")) write(`_next/static/chunks/${f}`, rewrite(fs.readFileSync(path.join(chunks, f), "utf8")));
  }
  copyDir(path.join(ROOT, ".next", "static", "css"), path.join(OUT, "_next", "static", "css"));
  copyDir(path.join(ROOT, ".next", "static", "media"), path.join(OUT, "_next", "static", "media"));

  console.log("public assets");
  copyAssets();

  write("robots.txt", "User-agent: *\nDisallow: /\n");
  write(".nojekyll", "");
  console.log("done");
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.cpSync(from, to, { recursive: true });
}

const TEXT = new Set([".js", ".css", ".json", ".html", ".htm", ".m3u8", ".txt", ".xml", ".mjs"]);
const KEEP_ALWAYS = new Set([...TEXT, ".svg", ".woff", ".woff2", ".ttf", ".otf", ".eot", ".ico"]);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else out.push(p);
  }
  return out;
}

/** Copy public/: scripts, styles, fonts always; media only when referenced by an exported file. */
function copyAssets() {
  const copied = new Set();
  const queue = [];
  const copyOne = (rel) => {
    const clean = rel.split(/[?#]/)[0];
    let decoded = clean;
    try {
      decoded = decodeURIComponent(clean);
    } catch {
      /* raw */
    }
    if (copied.has(decoded)) return;
    const src = path.join(PUBLIC, decoded);
    if (!src.startsWith(PUBLIC) || !fs.existsSync(src) || !fs.statSync(src).isFile()) return;
    copied.add(decoded);
    const ext = path.extname(decoded).toLowerCase();
    if (ext === ".map") return;
    if (TEXT.has(ext)) {
      const text = rewrite(fs.readFileSync(src, "utf8"), { html: ext === ".html" || ext === ".htm" })
        // no API key in the published site (the live theme's Storefront token): the shim answers GraphQL locally
        .replace(/(token\s*:\s*["'])[0-9a-f]{32}(["'])/g, "$1demo-token-removed$2");
      write(decoded, text);
      queue.push({ rel: decoded, text });
    } else {
      fs.mkdirSync(path.dirname(path.join(OUT, decoded)), { recursive: true });
      fs.copyFileSync(src, path.join(OUT, decoded));
    }
  };
  for (const file of walk(PUBLIC)) {
    const ext = path.extname(file).toLowerCase();
    if (KEEP_ALWAYS.has(ext)) copyOne(path.relative(PUBLIC, file).split(path.sep).join("/"));
  }
  const refRe = new RegExp(`${B}/((?:${ASSET_SEG})/[^"'\\s)<>?#,\\\\]+)`, "g");
  const escRe = new RegExp(`\\\\/${B.slice(1)}\\\\/((?:${ASSET_SEG})(?:\\\\/[^"'\\s)<>?#,\\\\]+)+)`, "g");
  const scan = (text, rel) => {
    for (const m of text.matchAll(refRe)) copyOne(m[1]);
    for (const m of text.matchAll(escRe)) copyOne(m[1].replace(/\\\//g, "/"));
    if (rel && rel.endsWith(".css")) {
      for (const m of text.matchAll(/url\(\s*["']?(?!data:|https?:|\/)([^"')]+)["']?\s*\)/g)) {
        copyOne(path.posix.join(path.posix.dirname(rel), m[1]));
      }
    }
  };
  for (const file of walk(OUT)) {
    if (TEXT.has(path.extname(file).toLowerCase())) scan(fs.readFileSync(file, "utf8"));
  }
  while (queue.length) {
    const { rel, text } = queue.shift();
    scan(text, rel);
  }
  console.log(`  copied ${copied.size} files from public/`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
