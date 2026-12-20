import "server-only";
import rendered from "@/data/apps/pepper-rewards.json";
import { readSection, templateSections } from "@/lib/sections";

/**
 * /pages/pepper-rewards (Rivo loyalty landing page): the app renders its sections client-side (Alpine templates: VIP
 * tiers, ways to earn / redeem, referral), differently on phones (VIP tier cards, redeem tiles without the group
 * labels). The clone serves them as the live page renders them for a visitor (scripts/product-cart/build_rewards.py ->
 * src/data/apps/pepper-rewards.json): the desktop rendition, and the phone rendition of the sections that differ,
 * swapped in before first paint below 750 px (the sections' breakpoint) and back on resize.
 */
const data = rendered as { desktop: Record<string, string>; mobile: Record<string, string> };

const SWAP = `(function(){var d=document.getElementById("pepper-rewards-variants");if(!d)return;var v=JSON.parse(d.textContent);
var mq=window.matchMedia("(max-width: 749px)");function apply(){var m=mq.matches?"mobile":"desktop";Object.keys(v.mobile).forEach(function(id){
var el=document.getElementById("shopify-section-"+id);if(!el||el.getAttribute("data-rendition")===m)return;var t=document.createElement("template");
t.innerHTML=v[m][id];var n=t.content.firstElementChild;if(!n)return;n.setAttribute("data-rendition",m);el.replaceWith(n);});}
apply();mq.addEventListener("change",apply);})();`;

export function rewardsMain(): string {
  const sections = templateSections("pages__pepper-rewards")
    .map((s) => data.desktop[s.id] ?? readSection(s.file))
    .join("");
  const variants: { desktop: Record<string, string>; mobile: Record<string, string> } = { desktop: {}, mobile: data.mobile };
  for (const id of Object.keys(data.mobile)) variants.desktop[id] = data.desktop[id];
  const json = JSON.stringify(variants).replace(/</g, "\\u003c");
  return `${sections}<script type="application/json" id="pepper-rewards-variants">${json}</script><script>${SWAP}</script>`;
}
