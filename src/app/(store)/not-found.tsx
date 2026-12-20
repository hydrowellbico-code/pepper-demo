import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { NOT_FOUND_KEY } from "@/lib/pages";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";

export const metadata: Metadata = { title: { absolute: capturedPages[NOT_FOUND_KEY]?.title ?? "404 Not Found" } };

/** The store's own 404 page (live markup captured as reference/html/404.html), served with status 404. */
export default async function NotFound() {
  return <RawHtml html={await renderBody(NOT_FOUND_KEY)} />;
}
