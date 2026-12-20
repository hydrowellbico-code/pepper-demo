import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { mainWithDigioh } from "@/lib/render/digioh";

const KEY = "pages__size-quiz-results";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages[KEY].title } };
}

/** /pages/size-quiz-results: captured page + the Digioh size quiz (src/lib/render/digioh.ts). */
export default async function Page() {
  return <RawHtml html={await renderBody(KEY, mainWithDigioh(KEY))} />;
}
