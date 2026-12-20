/* eslint-disable @typescript-eslint/no-this-alias -- XHR shim keeps the request object for the async answer */
/* CLONE: local network for Klaviyo's onsite runtime (klaviyo.js + its chunks, scripts/build_klaviyo_onsite.py): the
 * sign-up forms / popups ("Sign Up before Black Friday" spin to win for US visitors, "International Email Capture"
 * for the other markets…) run exactly as on the live store, but every call to Klaviyo is answered here:
 *  - forms configuration (static-forms…/full-forms): the answer recorded on live (images local), with the
 *    client-geo-country / client-geo-continent headers of the visitor's market (window.Shopify.country), which the
 *    forms' GEO_IP targeting reads (Klaviyo's CDN sets them from the IP);
 *  - geo-ip lookup, custom fonts, account settings: recorded / derived answers;
 *  - spin to win outcome (client/form-outcome-views): drawn with the wheel's slice probabilities of the form config,
 *    like Klaviyo's server; unique coupon (api/onsite/coupon-code): a locally generated code (live: from Shopify);
 *  - subscriptions, events, sessions, analytics: an empty success. Nothing leaves the browser.
 * Klaviyo uses XMLHttpRequest (unfetch) for its API calls; fetch / sendBeacon / script / image requests to Klaviyo
 * hosts (and the DataDome bot check it loads) are dropped too. */
(function (w) {
  if (w.__KL_ONSITE_SHIM) return;
  w.__KL_ONSITE_SHIM = 1;
  var BASE = "/pepper-demo/apps/klaviyo/onsite/";
  var HOSTS = /^(?:https?:)?\/\/([a-z0-9.-]*\.)?(klaviyo\.com|klaviyomail\.com|klaviyo-dev\.com|datadome\.co|d3k81ch9hvuctc\.cloudfront\.net)(?=[/:?#]|$)/i;
  var CONTINENT = {
    US: "NA", CA: "NA", MX: "NA", AU: "OC", NZ: "OC", JP: "AS", HK: "AS", SG: "AS", KR: "AS", IL: "AS", SA: "AS",
    AE: "AS", BJ: "AF",
  };
  function country() {
    var c = w.Shopify && w.Shopify.country;
    return typeof c === "string" && c ? c : "US";
  }
  function continent() { return CONTINENT[country()] || "EU"; }
  function code() {
    var a = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", s = "";
    for (var i = 0; i < 12; i++) s += a.charAt(Math.floor(Math.random() * a.length));
    return s;
  }
  var exchange = null;
  function exchangeId() {
    if (!exchange) {
      exchange = "";
      var a = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
      for (var i = 0; i < 40; i++) exchange += a.charAt(Math.floor(Math.random() * a.length));
    }
    return exchange;
  }
  var X = w.XMLHttpRequest;
  var open = X.prototype.open, send = X.prototype.send, setH = X.prototype.setRequestHeader;
  function local(path) {
    return new Promise(function (resolve) {
      var x = new X();
      open.call(x, "GET", BASE + path, true);
      x.onload = function () { resolve(x.responseText); };
      x.onerror = function () { resolve("{}"); };
      send.call(x);
    });
  }
  // [status, body, extra headers]
  var log = (w.__klaviyoShimLog = []);
  // spin to win: the server draws the outcome view with the probabilities of the wheel's slices (form config)
  function outcome(body) {
    var versionId = null;
    try { versionId = String(JSON.parse(body).data.relationships["form-version"].data.id); } catch { versionId = null; }
    return local("api/full-forms.json").then(function (txt) {
      var slices = [];
      (function walk(o, inVersion) {
        if (!o || typeof o !== "object") return;
        var here = inVersion || (o.form_version_id != null && String(o.form_version_id) === versionId && Array.isArray(o.views));
        if (here && o.component_type === "SPIN_TO_WIN" && o.data && o.data.wheel_logic) slices = slices.concat(o.data.wheel_logic.slices || []);
        Object.keys(o).forEach(function (k) { walk(o[k], here); });
      })(JSON.parse(txt), false);
      var total = slices.reduce(function (t, s) { return t + (s.probability || 0); }, 0);
      var r = Math.random() * total;
      for (var i = 0; i < slices.length; i++) {
        r -= slices[i].probability || 0;
        if (r < 0) return slices[i].child_view_id;
      }
      return slices.length ? slices[0].child_view_id : null;
    });
  }
  function answer(method, url, body) {
    var u = url.replace(/^(?:https?:)?\/\//, "");
    log.push(method + " " + u.slice(0, 120));
    var json = { "content-type": "application/json" };
    if (/^static-forms\.klaviyo\.com\/forms\/api\/v\d+\/[^/]+\/full-forms/.test(u)) {
      return local("api/full-forms.json").then(function (b) {
        return [200, b, { "content-type": "application/json", "client-geo-country": country(), "client-geo-continent": continent() }];
      });
    }
    if (/\/forms\/api\/v\d+\/geo-ip/.test(u)) {
      return Promise.resolve([200, JSON.stringify({ country_code: country(), continent_code: continent() }), json]);
    }
    if (/^fast\.a\.klaviyo\.com\/custom-fonts\//.test(u)) return local("api/custom-fonts.json").then(function (b) { return [200, b, json]; });
    if (/^fast\.a\.klaviyo\.com\/atlas\/api\/public\/settings\//.test(u)) return local("api/atlas-settings.json").then(function (b) { return [200, b, json]; });
    if (/^fast\.a\.klaviyo\.com\/atlas\/api\/public\/l10n\//.test(u)) return local("api/atlas-l10n-en.json").then(function (b) { return [200, b, json]; });
    if (/\/api\/onsite\/coupon-code/.test(u)) return Promise.resolve([200, JSON.stringify({ code: code() }), json]);
    // identify (tracker): the answer carries the profile's exchange id, which the forms wait for before submitting
    if (/^a\.klaviyo\.com\/client\/profiles/.test(u)) {
      return Promise.resolve([202, JSON.stringify({ meta: { exchange_id: exchangeId(), should_clear_cookie: false } }), json]);
    }
    if (/\/client\/form-outcome-views/.test(u)) return outcome(body).then(function (id) {
      return [202, JSON.stringify({ data: { type: "form-outcome-view", attributes: { outcome_view_id: id } } }), json];
    });
    if (method === "GET") return Promise.resolve([200, "{}", json]);
    return Promise.resolve([202, "", {}]);
  }
  X.prototype.open = function (m, u) {
    this.__kl = HOSTS.test(String(u)) ? { method: String(m).toUpperCase(), url: String(u) } : null;
    if (!this.__kl) return open.apply(this, arguments);
  };
  X.prototype.setRequestHeader = function () {
    if (!this.__kl) return setH.apply(this, arguments);
  };
  X.prototype.send = function () {
    if (!this.__kl) return send.apply(this, arguments);
    var x = this;
    answer(this.__kl.method, this.__kl.url, arguments[0]).then(function (r) {
      var headers = r[2], raw = Object.keys(headers).map(function (k) { return k + ": " + headers[k]; }).join("\r\n");
      var def = function (k, v) { Object.defineProperty(x, k, { value: v, configurable: true }); };
      def("readyState", 4); def("status", r[0]); def("statusText", r[0] === 200 ? "OK" : "Accepted");
      def("responseText", r[1]); def("response", r[1]); def("responseURL", x.__kl.url);
      x.getAllResponseHeaders = function () { return raw ? raw + "\r\n" : ""; };
      x.getResponseHeader = function (h) { return headers[String(h).toLowerCase()] || null; };
      // dispatched events also run the on* handler properties (unfetch sets onload)
      ["readystatechange", "load", "loadend"].forEach(function (t) { x.dispatchEvent(new Event(t)); });
    });
  };
  // installed now and again once the page is loaded, on top of the product area's fetch stub (public/js/pepper-apps.js
  // answers every a.klaviyo.com/client/ call with an empty 202, which the forms cannot read)
  function wrapFetch() {
    var f = w.fetch;
    if (!f || f.__klOnsite) return;
    var mine = function (input, init) {
      var u = typeof input === "string" ? input : input && input.url;
      if (!HOSTS.test(String(u))) return f.apply(this, arguments);
      var m = String((init && init.method) || (input && input.method) || "GET").toUpperCase();
      return answer(m, String(u), init && init.body).then(function (r) {
        return new Response(r[1] === "" ? null : r[1], { status: r[0], headers: r[2] });
      });
    };
    mine.__klOnsite = 1;
    w.fetch = mine;
  }
  wrapFetch();
  w.addEventListener("DOMContentLoaded", wrapFetch);
  w.addEventListener("load", wrapFetch);
  if (w.navigator && w.navigator.sendBeacon) {
    var beacon = w.navigator.sendBeacon.bind(w.navigator);
    w.navigator.sendBeacon = function (u) { return HOSTS.test(String(u)) ? true : beacon.apply(null, arguments); };
  }
  [["HTMLScriptElement", "src"], ["HTMLImageElement", "src"]].forEach(function (p) {
    var proto = w[p[0]] && w[p[0]].prototype;
    var d = proto && Object.getOwnPropertyDescriptor(proto, p[1]);
    if (!d) return;
    Object.defineProperty(proto, p[1], {
      configurable: true,
      get: d.get,
      set: function (v) {
        if (HOSTS.test(String(v))) return;
        d.set.call(this, v);
      },
    });
  });
})(window);
