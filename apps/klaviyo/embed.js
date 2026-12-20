/* CLONE: Klaviyo embedded form (static rebuild, scripts/build_klaviyo_embed.py). Same states as the live runtime:
 * empty email -> "This field is required" (captured), any other non-email value -> no change (as live, client side),
 * valid email -> the form's success view. Nothing is sent. */
(function () {
  var data = document.getElementById("klaviyo-embed-data");
  if (!data) return;
  var states = JSON.parse(data.textContent);
  function submit(box) {
    var input = box.querySelector("input[type=email]");
    var v = input ? input.value.trim() : "";
    if (!v) {
      box.innerHTML = states.errorHtml.replace(/^<div class="klaviyo-form-[^"]*"[^>]*>|<\/div>$/g, "");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) return;
    box.innerHTML = states.successHtml.replace(/^<div class="klaviyo-form-[^"]*"[^>]*>|<\/div>$/g, "");
  }
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest(".klaviyo-form-button");
    var box = btn && btn.closest("div.klaviyo-form");
    if (box) { e.preventDefault(); submit(box); }
  });
  document.addEventListener("submit", function (e) {
    var box = e.target.closest && e.target.closest("div.klaviyo-form");
    if (box) { e.preventDefault(); submit(box); }
  }, true);
})();
