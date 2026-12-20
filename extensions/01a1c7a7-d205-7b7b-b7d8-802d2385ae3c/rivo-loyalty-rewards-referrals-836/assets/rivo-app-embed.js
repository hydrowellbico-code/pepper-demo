(function() {
  //Global app embed for Rivo
  function loadScript(src, defer, done) {
    var js = document.createElement('script');
    js.src = src;
    js.defer = defer;
    js.onload = function(){done();};
    js.onerror = function(){
      done(new Error('Failed to load script ' + src));
    };
    document.head.appendChild(js);
  }

  function browserSupportsAllFeatures() {
    return window.Promise && window.fetch && window.Symbol && window.localStorage;
  }

  if (browserSupportsAllFeatures()) {
    main();
  } else {
    loadScript("https://cdnjs.cloudflare.com/polyfill/v3/polyfill.min.js?features=Promise,fetch,localStorage", true, main);
  }

  function loadAppScripts() {
    loadScript(window.Rivo.global_config.asset_urls.loy.init_js, true, function(){});
  }

  // Preload the chain now so the Alpine bundle that lifts rivo-ax-cloak is already cached when ba_loy_init.js asks for it.
  function preloadAppScripts() {
    var loyAssets = window.Rivo?.global_config?.asset_urls?.loy;
    var loyConfig = window.Rivo?.loy_config;
    if (!loyAssets) return;
    var widgetEnabled = loyConfig?.account_widget_settings?.enabled;
    var sources = [loyAssets.init_js];
    if (widgetEnabled && loyConfig.points_program_enabled && loyAssets.profile_loyalty_js) sources.push(loyAssets.profile_loyalty_js);
    if (widgetEnabled) sources.push(loyAssets.profile_js);
    sources.forEach(function(src) {
      document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'preload', as: 'script', href: src }));
    });
  }

  function main(retries = 0, maxRetries = 30) {
    const skipEdgeMeshCache = window.Rivo?.loy_config?.account_widget_settings?.skip_edgemesh_cache;
    const isEdgeMesh = !skipEdgeMeshCache && (
      window.Rivo?.loy_config?.account_widget_settings?.cache_app_type == "edgemesh" ||
      window.edgemesh ||
      window.EDGEMESH
    );
    const isNostra = window.Rivo?.loy_config?.account_widget_settings?.cache_app_type == "nostra" || window.Nostra;

    if (!window.Rivo && !isEdgeMesh && !isNostra) {
      if (retries < maxRetries) {
        setTimeout(function() {
          main(retries + 1, maxRetries);
        }, 200);
        return;
      } else {
        console.error('Failed to load Rivo config after 6 seconds');
        return;
      }
    }
    
    preloadAppScripts();
    if (isNostra) {
      nostraRivoAppInit();
    } else if (isEdgeMesh) {
      if (window.edgemesh?.lite){
        loadScript(window.Rivo.global_config.asset_urls.global.helper_js, false, function(err) {
          loadAppScripts();
        });
      } else {
        edgemeshRivoAppInit();
      }
    } else {
      loadScript(window.Rivo.global_config.asset_urls.global.helper_js, false, function(err) {
        loadAppScripts();
      });
    }
  }

  function edgemeshRivoAppInit() {
    fetch(`${window.location.origin}/em-cgi/dynamic${window.location.pathname}${window.location.search}`, {
      credentials: "include"
    })
    .then(response => {
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return response.json();
      }
      return null;
    })
    .then(htmlArray => {
      if (!htmlArray) return;
      const rivoAppEmbedChunk = htmlArray.find(chunk => chunk.includes('window.Rivo.common.customer ='));
      if (rivoAppEmbedChunk) {
        const rivoAppEmbedInit = document.querySelector('#rivo-js-customer-init');
        if (rivoAppEmbedInit) {
          const parser = new DOMParser();
          const freshDocument = parser.parseFromString(rivoAppEmbedChunk, 'text/html');
          const freshElement = freshDocument.querySelector('#rivo-js-customer-init');
          const newElement = document.createElement('script');
          Array.from((freshElement || rivoAppEmbedInit).attributes).forEach(attr => {
            newElement.setAttribute(attr.name, attr.value);
          });
          newElement.innerHTML = freshElement ? freshElement.innerHTML : rivoAppEmbedChunk;
          rivoAppEmbedInit.replaceWith(newElement);
        }
        const rivoProfileMainChunk = htmlArray.find(chunk => chunk.includes('<div id="rivo-profile-main"></div>'));
        if (rivoProfileMainChunk) {
          const rivoProfileMain = document.querySelector('#rivo-profile-main');
          if (rivoProfileMain) {
            rivoProfileMain.innerHTML = rivoProfileMainChunk;
          }
        }
      }
      loadScript(window.Rivo.global_config.asset_urls.global.helper_js, false, function(err) {
        loadAppScripts();
      });
    })
    .catch(err => {
      console.log("EdgeMesh check failed:", err);
      loadAppScripts();
    });
  }

  function nostraRivoAppInit() {
    const skipCacheURL = new URL(window.location.href);
    skipCacheURL.searchParams.set('skipCache', 'true');
    
    fetch(skipCacheURL.toString())
      .then(response => response.text())
      .then(htmlText => {
        const parser = new DOMParser();
        const freshDocument = parser.parseFromString(htmlText, 'text/html');
        const currentElement = document.querySelector('#rivo-js-customer-init');
        const freshElement = freshDocument.querySelector('#rivo-js-customer-init');
        if (currentElement && freshElement) {
          const newElement = document.createElement(freshElement.tagName);
          Array.from(freshElement.attributes).forEach(attr => {
              newElement.setAttribute(attr.name, attr.value);
          });
          newElement.innerHTML = freshElement.innerHTML;
          currentElement.replaceWith(newElement);
        }
        
        loadScript(window.Rivo.global_config.asset_urls.global.helper_js, false, function(err) {
          loadAppScripts();
        });
      })
      .catch(err => {
        console.log("Nostra check failed:", err);
        loadAppScripts();
      });
  }

})();
