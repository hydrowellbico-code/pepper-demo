/*
 * Static demo shim (GitHub Pages). Injected first in the <head> of every exported page by scripts/static/export.mjs.
 *
 * The Next.js app answers the Shopify storefront endpoints the original theme JS calls (cart, product JSON, Section
 * Rendering API, Storefront GraphQL, Judge.me / Rebuy widgets…) with route handlers. A static host has no server, so
 * this script maps those calls onto files written at export time, or disables them cleanly:
 *  - root-relative URLs built by scripts get the /<repo> prefix;
 *  - cart writes (add / change / update / clear), checkout, newsletter and country forms -> "demo" notice, nothing sent;
 *  - Section Rendering API -> pre-rendered section files, else the section cut out of the static page;
 *  - Storefront GraphQL -> recorded answers (same sha1 key as the route handler);
 *  - Judge.me reviews -> sorted / filtered / paginated in the browser (same rules as the route handler);
 *  - cross-origin writes and beacons -> dropped.
 */
(function () {
  var BASE = "__BASE__";
  var NOTICE_CART = "Démo portfolio : panier et paiement désactivés.";
  var NOTICE_FORM = "Démo portfolio : envoi désactivé, aucune donnée n'est transmise.";
  var nativeFetch = window.fetch.bind(window);

  function toast(text) {
    try {
      var el = document.getElementById("demo-toast");
      if (!el) {
        el = document.createElement("div");
        el.id = "demo-toast";
        el.setAttribute("role", "status");
        el.style.cssText =
          "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:2147483647;background:#111;color:#f5f0e8;" +
          "font:500 14px/1.4 system-ui,-apple-system,Segoe UI,sans-serif;padding:12px 18px;border-radius:6px;" +
          "box-shadow:0 6px 24px rgba(0,0,0,.25);max-width:90vw;text-align:center;transition:opacity .3s";
        document.body.appendChild(el);
      }
      el.textContent = text;
      el.style.opacity = "1";
      clearTimeout(el._t);
      el._t = setTimeout(function () { el.style.opacity = "0"; }, 3500);
    } catch (e) { /* ignore */ }
  }
  window.__demoNotice = toast;

  function prefixPath(p) {
    if (typeof p !== "string" || p.charAt(0) !== "/" || p.charAt(1) === "/") return p;
    if (p === BASE || p.indexOf(BASE + "/") === 0) return p;
    return BASE + p;
  }
  function strip(path) {
    if (path === BASE) return "/";
    return path.indexOf(BASE + "/") === 0 ? path.slice(BASE.length) : path;
  }
  function json(data, status) {
    return new Response(JSON.stringify(data), { status: status || 200, headers: { "content-type": "application/json" } });
  }
  function html(text, status) {
    return new Response(text, { status: status || 200, headers: { "content-type": "text/html; charset=utf-8" } });
  }
  function staticUrl(path) {
    return BASE + path;
  }
  function pageDir(path) {
    var p = path.replace(/\/+$/, "");
    var m = p.match(/^\/collections\/[^/]+\/products\/([^/]+)$/);
    if (m) p = "/products/" + m[1];
    return p;
  }

  // ---- Section Rendering API ------------------------------------------------------------------------------------
  var pageCache = {};
  function pageDoc(path) {
    var dir = pageDir(path);
    if (!pageCache[dir]) {
      pageCache[dir] = nativeFetch(staticUrl(dir + "/"))
        .then(function (r) { return r.ok ? r.text() : ""; })
        .then(function (t) { return new DOMParser().parseFromString(t, "text/html"); })
        .catch(function () { return null; });
    }
    return pageCache[dir];
  }
  function sectionHtml(path, id) {
    var dir = pageDir(path);
    var file = staticUrl(dir + "/__sections/" + encodeURIComponent(id) + ".html");
    return nativeFetch(file).then(function (r) {
      if (r.ok) return r.text();
      return pageDoc(path).then(function (doc) {
        var el = doc && doc.getElementById("shopify-section-" + id);
        return el ? el.outerHTML : null;
      });
    });
  }

  // ---- Storefront GraphQL -----------------------------------------------------------------------------------------
  function sha1Hex(text) {
    return crypto.subtle.digest("SHA-1", new TextEncoder().encode(text)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    });
  }
  function storefront(version, bodyText) {
    var body = {};
    try { body = JSON.parse(bodyText || "{}"); } catch (e) { return Promise.resolve(json({ errors: [{ message: "Invalid JSON" }] }, 400)); }
    var query = body.query || "";
    if (/query getVariantComponents\b/.test(query)) return Promise.resolve(json({ data: { nodes: [] } }));
    var raw = version + "\n" + (query + (body.variables ? JSON.stringify(body.variables) : "")).replace(/\s+/g, " ").trim();
    return sha1Hex(raw).then(function (hex) {
      return nativeFetch(staticUrl("/api/storefront/" + hex.slice(0, 20) + ".json")).then(function (r) {
        return r.ok ? r.text().then(function (t) { return new Response(t, { headers: { "content-type": "application/json" } }); })
          : json({ errors: [{ message: "Storefront query not captured" }] });
      });
    });
  }

  // ---- Judge.me (same rules as src/app/api/apps/judgeme/[id]/route.ts) --------------------------------------------
  var jdgmCache = {};
  function jdgmData(id) {
    if (!/^\d+$/.test(id)) return Promise.resolve(null);
    if (!jdgmCache[id]) {
      jdgmCache[id] = nativeFetch(staticUrl("/api/apps/judgeme-data/" + id + ".json"))
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; });
    }
    return jdgmCache[id];
  }
  function newest(a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : 0; }
  function ordered(source, sort) {
    var all = source.reviews || [];
    var sorted = all.slice();
    function rank(list) { var m = new Map(); (list || []).forEach(function (index, pos) { m.set(all[index], pos); }); return m; }
    function byRank(r) { return function (a, b) { var x = r.has(a) ? r.get(a) : Infinity, y = r.has(b) ? r.get(b) : Infinity; return (x - y) || newest(a, b); }; }
    function first(pick) { return function (a, b) { return (Number(pick(b)) - Number(pick(a))) || newest(a, b); }; }
    switch (sort) {
      case "created_at": return sorted.sort(newest);
      case "lowest_rating": return sorted.sort(function (a, b) { return (a.rating - b.rating) || newest(a, b); });
      case "with_pictures": return sorted.filter(function (r) { return r.pictures.length || r.video; }).sort(newest);
      case "pictures_first": return sorted.sort(first(function (r) { return r.pictures.length > 0; }));
      case "videos_first": return sorted.sort(first(function (r) { return Boolean(r.video); }));
      case "most_helpful": return sorted.sort(byRank(rank(source.helpful)));
      case "most_relevant": return sorted.sort(byRank(rank(source.relevant)));
      default: return sorted.sort(function (a, b) { return (b.rating - a.rating) || newest(a, b); });
    }
  }
  function reviewText(r) {
    return (r.title + " " + r.body).replace(/<[^>]+>/g, " ").replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").toLowerCase();
  }
  function judgeme(id, query) {
    return jdgmData(id).then(function (data) {
      if (!data) return json({ error: "not found" }, 404);
      return (data.group ? jdgmData(data.group) : Promise.resolve(null)).then(function (group) {
        var source = group || data;
        var list = ordered(source, query.get("sort_by") || "highest_rating");
        var rating = Number(query.get("filter_rating"));
        if (rating >= 1 && rating <= 5) list = list.filter(function (r) { return r.rating === rating; });
        var search = (query.get("search") || "").trim().toLowerCase();
        if (search) list = list.filter(function (r) { return reviewText(r).indexOf(search) !== -1; });
        list = list.slice(0, 1000);
        var totalPages = Math.max(1, Math.ceil(list.length / 5));
        var page = Math.min(Math.max(1, Number(query.get("page")) || 1), totalPages);
        return json({ summary: data.summary, totalPages: totalPages, page: page, reviews: list.slice((page - 1) * 5, page * 5) });
      });
    });
  }

  // ---- Router -------------------------------------------------------------------------------------------------------
  function route(url, method, bodyText) {
    var path = strip(url.pathname);
    var q = url.searchParams;
    var m;
    if ((m = path.match(/^\/cart\/(add|change|update|clear)(?:\.js)?$/))) {
      toast(NOTICE_CART);
      return Promise.resolve(json({ status: 422, message: "Demo", description: NOTICE_CART }, 422));
    }
    if (path === "/cart" && method === "POST") { toast(NOTICE_CART); return Promise.resolve(json({ status: 422, description: NOTICE_CART }, 422)); }
    if ((m = path.match(/^\/api\/([^/]+)\/graphql\.json$/))) return storefront(m[1], bodyText);
    if ((m = path.match(/^\/api\/apps\/judgeme\/([^/]+)$/))) return judgeme(m[1], q);
    if ((m = path.match(/^\/api\/apps\/rebuy\/([^/]+)$/))) {
      var ids = (q.get("shopify_product_ids") || "").replace(/,/g, "-");
      var page = pageDir(strip(q.get("url") || "/")).replace(/\//g, "_") || "_";
      return nativeFetch(staticUrl("/api/apps/rebuy/" + m[1] + "/" + ids + "@" + page + ".json")).then(function (r) {
        return r.ok ? r : json({ products: [] });
      });
    }
    if (/^\/api\/klaviyo\//.test(path) || path === "/localization" || /^\/contact/.test(path)) {
      toast(NOTICE_FORM);
      return Promise.resolve(json({ status: "demo" }));
    }
    if (path.indexOf("/search/suggest") === 0) {
      var term = (q.get("q") || "").trim().toLowerCase();
      return nativeFetch(staticUrl("/search/suggest/" + encodeURIComponent(term || "_empty") + ".html")).then(function (r) {
        return r.ok ? r : nativeFetch(staticUrl("/search/suggest/_empty.html"));
      });
    }
    if (q.has("view")) {
      var view = q.get("view");
      if (view === "line-item-props") return Promise.resolve(html('\n\n{"properties":{}}\n'));
      return sectionHtml(path, "view-" + view).then(function (t) { return t == null ? html("", 404) : html(t); });
    }
    if (q.has("sections")) {
      var list = q.get("sections").split(",").map(function (s) { return s.trim(); }).filter(Boolean);
      return Promise.all(list.map(function (id) { return sectionHtml(path, id); })).then(function (parts) {
        var out = {};
        list.forEach(function (id, i) { out[id] = parts[i]; });
        return json(out);
      });
    }
    if (q.has("section_id")) {
      return sectionHtml(path, q.get("section_id")).then(function (t) { return t == null ? html("", 404) : html(t); });
    }
    return null;
  }

  window.fetch = function (input, init) {
    try {
      var reqUrl = typeof input === "string" ? input : input instanceof URL ? input.href : input && input.url;
      var method = ((init && init.method) || (input && input.method) || "GET").toUpperCase();
      if (typeof reqUrl === "string") {
        var url = new URL(prefixPath(reqUrl), location.href);
        if (url.origin !== location.origin) {
          if (method !== "GET" && method !== "HEAD") return Promise.resolve(json({}));
          return nativeFetch(input, init);
        }
        var bodyText = init && typeof init.body === "string" ? init.body : "";
        var routed = route(url, method, bodyText);
        if (routed) return routed;
        if (typeof input === "string" || input instanceof URL) return nativeFetch(url.href, init);
      }
    } catch (e) { /* fall through */ }
    return nativeFetch(input, init);
  };

  var nativeOpen = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (method, url) {
    var args = Array.prototype.slice.call(arguments);
    try {
      if (typeof url === "string") {
        var u = new URL(prefixPath(url), location.href);
        if (u.origin !== location.origin && String(method).toUpperCase() !== "GET") args[1] = "data:application/json,{}";
        else args[1] = u.origin === location.origin ? u.pathname + u.search + u.hash : url;
      }
    } catch (e) { /* ignore */ }
    return nativeOpen.apply(this, args);
  };

  if (navigator.sendBeacon) navigator.sendBeacon = function () { return true; };

  // ---- Forms and checkout links -----------------------------------------------------------------------------------
  function blockedForm(form) {
    var method = (form.getAttribute("method") || "get").toLowerCase();
    var action = form.getAttribute("action") || "";
    if (method === "post") return true;
    return /checkout|klaviyo|kmail|subscribe|contact|account|localization/i.test(action);
  }
  function noticeFor(form) {
    var action = (form.getAttribute("action") || "") + " " + (form.id || "") + " " + (form.className || "");
    return /cart|checkout|product/i.test(action) ? NOTICE_CART : NOTICE_FORM;
  }
  document.addEventListener("submit", function (e) {
    var form = e.target;
    if (!form || !blockedForm(form)) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toast(noticeFor(form));
  }, true);
  var nativeSubmit = HTMLFormElement.prototype.submit;
  HTMLFormElement.prototype.submit = function () {
    if (blockedForm(this)) { toast(noticeFor(this)); return; }
    return nativeSubmit.call(this);
  };
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest('a[href*="/checkout"], button[name="checkout"], [href*="myshopify.com/checkout"]') : null;
    if (!t) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    toast(NOTICE_CART);
  }, true);
})();
