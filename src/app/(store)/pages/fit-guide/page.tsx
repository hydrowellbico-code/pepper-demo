import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { mainWithDigioh } from "@/lib/render/digioh";

const KEY = "pages__fit-guide";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages[KEY].title } };
}

/** /pages/fit-guide: captured page + the Digioh embed, which shows its "FIT GUIDE PAGE Size Quiz" box (src/lib/render/digioh.ts). */
export default async function Page() {
  return <RawHtml html={await renderBody(KEY, mainWithDigioh(KEY))} />;
}
