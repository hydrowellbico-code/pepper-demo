/* eslint-disable @typescript-eslint/no-this-alias -- XHR shim keeps the request object for the async answer */
/* CLONE: local network for the Digioh runtime (scripts/build_digioh.py). Submissions, analytics pixels and lookups
 * are answered here with an empty success: nothing leaves the browser. The geo lookup (localStorage "dgdr", normally
 * filled by forms.wearpepper.com/.../jsonp/z from the visitor's IP) is the answer recorded on the live store with its
 * location set to the United States (the store's default market, with a placeholder IP: Digioh only applies a geo
 * answer that has one; the quiz boxes differ for US / CA visitors: box
 * 270050 "US with Dropdowns" on /pepper-demo/pages/size-quiz, 277237 on /pepper-demo/pages/fit-guide), without a timestamp (never refetched). */
(function (w) {
  if (w.__DIGIOH_SHIM) return;
  w.__DIGIOH_SHIM = 1;
  // the box iframe is about:blank: use the page's location
  var L = w.location;
  try { if (!L.host && w.parent && w.parent.location.host) L = w.parent.location; } catch { /* cross-origin */ }
  var REMOTE_PATHS = /\/apps\/digioh\/(?:sub77784t6|suc329b45s|a4flkt7l2b|jnxs3jkh45|lgev3f7m0c|cou780rkla)\/|\/z9g\/|\/Keen\//;
  function isLocal(u) {
    try {
      var x = new URL(String(u), L.href);
      return x.host === L.host && !REMOTE_PATHS.test(x.pathname);
    } catch {
      return false;
    }
  }
  try {
    var top = w;
    try { top = w.parent && w.parent.localStorage ? w.parent : w; } catch { top = w; }
    top.localStorage.setItem("dgdr", "{\"env_ver\":\"digioh-1.0\",\"value\":\"N4Ig5gpg9iBcoCcJgJZQHYH0DGUAmEcIIANCLugC4roRWboCGAtobCAHJQKUAWABAEFWCFNkakQAG0bVKAVwJwADGRQAHIsoB0OvZKSoMDFm2Jlc8qggCeJ1kQCq6FJQh5-AZUqyIAZ0lsVxsiQKgrSlscfDNHT0lqVkwALwwzSSkMVAUlWFVyDGpaelxczkEQAF8yP3lsbH8A2Ej5CDIERnQ8OAB2AE4-gFY-gDYyPAl2ACNkgCopgGt5gD9GPAAfABF.BcoodQBSKflZm3WAdRo8KAB3P34ARmUDxmWpv1nsAEcAEmUAPSmjFm6lEzEYtk8UAAZpQbhCIAAVGzqCDrABCCFufggCAOQVmEGW6HWAGFeFjWPi3sxZoxeMtsOo.v8bsteOsOIjHnoXmBlngwLMvoz0HSprNmOsHoMerp5c88BKprxPnhPlJ5ngBdhZlJGSdKALVYxoQKIJ9VdgELNteoIdRGFIAJIEKgoaFiWRoMVTL6fJZTG3qZYIZbyVavM1-AVSFl4aGzFCM5WUW0fKaavD-.kNWYAKzeuqm6ltYuSGKkNAWRxQn11eHVUyFADdVkTGNhGQAPdaYKpAA_\",\"expires\":4102444800000}");
  } catch { /* storage blocked */ }
  var SHEET = "https://docs.google.com/spreadsheets/d/1TeGpk5WlZaRYuzIWDVA4ttRwyQeKrg8bApTpJea6hG8/export";
  function sameScheme(u) {
    if (String(u).indexOf(SHEET) === 0) return "/pepper-demo/apps/digioh/sheets/size-quiz.csv";
    u = String(u).replace(/^https?:\/\/www\.lightboxcdn\.com\//, "/pepper-demo/apps/digioh-lbx/").replace(/^https?:\/\/s3\.lightboxcdn\.com\//, "/pepper-demo/apps/digioh-s3/");
    return String(u).replace(/^https?:\/\/([^/]+)/, function (all, host) {
      return host === L.host ? L.protocol + "//" + host : all;
    });
  }
  var X = w.XMLHttpRequest;
  if (X) {
    var open = X.prototype.open, send = X.prototype.send, setH = X.prototype.setRequestHeader;
    X.prototype.open = function (m, u) {
      this.__fake = !isLocal(sameScheme(u));
      if (this.__fake) return;
      var args = Array.prototype.slice.call(arguments);
      args[1] = sameScheme(u);
      return open.apply(this, args);
    };
    X.prototype.setRequestHeader = function () {
      if (!this.__fake) return setH.apply(this, arguments);
    };
    X.prototype.send = function () {
      if (!this.__fake) return send.apply(this, arguments);
      var x = this;
      var def = function (k, v) { Object.defineProperty(x, k, { value: v, configurable: true }); };
      def("readyState", 4); def("status", 200); def("statusText", "OK");
      def("responseText", "{}"); def("response", "{}");
      x.getAllResponseHeaders = function () { return "content-type: application/json\r\n"; };
      x.getResponseHeader = function (h) { return /content-type/i.test(h) ? "application/json" : null; };
      setTimeout(function () {
        if (x.onreadystatechange) x.onreadystatechange();
        if (x.onload) x.onload();
        ["readystatechange", "load", "loadend"].forEach(function (t) { try { x.dispatchEvent(new Event(t)); } catch {} });
      }, 0);
    };
  }
  if (w.fetch) {
    var f = w.fetch;
    w.fetch = function (input) {
      var u = typeof input === "string" ? input : input && input.url;
      if (isLocal(sameScheme(u))) return f.call(this, typeof input === "string" ? sameScheme(u) : input, arguments[1]);
      return Promise.resolve(new Response("{}", { status: 200, headers: { "content-type": "application/json" } }));
    };
  }
  if (w.navigator && w.navigator.sendBeacon) w.navigator.sendBeacon = function () { return true; };
  // box styles: the runtime turns the uploads URLs of the box CSS (select arrow…) into s3.lightboxcdn.com ones
  var S3_RX = /(?:https?:)?\/\/s3\.lightboxcdn\.com\//g;
  if (w.Node) {
    ["appendChild", "insertBefore"].forEach(function (m) {
      var orig = w.Node.prototype[m];
      w.Node.prototype[m] = function (child) {
        try {
          if (child && child.nodeName === "STYLE" && S3_RX.test(child.textContent)) {
            child.textContent = child.textContent.replace(S3_RX, "/pepper-demo/apps/digioh-s3/");
          }
          S3_RX.lastIndex = 0;
        } catch { /* not a style */ }
        return orig.apply(this, arguments);
      };
    });
  }
  // remote scripts / pixels (analytics, captcha) are not loaded
  [["HTMLScriptElement", "src"], ["HTMLImageElement", "src"]].forEach(function (p) {
    var proto = w[p[0]] && w[p[0]].prototype;
    var d = proto && Object.getOwnPropertyDescriptor(proto, p[1]);
    if (!d) return;
    Object.defineProperty(proto, p[1], {
      configurable: true,
      get: d.get,
      set: function (v) {
        v = String(v).replace(/^https?:\/\/s3\.lightboxcdn\.com\//, "/pepper-demo/apps/digioh-s3/");
        // this origin with the other scheme (the runtime builds "https://" + host URLs)
        v = String(v).replace(/^https?:\/\/([^/]+)/, function (all, host) {
          return host === L.host ? L.protocol + "//" + host : all;
        });
        if (/^(?:https?:)?\/\//.test(v) && !isLocal(v)) {
          if (p[0] === "HTMLScriptElement") {
            var el = this;
            if (/challenges\.cloudflare\.com\/turnstile\//.test(v)) {
              // Cloudflare Turnstile ("interaction-only": invisible for a normal visitor, its token arrives at
              // once on the live site): a local stand-in that verifies immediately, so the submit step does not
              // wait for the 15 s timeout of checkTurnstileOnSubmit
              w.turnstile = {
                render: function (sel, opts) {
                  setTimeout(function () { if (opts && opts.callback) opts.callback("local-clone"); }, 0);
                  return "local-clone";
                },
                reset: function () {},
                remove: function () {},
                getResponse: function () { return "local-clone"; },
                isExpired: function () { return false; },
              };
              setTimeout(function () { el.dispatchEvent(new Event("load")); }, 0);
            }
          }
          return;
        }
        d.set.call(this, v);
      },
    });
  });
})(window);
var DIGIOH_LOADER = DIGIOH_LOADER || {};
(function (digioh_loader) {
    if (digioh_loader.loaded) { return; }
    digioh_loader.loaded = true;
    digioh_loader.loads = digioh_loader.loads || {};
    function getPromise (doc) {
        let ld = digioh_loader.loads;
        if (ld[doc]) {
            return ld[doc];
        }
        let p = {};
        p.promise = new Promise((res, rej) => {
            p.resolveCallback = res;
            p.rejectCallback = rej;
        });
        ld[doc] = p;
        return p;
    }
    digioh_loader.getPromise = getPromise;
    const srcPath = "/pepper-demo/apps/digioh/w37htfhcq2/vendor/ffc34625-b178-44ee-ac4e-bbe28f8bef39/";

    function createScriptElement(src, id) {
        var e = document.createElement('script');
        e.type = 'text/javascript';
        e.async = true;
        e.fetchPriority = "high";
        e.src = src;
        if (id) { e.id = id; }
        var s = document.getElementsByTagName('script')[0]; s.parentNode.insertBefore(e, s);
    }

    function loadScript(doc, filename, cb) {
        if (!digioh_loader.loads[doc]) {
            getPromise(doc);
            let src = `${srcPath}${filename}?cb=${cb}`;
            createScriptElement(src);
        }
    };

    function sendPV() {
        try {
            window.SENT_LIGHTBOX_PV = true;

            var hn = 'empty';
            if (window && window.location && window.location.hostname) {
                hn = window.location.hostname;
            }

            var i = document.createElement("img");
            i.width = 1;
            i.height = 1;
            // t = ms from navigation start to when this loader executed; lv = which loader variant served.
            // Together these show whether a merchant page-speed app deferred our tag (large t) and which
            // lightbox_speed.js variant the account is publishing. Both are read from the Cloudflare logs.
            var t = (window.performance && typeof performance.now === 'function') ? Math.round(performance.now()) : -1;

            i.src = ('/pepper-demo/apps/digioh/w37htfhcq2/z9g/digibox.gif?c=' + (new Date().getTime()) + '&h=' + encodeURIComponent(hn) + '&e=p&u=44721' + '&t=' + t + '&lv=o');
        }
        catch (e) {
        }
    };

    function jsonp(src, callback) {
        const id = "__dgo" + Math.random().toString(36).replace(/^0\./, "");
        const prefix = src.includes("?") ? "&" : "?";
        src += `${prefix}callback=${id}`;
        window[id] = (data) => {
            document.querySelector(`#${id}`)?.remove();
            delete window[id];
            callback(data);
        };
        createScriptElement(src, id);
    }

    function initApi() {
        let c = localStorage.getItem("dgdr") || sessionStorage.getItem("dgdr");
        if (c) {
            if (c.match(/^{.*"env_ver":\s?"digioh-.*}$/i)) {
                const json = JSON.parse(c);
                if (!json.expires || json.expires > Date.now()) {
                    return;
                }
            }
            else {
                return;
            }
        }
        let p = getPromise("dgdr");
        let hostname = window?.location?.hostname || 'empty';
        let uri = `/pepper-demo/apps/digioh/a4flkt7l2b/z9gd/ffc34625-b178-44ee-ac4e-bbe28f8bef39/${hostname}/jsonp/z?cb=${Date.now()}`;
        if (/^true$/.test("false")) {
            uri += "&skip_geo=true";
        }
        jsonp(uri, p.resolveCallback);
    }

    sendPV();
    initApi();

    const qaMode = (window.sessionStorage.getItem('xdibx_boxqamode') == 1 || window.location.href.indexOf('boxqamode') > 0);
    if (qaMode) {
        loadScript("user", "user_qa.js", "639245325234398768");
    loadScript("custom", "custom_qa.js", "1139C98E4D2E9F296C41E77CA27BAB40");
    loadScript("main", "main_qa.js", "ED0CA4F1AC7D29B597F3CA7BE5B07421");
    }
    else {
        loadScript("user", "user.js", "639245325234398768");
    loadScript("custom", "custom.js", "293FC6A670F5B4F9BCB66620D066F66C");
    loadScript("main", "main.js", "4523933A3E6E179C124E2CD53912A527");
    }

})(DIGIOH_LOADER);