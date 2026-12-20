if (window.Rebuy && window.Rebuy._status === 'initialized') {
    // Already initialized!
} else {
    // Preserve whatever is already on window.Rebuy rather than replacing it. See REB-23412.
    window.Rebuy = window.Rebuy || {};

    const rebuyJs = document.createElement('script');
    rebuyJs.type = 'text/javascript';
    rebuyJs.async = true;
    rebuyJs.src = `https://cdn.rebuyengine.com/onsite/js/rebuy.js?shop=${Shopify.shop}`;

    document.getElementsByTagName('head')[0].appendChild(rebuyJs);
}
