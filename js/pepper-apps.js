/*
 * Local runtime of the third-party app widgets of wearpepper.com (PRODUCT + CART area of the clone).
 * The apps' own runtimes are removed; their widgets are rebuilt here from the captured live DOM, with the apps' own
 * stylesheets, and the data each app loads (captured live, served locally):
 *   - Judge.me: preview badges (stars on cards / product page) + the product review widget (Vue "revamp" markup,
 *     data from /pepper-demo/api/apps/judgeme/<product id>?page=N), pagination, media lightbox;
 *   - Rebuy: widgets 284944 "Goes Great With", 305870 "More to Love", 32619 (PDP), 280842 cart drawer
 *     (/pepper-demo/api/apps/rebuy/<widget>?shopify_product_ids=…), flickity-like carousel, add to cart through /pepper-demo/cart/add.js;
 *     `window.Rebuy.reinit()` like the app (cart.js / global.js call it);
 *   - Rivo: favourite heart buttons;
 *   - Redo: the "Checkout+" package protection toggle of the cart drawer;
 *   - Klaviyo back-in-stock form: answered locally (no network).
 * Markup assets copied verbatim from the captures: public/js/pepper-apps-assets.js.
 */
(() => {
  if (window.__pepperApps) return;
  window.__pepperApps = true;
  const A = window.__pepperAppAssets || { jdgm: {}, rebuy: {}, rivo: {}, redo: {} };
  const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  // ---------- Klaviyo (back-in-stock waitlist): local answer, no network ----------
  const nativeFetch = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const url = typeof input === "string" ? input : input && input.url;
    if (url && /^https:\/\/a\.klaviyo\.com\/client\//.test(url)) {
      return Promise.resolve(new Response(null, { status: 202, statusText: "Accepted" }));
    }
    return nativeFetch(input, init);
  };

  // ---------- Judge.me preview badges ----------
  function setupBadges(root = document) {
    root.querySelectorAll(".jdgm-widget.jdgm-preview-badge:not(.jdgm--done-setup)").forEach((w) => {
      const badge = w.querySelector(".jdgm-prev-badge");
      const onPdp = !!w.closest("product-info, .product__info-wrapper, .mobile-top-wrapper") && !w.closest("product-card, .card-wrapper");
      w.classList.add("jdgm--done-setup");
      if (onPdp) w.classList.add("jdgm-preview-badge--with-link");
      w.setAttribute("data-widget-name", "preview_badge");
      if (!badge) return;
      const stars = badge.querySelector(".jdgm-prev-badge__stars");
      if (stars && !onPdp) {
        stars.removeAttribute("tabindex");
        stars.setAttribute("role", "img");
      }
      if (stars && onPdp) {
        stars.setAttribute("aria-label", "See all reviews");
        stars.addEventListener("click", () => document.getElementById("judgeme_product_reviews")?.scrollIntoView({ behavior: "smooth" }));
      }
      const text = badge.querySelector(".jdgm-prev-badge__text");
      if (text) text.textContent = text.textContent.trim();
    });
  }

  // ---------- Judge.me review widget ----------
  const STAR_FULL = "";
  const STAR_EMPTY = "";
  const STAR_HALF = "";
  const starSpans = (score, size) =>
    [0, 1, 2, 3, 4]
      .map((i) => {
        const v = score - i;
        const glyph = v >= 0.75 ? STAR_FULL : v >= 0.25 ? STAR_HALF : STAR_EMPTY;
        return `<span data-v-071eabb5="" class="jm-star-rating__font-icon" style="font-size: ${size}; line-height: 1; position: relative; color: var(--jm-review-widget-star-and-histogram-color);">${glyph}</span>`;
      })
      .join("");
  const starRating = (score, size, label, extraV) =>
    `<div data-v-071eabb5="" data-v-${extraV}="" class="jm-star-rating" role="img" aria-label="${label}" style="--v2c8a9f7e: var(--jm-review-widget-star-and-histogram-color);"><div data-v-04f37a24="" data-v-071eabb5="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-100); --cluster-wrap: wrap;"><div data-v-071eabb5="" style="display: contents;">${starSpans(score, size)}</div></div></div>`;

  const WIDGET_STYLE =
    "--jm-review-widget-star-and-histogram-color: #231F20; --jm-review-widget-button-color: #231F20; --jm-review-widget-button-text-color: #FFFFFF; --jm-review-widget-text-color: #000000; --jm-review-widget-lighter-text-color: #7B7B7B; --jm-widget-primary-color: #BFCAE5; --jm-widget-border-radius: var(--jm-corner-soft); --jm-widget-border-radius-simplified: var(--jm-corner-extra-round); --jm-review-widget-bar-chart-height: 2px; --jm-review-widget-form-border-radius: var(--jm-corner-square); --jm-review-widget-form-background-color: #fff; --jm-review-widget-form-button-color: #BFCAE5; --jm-review-widget-form-button-text-color: #fff; --jm-review-widget-form-field-background-color: #fafafa; --jm-review-widget-form-modal-overlay-color: #000000; --jm-review-widget-form-text-color: #333333; --v52156a25: var(--jm-space-300);";
  const ITEM_STYLE =
    "--jm-box-padding: var(--jm-space-0); --jm-box-border-width: 0; --jm-review-widget-star-and-histogram-color: #231F20; --jm-review-widget-button-color: #BFCAE5; --jm-review-widget-text-color: #000000; --jm-review-widget-lighter-text-color: #7B7B7B; --jm-widget-primary-color: #BFCAE5; --jm-widget-border-radius: var(--jm-corner-soft); --jm-widget-border-radius-simplified: var(--jm-corner-extra-round);";
  const TXT = (size, weight, extra = "") => `style="--text-size: var(--jm-${size}-size); --text-weight: var(--jm-${size}-weight-${weight});${extra}"`;
  const LIGHT = " color: var(--jm-review-widget-lighter-text-color);";
  const ANSWER = " color: var(--jm-answer-value-color);";

  const scaleWidth = (value) => {
    const m = String(value).match(/^(\d+)\/(\d+)$/);
    return m ? Math.round((Number(m[1]) / Number(m[2])) * 100) : 0;
  };
  const scaleAnswer = (title, value, lower, top, extraV = "") =>
    `<div data-v-417c96d2="" data-v-d5f7f6ce=""${extraV} class="jm-stack jm-stack--space-200 jm-custom-answer-list__item" data-collapsible-item="" style="--v52156a25: var(--jm-space-200);"><div data-v-04f37a24="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: flex-start; --cluster-space: var(--jm-space-100); --cluster-wrap: wrap;"><p data-v-6d928e9f="" class="jm-text" ${TXT("body-sm", "default")}>${esc(title)}</p><p data-v-6d928e9f="" class="jm-text" ${TXT("body-sm", "default", ANSWER)}>${esc(value)}</p></div><div data-v-857aa554="" class="jm-progress-bar" style="--jm-progress-fill: var(--jm-review-widget-star-and-histogram-color); --jm-progress-track: color-mix(in srgb, var(--jm-review-widget-star-and-histogram-color) 10%, transparent);"><div data-v-857aa554="" class="jm-progress-bar__fill" style="width: ${scaleWidth(value)}%;"></div></div><div data-v-04f37a24="" class="jm-cluster" style="--cluster-justify: space-between; --cluster-align: flex-start; --cluster-space: var(--jm-space-100); --cluster-wrap: wrap;"><p data-v-6d928e9f="" class="jm-text" ${TXT("body-xs", "default", ANSWER)}>${esc(lower)}</p><p data-v-6d928e9f="" class="jm-text" ${TXT("body-xs", "default", ANSWER)}>${esc(top)}</p></div></div>`;

  /** Header custom answers (averages of the scale questions). */
  const headerAnswers = (cfs) =>
    cfs.length
      ? `<div data-v-417c96d2="" data-v-d5f7f6ce="" data-v-6e61ccc0="" class="jm-stack jm-stack--space-600 jm-custom-answer-list jm-custom-answer-list--collapsible" style="--v52156a25: var(--jm-space-600); --v0056a3e2: 250px;"><div data-v-417c96d2="" data-v-d5f7f6ce="" class="jm-stack jm-stack--space-400 jm-custom-answer-list__content" style="--v52156a25: var(--jm-space-400);"><div data-v-04f37a24="" data-v-d5f7f6ce="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: flex-start; --cluster-space: var(--jm-space-600); --cluster-wrap: wrap;">${cfs
          .map((cf) => scaleAnswer(cf.title, cf.value, cf.lower_value, cf.top_value))
          .join("")}</div></div><!----></div>`
      : "<!---->";

  /** Answers of one review: scale questions (progress bars) + single answers. */
  function reviewAnswers(cf) {
    if (!cf || !cf.length) return "<!---->";
    const scales = cf.filter((a) => a.question_type === "scale");
    const singles = cf.filter((a) => a.question_type !== "scale");
    const scaleHtml = scales.length
      ? `<div data-v-04f37a24="" data-v-d5f7f6ce="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: flex-start; --cluster-space: var(--jm-space-600); --cluster-wrap: wrap;">${scales
          .map((a) => scaleAnswer(a.question_title, a.value, a.lower_value, a.top_value))
          .join("")}</div>`
      : "<!---->";
    const singleHtml = singles.length
      ? `<div data-v-417c96d2="" data-v-d5f7f6ce="" class="jm-stack jm-stack--space-400" style="--v52156a25: var(--jm-space-400);">${singles
          .map(
            (a) =>
              `<div data-v-04f37a24="" data-v-d5f7f6ce="" class="jm-cluster jm-multi-choice-answer" style="--cluster-justify: flex-start; --cluster-align: flex-start; --cluster-space: var(--jm-space-100); --cluster-wrap: wrap;"><p data-v-6d928e9f="" class="jm-text" ${TXT("body-sm", "default", ANSWER)}>${esc(a.question_title)}</p><p data-v-6d928e9f="" class="jm-text" ${TXT("body-sm", "default")}><span class="jm-answer-item">${esc(a.value)}</span></p></div>`,
          )
          .join("")}</div>`
      : "<!---->";
    return `<div data-v-417c96d2="" data-v-d5f7f6ce="" data-v-47c26855="" class="jm-stack jm-stack--space-600 jm-custom-answer-list" style="--v52156a25: var(--jm-space-600); --v0056a3e2: 250px;"><div data-v-417c96d2="" data-v-d5f7f6ce="" class="jm-stack jm-stack--space-400 jm-custom-answer-list__content" style="--v52156a25: var(--jm-space-400);">${scaleHtml}${singleHtml}</div></div>`;
  }

  const pad = (n) => String(n).padStart(2, "0");
  const shortDate = (iso) => {
    const d = new Date(iso);
    return Number.isNaN(d.getTime()) ? "" : `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${pad(d.getFullYear() % 100)}`;
  };

  function reviewPictures(review) {
    if (!review.pictures.length) return "<!---->";
    return `<div data-v-04f37a24="" data-v-bb8b69f2="" data-v-47c26855="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: flex-start; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;">${review.pictures
      .map(
        (pic, i) =>
          `<div data-v-267c46da="" data-v-bb8b69f2="" class="jm-box jm-box--inherit-color" style="--jm-box-padding: var(--jm-space-0); --jm-box-border-width: 0;"><div data-v-c570f31f="" data-v-bb8b69f2="" class="jm-frame jm-media-thumbnail-list__thumbnail jm-media-thumbnail-list__thumbnail--default" role="button" aria-label="View review image" tabindex="0" style="aspect-ratio: 1 / 1;" data-lightbox-review="${esc(review.uuid)}" data-lightbox-index="${i}"><img data-v-bb8b69f2="" src="${esc(pic.thumb)}" srcset="${esc(pic.thumb)} 1x, ${esc(pic.src)} 2x" alt="Review Image" loading="lazy"><!----><!----></div></div>`,
      )
      .join("")}</div>`;
  }

  function productCard(review, currentHandle) {
    const handle = (review.productUrl || "").split("/").pop();
    if (!review.productTitle || !handle || handle === currentHandle) return "<!---->";
    const t = esc(review.productTitle);
    const img = review.productImage
      ? `<img data-v-106bee0b="" src="${esc(review.productImage)}" srcset="${esc(review.productImage)} 1x, ${esc(review.productImage)} 2x, ${esc(review.productImage)} 3x" alt="${t}" loading="lazy" decoding="async" fetchpriority="low">`
      : "";
    return `<div data-v-267c46da="" data-v-106bee0b="" data-v-47c26855="" class="jm-box jm-box--inherit-color jm-product-variant-card" style="--jm-box-padding: var(--jm-space-400); --jm-box-border-width: 0;"><div data-v-04f37a24="" data-v-106bee0b="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-400); --cluster-wrap: wrap;"><div data-v-c570f31f="" data-v-106bee0b="" class="jm-frame jm-product-variant-card__thumbnail" role="button" tabindex="0" aria-label="View ${t} product page" data-href="${esc(review.productUrl)}">${img}</div><div data-v-417c96d2="" data-v-106bee0b="" class="jm-stack jm-stack--space-0 jm-product-variant-card__content" style="--v52156a25: var(--jm-space-0);"><p data-v-6d928e9f="" data-v-106bee0b="" class="jm-text" ${TXT("body-sm", "default", LIGHT)}>Review for</p><p data-v-6d928e9f="" data-v-106bee0b="" class="jm-text jm-product-variant-card__product-link" role="button" tabindex="0" aria-label="View ${t} product page" style="--text-size: var(--jm-body-sm-size); --text-weight: var(--jm-body-sm-weight-default);" data-href="${esc(review.productUrl)}">${t}</p><!----></div></div></div>`;
  }

  function shopReply(review) {
    if (!review.reply) return "<!---->";
    return `<div data-v-417c96d2="" data-v-47c26855="" class="jm-stack jm-stack--space-200 jm-shop-reply" style="--v52156a25: var(--jm-space-200);"><p data-v-6d928e9f="" class="jm-text jm-shop-reply__name" ${TXT("body-sm", "bold")}>${esc(review.replyName || "Pepper")} replied:</p><div data-v-6d928e9f="" class="jm-text jm-shop-reply__content" ${TXT("body-sm", "default")}>${review.reply}</div></div>`;
  }

  function reviewItem(review, currentHandle) {
    const name = esc(review.name);
    const flag = review.flag
      ? `<img data-v-cf3329bb="" src="${esc(review.flag)}" alt="${esc(review.country)} flag" class="jm-reviewer-info__flag" loading="lazy">`
      : "<!---->";
    const verified = review.verified
      ? `<div data-v-2cfdbb03="" data-v-cf3329bb="" class="jm-verified-buyer-badge"><p data-v-6d928e9f="" data-v-2cfdbb03="" class="jm-text jm-verified-buyer-badge__text" ${TXT("body-xs", "medium")}>Verified</p></div>`
      : "<!---->";
    return `<div data-v-267c46da="" data-v-47c26855="" data-v-7af49453="" class="jm-box jm-box--inherit-color jm-review-item" review-uuid="${esc(review.uuid)}" style="${ITEM_STYLE}"><div data-v-417c96d2="" data-v-47c26855="" class="jm-stack jm-stack--space-400" style="--v52156a25: var(--jm-space-400);"><div data-v-04f37a24="" data-v-47c26855="" class="jm-cluster jm-review-item__body" style="--cluster-justify: space-between; --cluster-align: flex-start; --cluster-space: var(--jm-space-1000); --cluster-wrap: wrap;"><div data-v-417c96d2="" data-v-47c26855="" class="jm-stack jm-stack--space-400 jm-review-item__content" style="--v52156a25: var(--jm-space-400);"><div data-v-04f37a24="" data-v-47c26855="" class="jm-cluster" style="--cluster-justify: space-between; --cluster-align: flex-start; --cluster-space: var(--jm-space-400); --cluster-wrap: wrap;">${starRating(
      review.rating,
      "1em",
      `${review.rating} out of 5 stars`,
      "47c26855",
    )}<!----></div><div data-v-04f37a24="" data-v-cf3329bb="" data-v-47c26855="" class="jm-cluster jm-reviewer-info" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;"><!----><div data-v-417c96d2="" data-v-cf3329bb="" class="jm-stack jm-stack--space-100 jm-reviewer-info__details" style="--v52156a25: var(--jm-space-100);"><div data-v-04f37a24="" data-v-cf3329bb="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-150); --cluster-wrap: wrap;"><span data-v-6d928e9f="" data-v-cf3329bb="" class="jm-text jm-reviewer-info__name" title="${name}" ${TXT("body-md", "bold")}>${name}</span>${verified}</div><div data-v-04f37a24="" data-v-cf3329bb="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-100); --cluster-wrap: wrap;">${review.location ? `<span data-v-6d928e9f="" data-v-cf3329bb="" class="jm-text jm-location" ${TXT("body-sm", "default", LIGHT)}>${esc(review.location)}</span>${flag}<span data-v-6d928e9f="" data-v-cf3329bb="" class="jm-text" ${TXT("body-sm", "default", LIGHT)}> • </span>` : "<!----><!----><!---->"}<span data-v-6d928e9f="" data-v-cf3329bb="" class="jm-text" ${TXT("body-sm", "default", LIGHT)}>${shortDate(review.created)}</span></div><!----></div></div><div data-v-417c96d2="" data-v-fd665d7b="" data-v-47c26855="" class="jm-stack jm-stack--space-200 jm-review-content" style="--v52156a25: var(--jm-space-200);"><div data-v-fd665d7b="" class="jm-review-content__title-wrapper"><p data-v-6d928e9f="" data-v-fd665d7b="" class="jm-text jm-review-content__title" style="--text-size: var(--jm-heading-sm-size); --text-weight: var(--jm-heading-sm-weight-bold); max-height: none; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2;">${review.title}</p><!----></div><div data-v-fd665d7b="" class="jm-review-body-wrapper" data-jdgm-truncated="false"><div data-v-6d928e9f="" data-v-fd665d7b="" class="jm-text jm-review-content__body" style="--text-size: var(--jm-body-md-size); --text-weight: var(--jm-body-md-weight-default); max-height: none; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 5;"><div data-v-fd665d7b="" class="jdgm-review-content__body-content">${review.body}</div></div></div><!----></div><!----><!----></div><!----></div>${reviewAnswers(
      review.cf,
    )}${shopReply(review)}${reviewPictures(review)}<div data-v-04f37a24="" data-v-47c26855="" class="jm-cluster" style="--cluster-justify: space-between; --cluster-align: flex-start; --cluster-space: var(--jm-space-400); --cluster-wrap: wrap;"><!----><!----></div>${productCard(
      review,
      currentHandle,
    )}<!----></div></div>`;
  }

  /** Page numbers the widget shows: 1 2 3 4 … last (window of 4 around the current page). */
  function pageList(current, total) {
    if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
    if (current <= 3) return [1, 2, 3, 4, "…", total];
    if (current >= total - 2) return [1, "…", total - 3, total - 2, total - 1, total];
    return [1, "…", current - 1, current, current + 1, "…", total];
  }

  function pagination(current, total) {
    if (total <= 1) return "<!---->";
    const nav = (dir) =>
      `<button data-v-9640c170="" data-v-0583968b="" type="button" class="jm-button jm-button--secondary${(dir === "prev" && current === 1) || (dir === "next" && current === total) ? " jm-button--disabled" : ""} jm-pagination-controls__button jm-pagination-controls__button--nav"${(dir === "prev" && current === 1) || (dir === "next" && current === total) ? ' disabled=""' : ""} aria-label="Go to ${dir === "prev" ? "previous" : "next"} page" style="--jm-btn-border-radius: var(--jm-widget-border-radius-simplified);" data-page="${dir === "prev" ? current - 1 : current + 1}"><span data-v-fb25c6cd="" data-v-0583968b="" class="jm-with-icon" style="--jm-icon-space: var(--jm-space-100); --jm-icon-justify: center; --jm-icon-align: center; --jm-icon-size: 1em;">${dir === "prev" ? A.jdgm.prev : A.jdgm.next}</span></button>`;
    const pages = pageList(current, total)
      .map((p) =>
        p === "…"
          ? `<span data-v-6d928e9f="" data-v-0583968b="" class="jm-text jm-pagination-controls__ellipsis" style="--text-size: var(--jm-body-sm-size); --text-weight: var(--jm-body-sm-weight-default); color: var(--jm-review-widget-text-color);">...</span>`
          : p === current
            ? `<button data-v-9640c170="" data-v-0583968b="" type="button" class="jm-button jm-button--primary jm-pagination-controls__button jm-pagination-controls__button--page jm-pagination-controls__button--active" aria-label="Go to page ${p}" aria-current="page" style="--jm-btn-bg: var(--jm-review-widget-button-color); --jm-btn-border: var(--jm-review-widget-button-color); --jm-btn-color: var(--jm-review-widget-button-text-color); --jm-btn-border-radius: var(--jm-widget-border-radius-simplified);" data-page="${p}"><span data-v-6d928e9f="" data-v-0583968b="" class="jm-text" style="--text-size: var(--jm-body-sm-size); --text-weight: var(--jm-body-sm-weight-default);">${p}</span></button>`
            : `<button data-v-9640c170="" data-v-0583968b="" type="button" class="jm-button jm-button--primary jm-pagination-controls__button jm-pagination-controls__button--page" aria-label="Go to page ${p}" style="--jm-btn-bg: transparent; --jm-btn-border: transparent; --jm-btn-color: var(--jm-review-widget-text-color); --jm-btn-border-radius: var(--jm-widget-border-radius-simplified);" data-page="${p}"><span data-v-6d928e9f="" data-v-0583968b="" class="jm-text" style="--text-size: var(--jm-body-sm-size); --text-weight: var(--jm-body-sm-weight-default);">${p}</span></button>`,
      )
      .join("");
    return `<nav data-v-0583968b="" data-v-755794ab="" aria-label="Pagination Navigation" class="jm-pagination-controls"><div data-v-04f37a24="" data-v-0583968b="" class="jm-cluster" style="--cluster-justify: center; --cluster-align: center; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;">${nav("prev")}${pages}${nav("next")}</div></nav>`;
  }

  function mediaGrid(gallery) {
    if (!gallery.length) return "<!---->";
    const arrows = gallery.length > 5;
    const items = gallery
      .map(
        (g, i) =>
          `<button data-v-23de70c2="" class="jm-media-grid__item" aria-label="Go to item ${i + 1}" aria-pressed="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-lightbox-gallery="${i}"><span data-v-23de70c2="" class="jm-media-grid__image-container"><!----><img data-v-23de70c2="" src="${esc(g.thumb)}" srcset="${esc(g.thumb)} 100w, ${esc(g.src)} 200w" sizes="100px" alt="${esc(g.alt)}" class="jm-media-grid__image jm-media-grid__image--loaded" loading="lazy"></span><!----><!----></button>`,
      )
      .join("");
    return `<div data-v-a422f4eb="" data-v-6e61ccc0="" class="jm-media-preview"><div data-v-23de70c2="" data-v-a422f4eb="" class="jm-media-grid jm-media-grid jm-media-grid--has-arrows" style="--thumbnail-size: 100px; --thumbnail-spacing: 8px; --max-visible: 5; --thumbnail-border-radius: var(--jm-widget-border-radius); --thumbnail-active-border-color: #fff; --grid-navigation-arrow: flex; --grid-max-width: none;"><div data-v-23de70c2="" class="sr-only">Thumbnail Navigation</div><div data-v-23de70c2="" class="jm-media-grid__container" role="group" aria-label="Thumbnails for ${gallery.length} items" style="--grid-flex-wrap: nowrap; --grid-overflow-x: auto; --grid-gap: 8px; --grid-size: 100px; --grid-maximum-items: 8; --grid-justify-content: flex-start;">${items}</div><!---->${
      arrows ? `<button data-v-23de70c2="" class="jm-media-grid__arrow jm-media-grid__arrow--next" aria-label="Scroll thumbnails right">${A.jdgm.gridNext}</button>` : "<!---->"
    }</div></div>`;
  }

  const countText = (n) => Number(n).toLocaleString();
  const sortId = "jdgm-sort-" + Math.random().toString(36).slice(2, 8);

  const SORTS = {
    most_relevant: "Most Relevant",
    created_at: "Most Recent",
    highest_rating: "Highest Rating",
    lowest_rating: "Lowest Rating",
    with_pictures: "Only Pictures",
    pictures_first: "Pictures First",
    videos_first: "Videos First",
    most_helpful: "Most Helpful",
  };

  /** Search bar the search toggle opens (live markup). */
  const searchBar = (value) =>
    `<div data-v-6fc78feb="" data-v-6e61ccc0="" class="jm-search-bar jm-review-widget-minimal-header__search-bar-tabs"><span data-v-fb25c6cd="" data-v-6fc78feb="" class="jm-with-icon jm-search-bar__icon" style="--jm-icon-space: var(--jm-space-200); --jm-icon-justify: center; --jm-icon-align: center; --jm-icon-size: 1em;">${A.jdgm.searchBar || ""}</span><input data-v-6fc78feb="" type="search" class="jm-search-bar__input" placeholder="Search" aria-label="Search" name="search" value="${esc(value)}"></div>`;

  /** Filter panel the "Filters" button opens: rating tags (live markup). */
  function filterPanel(rating) {
    const tags = [1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<label data-v-08f5365a="" class="jm-rating-filter__tag${rating === n ? " jm-rating-filter__tag--selected" : ""}">${n} <span data-v-08f5365a="" class="jm-rating-filter__star">★</span><input data-v-08f5365a="" type="radio" name="rating-filter" class="jdgm-visually-hidden" value="${n}"${rating === n ? ' checked=""' : ""}></label>`,
      )
      .join("");
    return `<div data-v-6e61ccc0=""><div data-v-417c96d2="" data-v-ae01a3a1="" data-v-6e61ccc0="" class="jm-stack jm-stack--space-400 jm-filter-panel" style="--v52156a25: var(--jm-space-400);"><div data-v-04f37a24="" data-v-ae01a3a1="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-400); --cluster-wrap: wrap;"><p data-v-6d928e9f="" data-v-ae01a3a1="" class="jm-text" style="--text-size: var(--jm-body-sm-size); --text-weight: var(--jm-body-sm-weight-medium); color: var(--jm-review-widget-text-color);">Filters</p><button data-v-ae01a3a1="" class="jm-filter-panel__clear-btn${rating ? "" : " jm-filter-panel__clear-btn--hidden"}" tabindex="${rating ? 0 : -1}" aria-hidden="${!rating}">Clear filters</button></div><div data-v-417c96d2="" data-v-ae01a3a1="" class="jm-stack jm-stack--space-200" style="--v52156a25: var(--jm-space-200);"><p data-v-6d928e9f="" data-v-ae01a3a1="" class="jm-text" style="--text-size: var(--jm-body-sm-size); --text-weight: var(--jm-body-sm-weight-medium); color: var(--jm-review-widget-lighter-text-color);">Rating</p><div data-v-04f37a24="" data-v-08f5365a="" data-v-ae01a3a1="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: flex-start; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;">${tags}</div></div><!----><!----></div></div>`;
  }

  const EMPTY_STATE =
    '<div data-v-c913ae1b="" data-v-cd5d817d="" class="jm-center jm-center--center-text jm-center--intrinsic jdgm-empty-state" style="--jm-center-max: var(--jm-measure);"><p data-v-6d928e9f="" data-v-cd5d817d="" class="jm-text" style="--text-size: var(--jm-body-md-size); --text-weight: var(--jm-body-md-weight-default);">No items found</p></div><!----><!----><!---->';
  const QUESTIONS_STATE =
    '<div data-v-c913ae1b="" data-v-6e61ccc0="" class="jm-center jm-center--center-text jm-center--intrinsic jm-no-reviews-state" style="--jm-center-max: var(--jm-measure);"><div data-v-417c96d2="" class="jm-stack jm-stack--space-400" style="--v52156a25: var(--jm-space-400);"><p data-v-6d928e9f="" class="jm-text jm-no-reviews-state__text" style="--text-size: var(--jm-body-md-size); --text-weight: var(--jm-body-md-weight-default);">Ask a question about this product</p><div data-v-04f37a24="" data-v-1f1d8788="" class="jm-cluster jm-action-buttons jm-no-reviews-state__action-buttons" style="--cluster-justify: flex-end; --cluster-align: flex-start; --cluster-space: var(--jm-space-400); --cluster-wrap: wrap;"><div data-v-417c96d2="" data-v-1f1d8788="" class="jm-stack jm-stack--space-200" style="--v52156a25: var(--jm-space-200);"><!----><button data-v-9640c170="" data-v-1f1d8788="" type="button" class="jm-button jm-button--secondary jm-action-buttons__button" data-testid="ask-question-button" style="--jm-btn-padding-inline: var(--action-button-padding-inline); --jm-btn-padding-block: var(--action-button-padding-block);">Ask a question</button></div></div></div></div>';

  function reviewWidget(data, handle, imageUrl, ui = {}) {
    const s = data.summary;
    const sort = ui.sort || "highest_rating";
    const avg = Number(s.average) || 0;
    const count = countText(s.count);
    const reviews = (data.reviews || []).map((r) => reviewItem(r, handle)).join("");
    const html = `<div data-v-417c96d2="" data-v-755794ab="" class="jm-stack jm-stack--space-300 jm-review-widget jm-review-widget--minimal-header" data-image-url="${esc(imageUrl || "")}" data-widget-container="review-widget" style="${WIDGET_STYLE}"><div data-v-755794ab="" class="jm-review-widget__header-and-body"><div data-v-417c96d2="" data-v-6e61ccc0="" class="jm-stack jm-stack--space-600 jm-review-widget__header jm-review-widget-minimal-header" style="--v52156a25: var(--jm-space-600);"><div data-v-04f37a24="" data-v-6e61ccc0="" class="jm-cluster" style="--cluster-justify: space-between; --cluster-align: flex-end; --cluster-space: var(--jm-space-1000); --cluster-wrap: wrap;"><div data-v-417c96d2="" data-v-6e61ccc0="" class="jm-stack jm-stack--space-200" style="--v52156a25: var(--jm-space-200);"><!----><div data-v-04f37a24="" data-v-6e61ccc0="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-600); --cluster-wrap: wrap;"><div data-v-f9a52b52="" data-v-6e61ccc0="" class="jm-average-rating-display jm-average-rating-display--minimal-header"><div data-v-04f37a24="" data-v-f9a52b52="" class="jm-cluster" style="--cluster-justify: flex-start; --cluster-align: center; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;">${starRating(
      avg,
      "0.8em",
      `${avg.toFixed(2).replace(/0$/, "")} out of 5 stars`,
      "f9a52b52",
    )}<p data-v-6d928e9f="" data-v-f9a52b52="" class="jm-text" ${TXT("body-xs", "default")}>${avg.toFixed(1)}</p><p data-v-6d928e9f="" data-v-f9a52b52="" class="jm-text jm-average-rating-display__review-count" ${TXT(
      "body-xs",
      "default",
    )}>(${count} reviews)</p><!----></div></div><!----></div></div><div data-v-417c96d2="" data-v-6e61ccc0="" class="jm-stack jm-stack--space-400 jm-review-widget-minimal-header__filter-container" style="--v52156a25: var(--jm-space-400);"><div data-v-04f37a24="" data-v-6e61ccc0="" class="jm-cluster jm-review-widget-minimal-header__button-and-filters" style="--cluster-justify: flex-end; --cluster-align: center; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;"><div data-v-04f37a24="" data-v-1f1d8788="" data-v-6e61ccc0="" class="jm-cluster jm-action-buttons jm-review-widget-minimal-header__action-buttons" style="--cluster-justify: flex-end; --cluster-align: flex-start; --cluster-space: var(--jm-space-400); --cluster-wrap: wrap;"><div data-v-417c96d2="" data-v-1f1d8788="" class="jm-stack jm-stack--space-200" style="--v52156a25: var(--jm-space-200);"><button data-v-9640c170="" data-v-1f1d8788="" type="button" class="jm-button jm-button--primary jm-action-buttons__button" data-testid="write-review-button" style="--jm-btn-padding-inline: var(--action-button-padding-inline); --jm-btn-padding-block: var(--action-button-padding-block);">Write a review</button><button data-v-9640c170="" data-v-1f1d8788="" type="button" class="jm-button jm-button--secondary jm-action-buttons__button" data-testid="ask-question-button" style="--jm-btn-padding-inline: var(--action-button-padding-inline); --jm-btn-padding-block: var(--action-button-padding-block);">Ask a question</button></div></div><!----></div></div></div>${headerAnswers(
      s.graphicCfs || [],
    )}${mediaGrid(s.gallery || [])}<!----><div data-v-04f37a24="" data-v-52b793bc="" data-v-6e61ccc0="" class="jm-cluster jm-keyword-list" style="--cluster-justify: flex-start; --cluster-align: flex-start; --cluster-space: var(--jm-space-100); --cluster-wrap: wrap;"></div><div data-v-4f6fb16e="" data-v-6e61ccc0="" class="jdgm-tabs jm-review-widget-minimal-header__tabs" style="--jm-tabs-active-border-color: var(--jm-review-widget-text-color); --jm-tabs-item-text-color: var(--jm-review-widget-lighter-text-color); --jm-tabs-item-font-size: 14px; --jm-tabs-item-line-height: normal; --jm-tabs-text-active-color: var(--jm-review-widget-text-color); --jm-tabs-border-radius: var(--jm-widget-border-radius); --jm-tabs-dropdown-border-color: #000000;"><div data-v-4195cc0b="" data-v-6e61ccc0="" class="jdgm-tablist jdgm-tablist--medium" style="--v1ad9a858: space-between; --v465cc3df: auto;"><div data-v-4195cc0b="" class="jdgm-tablist__viewport"><div data-v-4f68ad3c="" data-v-4195cc0b="" class="jdgm-tab-dropdown jdgm-tab-dropdown--medium"><label data-v-4f68ad3c="" class="jdgm-tab-dropdown__label" data-testid="dropdown-label" for="tabs">Reviews (${count}) ${A.jdgm.tabChevron}</label><select data-v-4f68ad3c="" id="tabs" class="jdgm-tab-dropdown__select" aria-label="Tabs" name="tabs" value="product_reviews"><option data-v-4f68ad3c="" id="jdgm-tab_dropdown_product_reviews" value="product_reviews"><span data-v-867364af="" data-v-6e61ccc0="" aria-hidden="true">Reviews (${count})</span></option><option data-v-4f68ad3c="" id="jdgm-tab_dropdown_questions_answers" value="questions_answers"><span data-v-867364af="" data-v-6e61ccc0="" aria-hidden="true">Questions (0)</span></option></select></div><div data-v-4195cc0b="" class="jdgm-tablist__list" role="tablist" aria-orientation="horizontal"><button data-v-867364af="" data-v-6e61ccc0="" class="jdgm-tab jdgm-tab--active" type="button" id="jdgm-tab_product_reviews" tabindex="0" role="tab" aria-selected="true" aria-controls="jdgm-tabpanel_product_reviews">Reviews (${count})</button><button data-v-867364af="" data-v-6e61ccc0="" class="jdgm-tab" type="button" id="jdgm-tab_questions_answers" tabindex="-1" role="tab" aria-selected="false">Questions (0)</button><span data-v-4195cc0b="" class="jdgm-tablist__activeBar" role="presentation" aria-hidden="true" style="left: auto; width: auto;"></span></div></div><div data-v-4195cc0b="" class="jdgm-tablist__content"><div data-v-c913ae1b="" data-v-6e61ccc0="" class="jm-center jm-review-widget-minimal-header__filters" style="--jm-center-max: var(--jm-measure-large);"><div data-v-417c96d2="" data-v-93e975d4="" data-v-6e61ccc0="" class="jm-stack jm-stack--space-400" style="--v52156a25: var(--jm-space-400);"><div data-v-04f37a24="" data-v-93e975d4="" class="jm-cluster jm-filters" style="--cluster-justify: flex-end; --cluster-align: stretch; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;"><!----><div data-v-04f37a24="" data-v-93e975d4="" class="jm-cluster jm-filters__buttons" style="--cluster-justify: flex-start; --cluster-align: stretch; --cluster-space: var(--jm-space-200); --cluster-wrap: wrap;"><button data-v-9640c170="" data-v-93e975d4="" type="button" class="jm-button jm-button--secondary jm-search-filter__toggle${ui.searchOpen ? " jm-search-filter__toggle--active" : ""}" aria-label="${ui.searchOpen ? "Close" : "Open"} search" aria-expanded="${Boolean(ui.searchOpen)}" style="--jm-btn-padding-inline: var(--jm-filter-padding-inline); --jm-btn-padding-block: var(--jm-filter-padding-block);"><span data-v-fb25c6cd="" data-v-93e975d4="" class="" style="--jm-icon-size: 1em;">${A.jdgm.search}</span></button><button data-v-9640c170="" data-v-93e975d4="" type="button" class="jm-button jm-button--secondary jm-custom-answer-filter${ui.filterOpen ? " jm-custom-answer-filter--active" : ""} jm-custom-answer-filter--compact" aria-label="Filters" aria-expanded="${Boolean(ui.filterOpen)}" style="--jm-btn-padding-inline: var(--jm-filter-padding-inline); --jm-btn-padding-block: var(--jm-filter-padding-block);"><span data-v-fb25c6cd="" data-v-93e975d4="" class="jm-with-icon jm-custom-answer-filter__icon" style="--jm-icon-space: var(--jm-space-200); --jm-icon-justify: center; --jm-icon-align: center; --jm-icon-size: 1em;">${A.jdgm.filter}<span data-v-6d928e9f="" data-v-93e975d4="" class="jm-text jm-custom-answer-filter__text" style="--text-size: var(--jm-body-xs-size); --text-weight: var(--jm-body-xs-weight-medium);">Filters</span></span></button><div data-v-93e975d4="" class="jm-sort-filter"><label data-v-93e975d4="" class="jdgm-visually-hidden" for="${sortId}">Sort by</label><span data-v-fb25c6cd="" data-v-93e975d4="" class="jm-sort-filter__icon jm-sort-filter__icon--sort" style="--jm-icon-size: 1em;">${A.jdgm.sort}</span><select data-v-93e975d4="" id="${sortId}" class="jdgm-sort-dropdown jm-sort-filter__select" value="${sort}">${Object.entries(SORTS)
      .map(([value, label]) => `<option data-v-93e975d4="" value="${value}"${value === sort ? " selected" : ""}>${label}</option>`)
      .join("")}</select><span data-v-fb25c6cd="" data-v-93e975d4="" class="jm-sort-filter__icon jm-sort-filter__icon--chevron" style="--jm-icon-size: 1em;">${A.jdgm.sortChevron}</span><span data-v-93e975d4="" class="jdgm-visually-hidden" role="status" aria-live="polite">${ui.sortChanged ? `Sorted by ${SORTS[sort]}` : ""}</span></div></div></div></div></div></div></div></div>${
      ui.searchOpen ? searchBar(ui.searchInput ?? "") : "<!---->"
    }${ui.filterOpen ? filterPanel(ui.rating || 0) : "<!---->"}<!----></div><div data-v-5978544e="" data-v-755794ab="" class="jm-loading-overlay jm-review-widget__body" role="tabpanel" id="jdgm-tabpanel_product_reviews" aria-labelledby="jdgm-tab_product_reviews"><!---->${
      (data.reviews || []).length
        ? `<div data-v-417c96d2="" data-v-7af49453="" class="jm-stack jm-stack--space-600 jdgm-review-list" style="--v52156a25: var(--jm-space-600);">${reviews}</div>`
        : EMPTY_STATE
    }</div></div>${pagination(data.page, data.totalPages)}</div>`;
    if (ui.tab !== "questions") return html;
    // "Questions (0)" tab: the tab bar switches, the filters go, the empty Q&A state shows (live markup)
    return html
      .replace(/(<label[^>]*class="jdgm-tab-dropdown__label"[^>]*>)Reviews \([^)]*\)/, "$1Questions (0)")
      .replace('name="tabs" value="product_reviews"', 'name="tabs" value="questions_answers"')
      .replace(
        /<button([^>]*)class="jdgm-tab jdgm-tab--active" type="button" id="jdgm-tab_product_reviews" tabindex="0" role="tab" aria-selected="true" aria-controls="jdgm-tabpanel_product_reviews">/,
        '<button$1class="jdgm-tab" type="button" id="jdgm-tab_product_reviews" tabindex="-1" role="tab" aria-selected="false">',
      )
      .replace(
        /<button([^>]*)class="jdgm-tab" type="button" id="jdgm-tab_questions_answers" tabindex="-1" role="tab" aria-selected="false">/,
        '<button$1class="jdgm-tab jdgm-tab--active" type="button" id="jdgm-tab_questions_answers" tabindex="0" role="tab" aria-selected="true" aria-controls="jdgm-tabpanel_questions_answers">',
      )
      .replace(
        /<div data-v-4195cc0b="" class="jdgm-tablist__content">[\s\S]*$/,
        () =>
          `<!----></div></div><!----><!---->${QUESTIONS_STATE}</div><div data-v-5978544e="" data-v-755794ab="" class="jm-loading-overlay jm-review-widget__body" role="tabpanel" id="jdgm-tabpanel_questions_answers" aria-labelledby="jdgm-tab_questions_answers"><!----><!----></div></div><!----><!----><!----></div>`,
      );
  }

  /** Lightbox of the review photos (Judge.me media lightbox, minimal: image + close + thumbnails). */
  function openLightbox(images, index) {
    if (!images.length) return;
    let current = index;
    const wrap = document.createElement("div");
    wrap.className = "jdgm-modal jm-lightbox-clone";
    wrap.setAttribute("data-v-6729a363", "");
    const render = () => {
      wrap.innerHTML = `<div data-v-6729a363="" class="jdgm-modal__overlay" data-close></div><div data-v-6729a363="" class="jdgm-modal__content" role="dialog" aria-modal="true" aria-label="Lightbox"><div data-v-6729a363="" class="jdgm-modal__container"><div data-v-73387a73="" class="jdgm-modal__container" style="--jm-lightbox-max-width: 800px; --jm-lightbox-max-height: 600px; --jm-widget-border-radius: var(--jm-corner-soft);"><div data-v-63cd73a4="" data-v-73387a73="" class="jm-indicator"><div data-v-63cd73a4="" class="jm-indicator__right"><button data-v-63cd73a4="" class="jm-indicator__close" aria-label="Close" data-close>${A.jdgm.lightboxClose || "×"}</button></div></div><div data-v-c0eb827c="" data-v-73387a73="" class="jm-slide"><div data-v-809868ad="" class="jm-carousel" style="--v5d401b3c: 50%;"><div data-v-809868ad="" class="jm-carousel__wrapper"><div data-v-153cced5="" data-v-809868ad="" class="jm-carousel__slide is-active"><figure data-v-7c672eeb="" data-v-153cced5="" class="jm-media" style="--v18d765da: 100%; --v65265b7a: auto; --v168bd92f: url('${esc(images[current].src)}') lightgray 50% / cover no-repeat;"><img data-v-7c672eeb="" class="jm-media__image" src="${esc(images[current].src)}" alt="${esc(images[current].alt)}"><div data-v-7c672eeb="" class="jm-media__blur"></div></figure></div></div><div data-v-2bb542a2="" data-v-809868ad="" class="jm-thumbnails"><div data-v-23de70c2="" data-v-2bb542a2="" class="jm-media-grid jm-media-grid" style="--thumbnail-size: 48px; --thumbnail-spacing: 8px; --max-visible: 5; --thumbnail-border-radius: var(--jm-widget-border-radius); --thumbnail-active-border-color: #fff; --grid-navigation-arrow: flex; --grid-max-width: none;"><div data-v-23de70c2="" class="jm-media-grid__container" role="group" aria-label="Thumbnails for ${images.length} items" style="--grid-flex-wrap: nowrap; --grid-overflow-x: auto; --grid-gap: 8px; --grid-size: 48px; --grid-maximum-items: 8; --grid-justify-content: flex-start;">${images
        .map(
          (img, i) =>
            `<button data-v-23de70c2="" class="jm-media-grid__item${i === current ? " jm-media-grid__item--active" : ""}" aria-label="Go to item ${i + 1}" aria-pressed="${i === current}" data-go="${i}"><span data-v-23de70c2="" class="jm-media-grid__image-container"><img data-v-23de70c2="" src="${esc(img.thumb || img.src)}" alt="${esc(img.alt)}" class="jm-media-grid__image jm-media-grid__image--loaded" loading="lazy"></span></button>`,
        )
        .join("")}</div></div></div></div></div></div></div></div>`;
    };
    render();
    wrap.addEventListener("click", (e) => {
      const go = e.target.closest("[data-go]");
      if (go) {
        current = Number(go.dataset.go);
        render();
        return;
      }
      if (e.target.closest("[data-close]") || e.target === wrap.querySelector(".jdgm-modal__content")) {
        wrap.remove();
        document.body.classList.remove("jdgm-modal-open");
      }
    });
    document.addEventListener("keyup", function onKey(e) {
      if (e.key === "Escape") {
        wrap.remove();
        document.removeEventListener("keyup", onKey);
      }
    });
    document.body.appendChild(wrap);
  }

  const reviewCache = new Map();
  /** One answer of the local widget API (page + sort + rating filter + search), cached like the app's store. */
  async function loadReviews(productId, page, ui = {}) {
    const query = new URLSearchParams({ page: String(page) });
    if (ui.sort && ui.sort !== "highest_rating") query.set("sort_by", ui.sort);
    if (ui.rating) query.set("filter_rating", String(ui.rating));
    if (ui.search) query.set("search", ui.search);
    const key = `${productId}?${query}`;
    if (!reviewCache.has(key)) {
      reviewCache.set(
        key,
        fetch(`/pepper-demo/api/apps/judgeme/${productId}?${query}`).then((r) => (r.ok ? r.json() : null)),
      );
    }
    return reviewCache.get(key);
  }

  // ---------- Judge.me "Write a review" modal (live form, steps and messages; nothing is sent) ----------
  const REVIEWED_KEY = "pepper_jdgm_reviewed";
  const reviewedProducts = () => {
    try {
      return JSON.parse(localStorage.getItem(REVIEWED_KEY) || "[]");
    } catch {
      return [];
    }
  };
  const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const STEP_STATUS = { 3: "About you", 4: "Share a picture", 5: "Thanks for your review!" };

  function openWriteReview(productId, title, image) {
    document.querySelector(".jdgm-write-review-modal")?.remove();
    const holder = document.createElement("div");
    holder.innerHTML = (A.jdgm.writeModal || "")
      .replaceAll("{{title}}", esc(title))
      .replaceAll("{{image}}", esc(image || ""))
      .replaceAll("{{pid}}", esc(productId));
    const modal = holder.firstElementChild;
    if (!modal) return;
    const $ = (sel) => modal.querySelector(sel);
    const sections = $(".jdgm-write-review-modal__sections");
    const slider = $(".jdgm-write-review-modal__slider-container");
    const closeBtn = $(".jdgm-write-review-modal__close-btn");
    const back = $(".jdgm-write-review-modal__nav-btn-back");
    const next = $(".jdgm-write-review-modal__nav-btn-next");
    const status = $(".jdgm-write-review-modal__status");
    let step = 1;
    let score = 0;

    const paintStars = (value) =>
      modal.querySelectorAll(".jdgm-write-review-modal__stars").forEach((group) =>
        group.querySelectorAll(".jdgm-star").forEach((star) => {
          const on = Number(star.dataset.alt) <= value;
          star.classList.toggle("jdgm--on", on);
          star.classList.toggle("jdgm--off", !on);
        }),
      );
    const setError = (input, error, message) => {
      if (message) {
        input?.classList.add("error");
        input?.setAttribute("aria-invalid", "true");
        error.setAttribute("style", "");
        error.textContent = message;
      } else {
        input?.classList.remove("error");
        input?.removeAttribute("aria-invalid");
        error.setAttribute("style", "display: none;");
        error.textContent = "";
      }
      return !message;
    };
    const go = (to) => {
      step = to;
      modal.querySelectorAll(".current-section, .current-page").forEach((el) => el.classList.remove("current-section", "current-page"));
      const page = modal.querySelector(`.jdgm-write-review-modal__page[data-page="${to}"]`);
      page?.classList.add("current-page");
      page?.closest(".jdgm-write-review-modal__section")?.classList.add("current-section");
      sections.style.transform = to === 1 ? "translateX(0%)" : to === 5 ? "translateX(-200%)" : "translateX(-100%)";
      if (to >= 2 && to <= 4) slider.style.transform = `translateX(${-(to - 2) * 100}%)`;
      const first = to === 1;
      closeBtn.setAttribute("style", first ? "display: block; opacity: 1;" : "display: none; opacity: 0;");
      if (first) {
        closeBtn.removeAttribute("tabindex");
        closeBtn.removeAttribute("aria-hidden");
      } else {
        closeBtn.setAttribute("tabindex", "-1");
        closeBtn.setAttribute("aria-hidden", "true");
      }
      back.style.display = to >= 2 && to <= 4 ? "inline-flex" : "none";
      next.textContent = to === 4 ? "Submit Review" : "Next";
      status.textContent = to === 2 ? title : STEP_STATUS[to] || "";
    };
    const validate = () => {
      if (step === 2) {
        const body = $("#jdgm-review-body-input");
        const stars = setError(null, $("#jdgm-review-stars-error"), score ? "" : "This field is required");
        return setError(body, $("#jdgm-review-body-error"), body.value.trim() ? "" : "This field is required") && stars;
      }
      if (step === 3) {
        const email = $("#jdgm-email-input");
        const name = $("#jdgm-name-input");
        const value = email.value.trim();
        const okEmail = setError(email, $("#jdgm-email-error"), !value ? "This field is required" : EMAIL_RE.test(value) ? "" : "Please enter a valid email address");
        const okName = setError(name, $("#jdgm-name-error"), name.value.trim() ? "" : "This field is required");
        return okEmail && okName;
      }
      return true;
    };
    const close = () => {
      modal.remove();
      document.removeEventListener("keyup", onKey);
    };
    const onKey = (e) => e.key === "Escape" && close();

    modal.addEventListener("mouseover", (e) => {
      const star = e.target.closest(".jdgm-write-review-modal__stars .jdgm-star");
      if (star) paintStars(Number(star.dataset.alt));
    });
    modal.addEventListener("mouseout", (e) => {
      if (e.target.closest(".jdgm-write-review-modal__stars")) paintStars(score);
    });
    modal.addEventListener("input", (e) => {
      const input = e.target;
      if (input.id === "jdgm-review-body-input") setError(input, $("#jdgm-review-body-error"), "");
      if (input.id === "jdgm-email-input") setError(input, $("#jdgm-email-error"), "");
      if (input.id === "jdgm-name-input") {
        setError(input, $("#jdgm-name-error"), "");
        input.dataset.manuallyEdited = "true";
      }
      if (input.id === "jdgm-review-title-input") input.dataset.manuallyEdited = "true";
    });
    modal.addEventListener("change", (e) => {
      const input = e.target;
      if (input.id === "jdgm-anonymous-checkbox") {
        $("#jdgm-name-input").classList.toggle("anonymous-mode", input.checked);
        $("#jdgm-name-help").setAttribute("style", input.checked ? "" : "display: none;");
        $("#jdgm-reviewer-name-format").value = input.checked ? "anonymous" : "";
      }
      if (input.classList.contains("jdgm-write-review-modal__media-input")) {
        const box = $(".jdgm-write-review-modal__media-previews-container");
        [...input.files].forEach((file) => {
          const img = document.createElement("img");
          img.src = URL.createObjectURL(file);
          img.alt = file.name;
          box.appendChild(img);
        });
      }
    });
    modal.addEventListener("click", (e) => {
      const star = e.target.closest(".jdgm-write-review-modal__stars .jdgm-star");
      if (star) {
        e.preventDefault();
        score = Number(star.dataset.alt);
        modal.querySelectorAll('input[name="score"]').forEach((input) => (input.value = String(score)));
        paintStars(score);
        setError(null, $("#jdgm-review-stars-error"), "");
        if (step === 1) go(2);
        return;
      }
      if (e.target.closest(".jdgm-write-review-modal__media-upload")) {
        $(".jdgm-write-review-modal__media-input").click();
        return;
      }
      if (e.target.closest(".jdgm-write-review-modal__nav-btn-next")) {
        if (!validate()) {
          modal.querySelector(".jdgm-write-review-modal__field-input.error")?.focus();
          return;
        }
        if (step === 4) {
          // the review stays here: nothing is posted (the live form sends it to Judge.me)
          localStorage.setItem(REVIEWED_KEY, JSON.stringify([...new Set([...reviewedProducts(), productId])]));
          $(".jdgm-write-review-modal__navigation").style.display = "none";
          go(5);
          return;
        }
        go(step + 1);
        return;
      }
      if (e.target.closest(".jdgm-write-review-modal__nav-btn-back")) {
        go(Math.max(1, step - 1));
        return;
      }
      if (e.target.closest(".jdgm-write-review-modal__btn--repeat-write-another")) {
        $(".jdgm-write-review-modal__repeat-prompt").hidden = true;
        sections.style.display = "";
        return;
      }
      if (
        e.target.closest(".jdgm-write-review-modal__close-btn, .jdgm-write-review-modal__nav-btn-close, .jdgm-write-review-modal__btn--repeat-not-now") ||
        e.target.classList.contains("jdgm-write-review-modal__overlay")
      )
        close();
    });
    document.addEventListener("keyup", onKey);
    if (reviewedProducts().includes(productId)) {
      // "You've already reviewed this product from this device…"
      $(".jdgm-write-review-modal__repeat-prompt").hidden = false;
      sections.style.display = "none";
    }
    document.body.appendChild(modal);
    if (!sections.style.display) closeBtn.focus();
  }

  async function setupReviewWidget(root = document) {
    const widget = root.querySelector("#judgeme_product_reviews:not([data-v-app])");
    if (!widget) return;
    const productId = widget.dataset.id;
    widget.setAttribute("data-v-app", "");
    const data = await loadReviews(productId, 1);
    if (!data) return;
    const handle = location.pathname.split("/").pop();
    const imageUrl = data.summary.imageUrl;
    // widget state: sort, rating filter, applied search (Enter), the search / filter panels, the tab
    const ui = { sort: "highest_rating", rating: 0, search: "", searchInput: "", searchOpen: false, filterOpen: false, tab: "reviews", sortChanged: false };
    let state = data;
    const draw = () => {
      const focused = document.activeElement?.classList.contains("jm-search-bar__input");
      widget.innerHTML = reviewWidget(state, handle, imageUrl, ui);
      widget.classList.add("jdgm--done-setup-widget", "jdgm-widget-revamp");
      widget.setAttribute("data-widget-name", "review_widget");
      if (focused) {
        const input = widget.querySelector(".jm-search-bar__input");
        input?.focus();
        input?.setSelectionRange(input.value.length, input.value.length);
      }
    };
    const reload = async (page = 1) => {
      const answer = await loadReviews(productId, page, ui);
      if (!answer || !answer.reviews) return false;
      state = answer;
      draw();
      return true;
    };
    draw();
    widget.addEventListener("click", async (e) => {
      const pageBtn = e.target.closest(".jm-pagination-controls__button[data-page]");
      if (pageBtn && !pageBtn.disabled) {
        if (await reload(Number(pageBtn.dataset.page))) {
          widget.querySelector(".jm-review-widget__body")?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
        return;
      }
      if (e.target.closest('[data-testid="write-review-button"]')) {
        openWriteReview(productId, data.summary.productName || document.title, imageUrl);
        return;
      }
      if (e.target.closest(".jm-search-filter__toggle")) {
        ui.searchOpen = !ui.searchOpen;
        const reset = !ui.searchOpen && ui.search;
        if (!ui.searchOpen) ui.search = ui.searchInput = "";
        if (reset) await reload(1);
        else draw();
        if (ui.searchOpen) widget.querySelector(".jm-search-bar__input")?.focus();
        return;
      }
      if (e.target.closest(".jm-custom-answer-filter")) {
        ui.filterOpen = !ui.filterOpen;
        draw();
        return;
      }
      if (e.target.closest(".jm-filter-panel__clear-btn")) {
        ui.rating = 0;
        await reload(1);
        return;
      }
      const ratingTag = e.target.closest(".jm-rating-filter__tag");
      if (ratingTag) {
        e.preventDefault();
        const value = Number(ratingTag.querySelector("input")?.value);
        ui.rating = ui.rating === value ? 0 : value;
        await reload(1);
        return;
      }
      const tab = e.target.closest("#jdgm-tab_product_reviews, #jdgm-tab_questions_answers");
      if (tab) {
        ui.tab = tab.id === "jdgm-tab_questions_answers" ? "questions" : "reviews";
        draw();
        return;
      }
      const galleryBtn = e.target.closest("[data-lightbox-gallery]");
      if (galleryBtn) {
        openLightbox(state.summary.gallery || [], Number(galleryBtn.dataset.lightboxGallery));
        return;
      }
      const thumb = e.target.closest("[data-lightbox-review]");
      if (thumb) {
        const review = (state.reviews || []).find((r) => r.uuid === thumb.dataset.lightboxReview);
        if (review) openLightbox(review.pictures.map((pic) => ({ src: pic.src, thumb: pic.thumb, alt: review.title })), Number(thumb.dataset.lightboxIndex));
        return;
      }
      const link = e.target.closest("[data-href]");
      if (link) location.href = link.dataset.href;
      const arrow = e.target.closest(".jm-media-grid__arrow--next");
      if (arrow) arrow.parentElement.querySelector(".jm-media-grid__container")?.scrollBy({ left: 216, behavior: "smooth" });
    });
    widget.addEventListener("change", async (e) => {
      if (e.target.classList.contains("jm-sort-filter__select")) {
        ui.sort = e.target.value;
        ui.sortChanged = true;
        await reload(1);
      } else if (e.target.classList.contains("jdgm-tab-dropdown__select")) {
        ui.tab = e.target.value === "questions_answers" ? "questions" : "reviews";
        draw();
      }
    });
    widget.addEventListener("input", (e) => {
      if (e.target.classList.contains("jm-search-bar__input")) ui.searchInput = e.target.value;
    });
    widget.addEventListener("keydown", async (e) => {
      if (e.key === "Enter" && e.target.classList.contains("jm-search-bar__input")) {
        e.preventDefault();
        ui.searchInput = e.target.value;
        ui.search = e.target.value.trim();
        await reload(1);
      }
    });
  }

  // ---------- Rebuy ----------
  const REBUY = {
    284944: { title: "Goes Great With", grid: "large-style-grid large-columns-3 medium-style-grid medium-columns-6 medium-carousel small-style-grid small-columns-6 small-carousel", add: "QUICK ADD", options: true, role: "list" },
    305870: { title: "More to Love", grid: "large-style-grid large-columns-4 large-carousel medium-style-grid medium-columns-2 medium-carousel small-style-grid small-columns-1 small-carousel", add: "Add to Cart", options: true, role: "" },
    32619: { title: "Recently Viewed", grid: "large-style-grid large-columns-5 large-carousel medium-style-grid medium-columns-2 medium-carousel small-style-grid small-columns-1 small-carousel", add: "Add to Cart", options: false, role: "" },
    280842: { title: "You Might Also Like", grid: "large-style-grid large-columns-4 large-carousel medium-style-grid medium-columns-4 medium-carousel small-style-grid small-columns-4 small-carousel", add: "ADD TO CART", options: true, role: "", cart: true },
  };
  const tagClass = (tag) =>
    "tag-" +
    tag
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_\s]/g, "")
      .replace(/\s+/g, "-");

  function rebuyBlock(widgetId, conf, p, index, match) {
    // match_variant: the variant with the cart item's size when the product has it, else the first available one
    const available = p.variants.filter((v) => v.available);
    const variant =
      (match && available.find((v) => v.title.split(" / ")[0] === match)) || available[0] || p.variants[0];
    const link = `/pepper-demo/products/${p.handle}?variant=${variant.id}&amp;_rdiscovery-handle=${p.handle}&amp;_rdiscovery-widget=${widgetId}`;
    const tags = String(p.tags || "")
      .split(",")
      .filter((t) => t.trim())
      .map(tagClass)
      .join(" ");
    const title = esc(p.title);
    const shownTitle = conf.cart ? esc(p.title.replace(/\s+\S+$/, "")) : title;
    const price = variant.compareHtml
      ? `<div><span class="rebuy-money sale"><span class="sr-only">Sale price</span> <span>${variant.priceHtml}</span></span> <span class="rebuy-money compare-at"><span class="sr-only">Original price</span> <span>${variant.compareHtml}</span></span></div>`
      : `<div><span class="rebuy-money"><span class="sr-only">Price</span> <span>${variant.priceHtml}</span></span></div>`;
    const visible = available.length ? available : p.variants;
    const select = conf.options
      ? `<div class="rebuy-product-options"><select title="Select product variant" id="${widgetId}-select-${index}" aria-label="variant of ${title}" class="rebuy-select">${visible
          .map((v) => `<option class="rebuy-product-options__option" value="${v.id}">${esc(v.title)}</option>`)
          .join("")}</select> <div class="rebuy-product-options__button-swatches-container rebuy-style__hidden-block">${(p.options || [])
          .map(
            (o) =>
              `<div class="rebuy-product-options__button-swatches rebuy-size-swatches">${o.values
                .map(
                  (val) =>
                    `<div><!----> <div class="rebuy-product-options__button-swatch rebuy-size-swatch"><input name="${widgetId}-${esc(o.name)}-${index}" id="${widgetId}-${esc(o.name)}-${index}-${esc(val)}" type="radio" class="rebuy-size-input hide" value="${esc(val)}"> <label for="${widgetId}-${esc(o.name)}-${index}-${esc(val)}" class="rebuy-size-label">
                                            ${esc(val)}
                                        </label></div></div>`,
                )
                .join("")}</div>`,
          )
          .join("")}</div></div>`
      : "<!---->";
    return `<div aria-label="product" role="${conf.role === "list" ? "listitem" : ""}" class="rebuy-product-block ${p.handle} product-id-${p.id} ${tags}"><div class="rebuy-product-media"><a tabindex="-1" href="${link}" rel="nofollow" class="rebuy-product-image clickable"><img loading="${index < 2 ? "eager" : "lazy"}" src="${esc(variant.image ? variant.image.src : p.image)}" alt="${esc(variant.image ? variant.image.alt : p.alt)}"></a> <!----></div> <div class="rebuy-product-info"><h5 class="rebuy-product-title clickable"><a href="${link}" aria-label="View ${title}" rel="nofollow" class="rebuy-product-title-link clickable">${shownTitle}</a></h5> <!----> <!----> <!----> <div class="rebuy-product-price"><!----> ${price}</div> <!----></div> ${select} <div class="rebuy-product-actions"><!----> <!----> <!----> <!----> <button aria-label="Add the product, ${title} to Cart" type="button" class="rebuy-button" data-variant="${variant.id}"><span>${conf.add}</span></button></div></div>`;
  }

  function rebuyWidget(widgetId, conf, products, match) {
    const blocks = products.map((p, i) => rebuyBlock(widgetId, conf, p, i, match)).join("");
    return `<div id="rebuy-widget-${widgetId}" class="rebuy-widget widget-type-${conf.cart ? "cart" : "product"} widget-display-embed is-visible widget-layout-grid"><div class="rebuy-widget-container widget-display-embed is-visible"><div class="rebuy-widget-content"><div aria-label="close modal" class="rebuy-modal-close"><i aria-hidden="true" class="fal fa-times"></i></div> <!----> <!----> <h4 class="primary-title">${conf.title}</h4> <!----> <div role="${conf.role}" class="rebuy-product-grid ${conf.grid}">${blocks}</div> <!----> <div class="powered-by-rebuy"><a href="https://rebuyengine.com/?shop=pepper-bra.myshopify.com" target="_blank" rel="noopener">
                    Powered by Rebuy
                </a></div></div></div></div>`;
  }

  /** Rebuy breakpoints (widget settings): small <= 480, medium 481-998, large >= 999. */
  const breakpoint = () => (window.innerWidth <= 480 ? "small" : window.innerWidth <= 998 ? "medium" : "large");

  /** Flickity-like carousel (wrapAround, groupCells) as Rebuy initialises it on `<size>-carousel` grids. */
  function carousel(grid) {
    if (!grid.classList.contains(`${breakpoint()}-carousel`)) return;
    const cells = [...grid.querySelectorAll(":scope > .rebuy-product-block")];
    if (!cells.length) return;
    grid.classList.add("flickity-enabled", "is-draggable");
    grid.setAttribute("tabindex", "0");
    const viewport = document.createElement("div");
    viewport.className = "flickity-viewport";
    viewport.style.touchAction = "pan-y";
    const slider = document.createElement("div");
    slider.className = "flickity-slider";
    slider.style.left = "0px";
    cells.forEach((c) => slider.appendChild(c));
    viewport.appendChild(slider);
    grid.appendChild(viewport);
    const outer = (() => {
      const cs = getComputedStyle(cells[0]);
      return cells[0].offsetWidth + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight) || grid.clientWidth;
    })();
    // groupCells: as many whole cells as fit in the viewport make one page
    const perPage = Math.max(1, Math.floor((grid.clientWidth + 1) / outer));
    const pages = Math.ceil(cells.length / perPage);
    let page = 0;
    const layout = () => {
      const w = cells[0].offsetWidth;
      const cs = getComputedStyle(cells[0]);
      // flickity positions the cells by their outer width (margins included), in % of the cell width
      const step = w ? ((w + parseFloat(cs.marginLeft) + parseFloat(cs.marginRight)) / w) * 100 : 100;
      let height = 0;
      cells.forEach((c, i) => {
        c.style.position = "absolute";
        c.style.left = "0px";
        // wrapAround: the cells before the current page are placed after the last one
        const order = (i - page * perPage + cells.length) % cells.length;
        c.style.transform = `translateX(${+(order * step).toFixed(2)}%)`;
        const sel = order < perPage;
        c.classList.toggle("is-selected", sel);
        if (sel) c.removeAttribute("aria-hidden");
        else c.setAttribute("aria-hidden", "true");
        height = Math.max(height, c.offsetHeight);
      });
      slider.style.transform = "translateX(0%)";
      viewport.style.height = `${height}px`;
      dots.querySelectorAll(".dot").forEach((d, i) => {
        d.classList.toggle("is-selected", i === page);
        if (i === page) d.setAttribute("aria-current", "step");
        else d.removeAttribute("aria-current");
      });
      return w;
    };
    const button = (dir) => {
      const b = document.createElement("button");
      b.className = `flickity-button flickity-prev-next-button ${dir}`;
      b.type = "button";
      b.setAttribute("aria-label", dir === "previous" ? "Previous" : "Next");
      b.innerHTML = dir === "previous" ? A.rebuy.prev : A.rebuy.next;
      b.addEventListener("click", () => {
        page = (page + (dir === "previous" ? -1 : 1) + pages) % pages;
        layout();
      });
      return b;
    };
    const dots = document.createElement("ol");
    dots.className = "flickity-page-dots";
    for (let i = 0; i < pages; i++) {
      const li = document.createElement("li");
      li.className = "dot";
      li.setAttribute("aria-label", `Page dot ${i + 1}`);
      li.addEventListener("click", () => {
        page = i;
        layout();
      });
      dots.appendChild(li);
    }
    grid.appendChild(button("previous"));
    grid.appendChild(button("next"));
    grid.appendChild(dots);
    layout();
    // images load after the first layout: heights follow
    grid.querySelectorAll("img").forEach((img) => img.complete || img.addEventListener("load", layout, { once: true }));
    // swipe
    let startX = null;
    viewport.addEventListener("pointerdown", (e) => (startX = e.clientX));
    viewport.addEventListener("pointerup", (e) => {
      if (startX == null) return;
      const dx = e.clientX - startX;
      startX = null;
      if (Math.abs(dx) < 40) return;
      page = (page + (dx < 0 ? 1 : -1) + pages) % pages;
      layout();
    });
  }

  async function refreshCartSections() {
    const res = await fetch(`${window.routes?.cart_url || "/pepper-demo/cart"}?sections=cart-drawer,cart-icon-bubble`);
    const sections = await res.json();
    const html = new DOMParser().parseFromString(sections["cart-drawer"] || "", "text/html");
    for (const selector of ["cart-drawer-items", ".drawer__footer"]) {
      const target = document.querySelector(selector);
      const source = html.querySelector(selector);
      if (target && source) target.replaceWith(source);
    }
    const drawer = document.querySelector("cart-drawer");
    if (drawer && html.querySelector("cart-drawer")) {
      drawer.classList.toggle("is-empty", html.querySelector("cart-drawer").classList.contains("is-empty"));
      const bar = html.querySelector(".drawer__progress-bar");
      const ownBar = drawer.querySelector(".drawer__progress-bar");
      if (bar && ownBar) ownBar.replaceWith(bar);
    }
    const bubble = document.getElementById("cart-icon-bubble");
    const bubbleHtml = new DOMParser().parseFromString(sections["cart-icon-bubble"] || "", "text/html").querySelector(".shopify-section");
    if (bubble && bubbleHtml) bubble.innerHTML = bubbleHtml.innerHTML;
  }

  function bindRebuy(container, conf) {
    container.addEventListener("change", (e) => {
      const select = e.target.closest("select.rebuy-select");
      if (!select) return;
      const button = select.closest(".rebuy-product-block")?.querySelector(".rebuy-button");
      if (button) button.dataset.variant = select.value;
    });
    container.addEventListener("click", async (e) => {
      const button = e.target.closest(".rebuy-button");
      if (!button || button.disabled) return;
      const label = button.querySelector("span");
      button.disabled = true;
      label.textContent = "Adding...";
      try {
        const res = await fetch("/pepper-demo/cart/add.js", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items: [{ id: Number(button.dataset.variant), quantity: 1 }] }),
        });
        if (!res.ok) throw new Error(String(res.status));
        label.textContent = "Added!";
        document.dispatchEvent(new CustomEvent("rebuy:cart.add", { detail: { widget: container.dataset.rebuyId } }));
        await refreshCartSections();
      } catch (err) {
        console.error(err);
      } finally {
        setTimeout(() => {
          label.textContent = conf.add;
          button.disabled = false;
        }, 1500);
      }
    });
  }

  async function initRebuy(container) {
    const id = container.dataset.rebuyId;
    const conf = REBUY[id];
    if (!conf || container.dataset.initialized) return;
    container.dataset.initialized = "true";
    let ids = container.dataset.rebuyShopifyProductIds || "";
    let exclude = "";
    let match = null;
    if (conf.cart) {
      const cart = await fetch("/pepper-demo/cart.js").then((r) => r.json());
      ids = [...new Set(cart.items.map((i) => i.product_id))].join(",");
      exclude = ids;
      match = cart.items[0]?.variant_options?.[0] || null;
      if (!ids) return;
    }
    if (id === "32619") exclude = [exclude, ids].filter(Boolean).join(",");
    const viewed = id === "32619" ? `&viewed=${encodeURIComponent(viewedHandles().filter((h) => h !== currentHandle()).join(","))}` : "";
    // the page URL: Rebuy data sources can have URL rules (product list + widget title override, like live)
    const page = `&url=${encodeURIComponent(location.pathname)}`;
    const data = await fetch(`/pepper-demo/api/apps/rebuy/${id}?shopify_product_ids=${ids}&exclude_product_ids=${exclude}${viewed}${page}`).then((r) => (r.ok ? r.json() : { products: [] }));
    if (!data.products.length) return;
    container.innerHTML = rebuyWidget(id, data.title ? { ...conf, title: data.title } : conf, data.products, match);
    // selected variants (a property, like Vue sets it: no `selected` attribute in the markup)
    container.querySelectorAll(".rebuy-product-block").forEach((block) => {
      const select = block.querySelector("select.rebuy-select");
      const button = block.querySelector(".rebuy-button");
      if (select && button) select.value = button.dataset.variant;
    });
    const grid = container.querySelector(".rebuy-product-grid");
    if (grid) carousel(grid);
    bindRebuy(container, conf);
  }

  /** Rebuy "recently viewed" history of this browser (product handles, newest first), like the app keeps it. */
  const VIEWED_KEY = "pepper_rebuy_viewed";
  const currentHandle = () => (location.pathname.match(/\/products\/([^/?#]+)/) || [])[1] || "";
  function viewedHandles() {
    try {
      return JSON.parse(localStorage.getItem(VIEWED_KEY) || "[]");
    } catch {
      return [];
    }
  }
  function recordView() {
    const handle = currentHandle();
    if (!handle) return;
    try {
      const list = [handle, ...viewedHandles().filter((h) => h !== handle)].slice(0, 20);
      localStorage.setItem(VIEWED_KEY, JSON.stringify(list));
    } catch {
      // storage unavailable: no history
    }
  }

  const reinitRebuy = () => document.querySelectorAll("[data-rebuy-id]:not([data-initialized])").forEach(initRebuy);
  window.Rebuy = window.Rebuy || {};
  window.Rebuy.reinit = reinitRebuy;

  // ---------- Rivo favourite hearts ----------
  function setupRivo(root = document) {
    root.querySelectorAll("rivo-favorite-button:not([data-rivo-favorite-loaded])").forEach((b) => {
      b.setAttribute("aria-label", `Save ${b.dataset.alFavTitle || ""} to favorites`);
      b.setAttribute("data-rivo-favorite-loaded", "true");
      b.removeAttribute("rivo-ax-cloak");
      b.setAttribute("aria-haspopup", "dialog");
      if (!b.querySelector("svg") && A.rivo.heart) b.innerHTML = A.rivo.heart;
    });
  }

  // ---------- Redo "Checkout+" (cart drawer) ----------
  /** Coverage price of the package protection: 2% of the cart rounded up to the next $0.25 (live: $55 -> $1.25, $314 -> $6.50). */
  const redoPrice = (cents) => Math.ceil((cents * 0.02) / 25) * 25;
  function setupRedo() {
    // US only: the protection product is "package-protection-valid-in-us" and the live international drawers show
    // their own totals + checkout button (FR / GB / CA / JP captures: no toggle)
    if (window.Shopify && Shopify.country && Shopify.country !== "US") return;
    const checkout = document.querySelector('cart-drawer [name="checkout"]');
    if (!checkout || !A.redo.html || checkout.nextElementSibling?.localName === "redo-shopify-toggle") return;
    const total = Number(document.querySelector("cart-drawer .gwp-box-total-money")?.dataset.gwpCartTotal || 0) * 100;
    const toggle = document.createElement("redo-shopify-toggle");
    toggle.id = "redo-toggle-" + Math.random().toString(16).slice(2, 10);
    toggle.tabIndex = 0;
    toggle.setAttribute("found-selector", '[name="checkout"]');
    const shadow = toggle.attachShadow({ mode: "open" });
    const amount = (redoPrice(Math.round(total)) / 100).toFixed(2);
    shadow.innerHTML = `<link rel="stylesheet" href="/pepper-demo/cdn/apps/redo/redo-toggle.css">${A.redo.html.replace(/<span data-target="price">[^<]*<\/span>/, `<span data-target="price">$${amount}</span>`)}`;
    shadow.addEventListener("click", (e) => {
      if (e.target.closest('[data-target="coverage-button"], [data-target="non-coverage-button"]')) {
        document.getElementById("CartDrawer-Form")?.submit();
      }
    });
    checkout.after(toggle);
  }

  // ---------- Rivo loyalty page (/pepper-demo/pages/pepper-rewards): referral split layout width ----------
  /** The section script measures the viewport without the scrollbar (`--al-vw`, full-bleed split layout). */
  function setupRivoPage() {
    const sections = document.querySelectorAll(".al-ref");
    if (!sections.length) return;
    const set = () => sections.forEach((s) => s.style.setProperty("--al-vw", `${document.documentElement.clientWidth}px`));
    set();
    if (!window.__pepperAlVw) {
      window.__pepperAlVw = true;
      window.addEventListener("resize", set);
    }
  }

  // ---------- boot ----------
  function run(root = document) {
    setupBadges(root);
    setupRivo(root);
    setupReviewWidget(root);
    reinitRebuy();
    setupRedo();
    setupRivoPage();
  }
  const start = () => {
    run();
    // the current product joins the history after this page's widgets loaded (it is never listed on its own page)
    setTimeout(recordView, 0);
    let queued = false;
    new MutationObserver(() => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        run();
      });
    }).observe(document.body, { childList: true, subtree: true });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
