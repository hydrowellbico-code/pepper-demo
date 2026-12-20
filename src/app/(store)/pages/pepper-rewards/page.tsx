import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { rewardsMain } from "@/lib/render/rewards";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages["pages__pepper-rewards"].title } };
}

/** /pages/pepper-rewards: the Rivo loyalty page as the live app renders it (src/lib/render/rewards.ts). */
export default async function PepperRewardsPage() {
  return <RawHtml html={await renderBody("pages__pepper-rewards", rewardsMain())} />;
}
