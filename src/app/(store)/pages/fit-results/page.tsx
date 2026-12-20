import type { Metadata } from "next";
import { RawHtml } from "@/components/RawHtml";
import { capturedPages } from "@/lib/sections";
import { renderBody } from "@/lib/shell";
import { fitResultsMain } from "@/lib/render/fit-results";

const SHELL = "pages__size-quiz-results";

export function generateMetadata(): Metadata {
  return { title: { absolute: capturedPages[SHELL].title } };
}

/** /pages/fit-results: size quiz results (src/lib/render/fit-results.ts) on the "Size Quiz Results" page shell. */
export default async function FitResultsPage({ searchParams }: PageProps<"/pages/fit-results">) {
  const sp = await searchParams;
  const params = new URLSearchParams(
    Object.entries(sp).flatMap(([k, v]) => (Array.isArray(v) ? v.map((x) => [k, x]) : v == null ? [] : [[k, v]])),
  );
  return <RawHtml html={await renderBody(SHELL, fitResultsMain(params))} />;
}
