import "server-only";
import { capturedPages, readSection } from "@/lib/sections";

/**
 * CONTENT: /pages/faq. On the live page, the Gorgias loader script (removed: no app runtime) injects the Help Center
 * iframe after the commented-out Gladly snippet of the page body:
 *   <section data-gorgias-help-center-uid="59tn0o5x"><iframe src="https://help-center.gorgias.help/embed/…" …></section>
 * The clone serves a static rebuild of that help center (public/gorgias, scripts/build_faq.py) in the same iframe.
 * `?hcUrl=/en-US/contact` (footer "Contact Us" link) opens the contact page inside it, like the live loader.
 */
const IFRAME_HEIGHT = 5274; // as set by the live loader (reference/states/faq-gorgias-help-center.json); then synced

function iframeSrc(hcUrl: string | null): string {
  const path = (hcUrl ?? "").replace(/\?.*$/, "");
  if (/^\/en-US\/contact\/?$/.test(path)) return "/gorgias/contact.html";
  const flow = path.match(/^\/en-US\/flows\/([A-Z0-9]+)/);
  if (flow) return `/gorgias/flow.html?id=${flow[1]}`;
  return "/gorgias/en-US.html";
}

export function faqMain(search: string): string {
  const page = capturedPages["pages__faq"];
  const html = page.sections.map((s) => readSection(s.file)).join("");
  const src = iframeSrc(new URLSearchParams(search).get("hcUrl"));
  const embed =
    `<section data-gorgias-help-center-uid="59tn0o5x"><iframe src="${src}" height="${IFRAME_HEIGHT}" width="100%" ` +
    `frameborder="0" scrolling="no" id="59tn0o5x" title="Gorgias Help Center" style="height: ${IFRAME_HEIGHT}px;"></iframe></section>`;
  return html.replace(/(<div class="rte">[\s\S]*?-->)/, `$1 \n${embed}`);
}
