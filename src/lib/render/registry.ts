import "server-only";
import { readSection, capturedPages, type CapturedPage, type SectionRef } from "@/lib/sections";
import { pageKeyForPath } from "@/lib/pages";

/**
 * Section Rendering API: the theme JS asks for `<url>?section_id=<id>` / `?sections=a,b` and swaps the returned
 * markup in. Each area registers a renderer for the section types it makes dynamic (cart drawer, main product for a
 * variant, collection facets, predictive search…). Anything else falls back to the captured markup.
 */
export type SectionRequest = {
  /** Section id as the theme JS sends it: "cart-drawer", "template--27830150168659__main", "sections--…__header". */
  sectionId: string;
  /** Section type: the part after "__" ("main", "header"), or the id itself for static sections ("cart-drawer"). */
  type: string;
  /** Page path the request was made against ("/", "/products/lift-up-bra-black", "/collections/bras"). */
  path: string;
  searchParams: URLSearchParams;
  cookieHeader: string;
};

export type SectionRenderer = (req: SectionRequest) => string | null | Promise<string | null>;

const renderers: SectionRenderer[] = [];
const keyed = new Map<string, number>();

/**
 * Register from src/lib/render/index.ts (one import per area). Return null to pass.
 * Pass a `key` to make the registration HMR-safe (re-registering the same key replaces the previous renderer).
 */
export function registerSectionRenderer(renderer: SectionRenderer, key?: string) {
  const index = key == null ? undefined : keyed.get(key);
  if (index != null) {
    renderers[index] = renderer;
    return;
  }
  if (key != null) keyed.set(key, renderers.length);
  renderers.push(renderer);
}

const allRefs = (page: CapturedPage): SectionRef[] => [...page.header, ...page.static, ...page.sections, ...page.footer];

/** Captured markup of a section on a page (or on any page), matched by full id, then by type. */
export function capturedSection(path: string, sectionId: string, type: string): string | null {
  const own = capturedPages[pageKeyForPath(path)];
  const pages = [own, capturedPages.index, ...Object.values(capturedPages)].filter(Boolean) as CapturedPage[];
  for (const match of [(s: SectionRef) => s.id === sectionId, (s: SectionRef) => s.type === type]) {
    for (const page of pages) {
      const ref = allRefs(page).find(match);
      if (ref) return readSection(ref.file);
    }
  }
  return null;
}

export async function renderSection(req: SectionRequest): Promise<string | null> {
  for (const render of renderers) {
    const html = await render(req);
    if (html != null) return html;
  }
  return capturedSection(req.path, req.sectionId, req.type);
}
