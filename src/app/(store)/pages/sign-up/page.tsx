import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages, readSection } from "@/lib/sections";
import { renderBody } from "@/lib/shell";

const KEY = "pages__sign-up";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages[KEY].title } };
}

/**
 * /pages/sign-up: the Social Snowball affiliate form iframe points at the local copy of the form
 * (public/apps/socialsnowball, scripts/build_socialsnowball.py): same markup and styles, nothing sent on submit.
 */
export default async function SignUpPage() {
  const main = capturedPages[KEY].sections
    .map((s) => readSection(s.file))
    .join("")
    .replace(
      /https:\/\/api\.socialsnowball\.io\/register-form\/16289\/8211f47b-2516-4846-aa02-756110f8cf1f/g,
      "/apps/socialsnowball/register.html",
    )
    // the page's resize listener reads the iframe origin from its src: resolve the (now relative) src
    .replace('new URL(e.getAttribute("src")).origin', 'new URL(e.getAttribute("src"),location.href).origin');
  return <RawHtml html={await renderBody(KEY, main)} />;
}
