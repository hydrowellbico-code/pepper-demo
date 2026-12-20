import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages, readSection } from "@/lib/sections";
import { renderBody } from "@/lib/shell";

const KEY = "pages__new-customer-welcome-offer";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages[KEY].title } };
}

type Embed = { html: string; errorHtml: string; successHtml: string; css: string };

/**
 * /pages/new-customer-welcome-offer: its Klaviyo app block (embedded form SY5eDm, filled client-side by the Klaviyo
 * runtime on live) gets the static rebuild of the rendered form (scripts/build_klaviyo_embed.py,
 * public/apps/klaviyo/embed.js: validation and success view, nothing sent).
 */
export default async function Page() {
  const embed = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), "src", "data", "apps", "klaviyo-embed-SY5eDm.json"), "utf8"),
  ) as Embed;
  const states = JSON.stringify({ errorHtml: embed.errorHtml, successHtml: embed.successHtml }).replace(/</g, "\u003c");
  const main = capturedPages[KEY].sections
    .map((s) => readSection(s.file))
    .join("")
    .replace(
      '<div class="klaviyo-form-SY5eDm"></div>',
      `<style>${embed.css}</style>${embed.html}` +
        `<script type="application/json" id="klaviyo-embed-data">${states}</script>` +
        '<script src="/apps/klaviyo/embed.js" defer></script>',
    );
  return <RawHtml html={await renderBody(KEY, main)} />;
}
