import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { faqMain } from "@/lib/render/faq";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages["pages__faq"].title } };
}

/** /pages/faq: captured page + the (static) Gorgias Help Center iframe the live loader injects (src/lib/render/faq.ts). */
export default async function FaqPage({ searchParams }: PageProps<"/pages/faq">) {
  const sp = await searchParams;
  const search = new URLSearchParams(
    Object.entries(sp).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [k, x]) : v == null ? [] : [[k, v]])),
  ).toString();
  return <RawHtml html={await renderBody("pages__faq", faqMain(search))} />;
}
