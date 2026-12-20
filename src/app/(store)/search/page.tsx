import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { renderSearch, SEARCH_PAGE_KEY } from "@/lib/render/search";

type Props = PageProps<"/search">;

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const sp = await searchParams;
  const q = one(sp.q) ?? "";
  const result = q.trim() ? renderSearch(q, one(sp.page)) : null;
  return { title: { absolute: result?.title ?? capturedPages["search"].title } };
}

/** /search (empty form, captured) and /search?q=<any>&page=<n> (src/lib/render/search.ts). */
export default async function SearchPage({ searchParams }: Props) {
  const sp = await searchParams;
  const q = one(sp.q) ?? "";
  const result = q.trim() ? renderSearch(q, one(sp.page)) : null;
  if (!result) return <RawHtml html={await renderBody("search")} />;
  return <RawHtml html={await renderBody(SEARCH_PAGE_KEY, result.html)} />;
}
