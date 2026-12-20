import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { RawHtml } from "@/components/RawHtml";
import { pageKeyFor } from "@/lib/pages";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";

type Props = PageProps<"/[[...slug]]">;

async function keyOf({ params, searchParams }: Props) {
  const { slug } = await params;
  const { q } = await searchParams;
  let segments = slug ?? [];
  try {
    segments = segments.map(decodeURIComponent);
  } catch {
    // keep the raw segments
  }
  return pageKeyFor(segments, typeof q === "string" ? q : undefined);
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = capturedPages[await keyOf(props)];
  return page ? { title: { absolute: page.title } } : {};
}

/**
 * Every captured page (home, collections, products, pages, blogs, articles, cart, search, policies, account),
 * rendered from its original section markup inside the original <main>. Uncaptured URLs -> the store's 404 page
 * (not-found.tsx), like Shopify.
 */
export default async function CapturedPage(props: Props) {
  const key = await keyOf(props);
  if (!capturedPages[key] || key === "404") notFound();
  return <RawHtml html={await renderBody(key)} />;
}
