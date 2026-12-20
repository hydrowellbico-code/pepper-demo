import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages, readSection } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import rendered from "@/data/apps/refer-a-friend.json";

const KEY = "pages__refer-a-friend";
const REFERRAL = "template--28192966180947__rivo_referral_DN4qk9";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages[KEY].title } };
}

/**
 * /pages/refer-a-friend: the Rivo referral section (filled client-side by Rivo on live, its campaign form written into
 * an about:blank iframe) as the live page renders it (scripts/build_refer_a_friend.py; same rendition at 1440 and 390).
 */
export default async function ReferAFriendPage() {
  const data = rendered as { desktop: string; mobile: string };
  const main = capturedPages[KEY].sections
    .map((s) => (s.id === REFERRAL || s.id === `shopify-section-${REFERRAL}` ? data.desktop : readSection(s.file)))
    .join("");
  return <RawHtml html={await renderBody(KEY, main)} />;
}
