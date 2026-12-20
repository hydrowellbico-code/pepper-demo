import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages, readSection } from "@/lib/sections";
import { renderBody } from "@/lib/shell";

const KEY = "pages__data-subject-access-request-form";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages[KEY].title } };
}

/**
 * /pages/data-subject-access-request-form: the Osano DSAR form iframe points at the local copy of the form app
 * (public/apps/osano-dsar, scripts/build_osano_dsar.py): same app, English answers recorded from the live API,
 * nothing sent on submit. The page's own resize listener accepts the iframe's height messages from this origin.
 */
export default async function DsarPage() {
  const main = capturedPages[KEY].sections
    .map((s) => readSection(s.file))
    .join("")
    .replace(/https:\/\/my\.datasubject\.com\/16CW1TSjxMzg63J17\/12673/g, "/apps/osano-dsar/16CW1TSjxMzg63J17/12673.html")
    .replace(/e\.origin === "https:\/\/my\.datasubject\.com"/g, "e.origin === w.location.origin");
  return <RawHtml html={await renderBody(KEY, main)} />;
}
