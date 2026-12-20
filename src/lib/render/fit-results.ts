import "server-only";
import fs from "node:fs";
import path from "node:path";

/**
 * CONTENT: /pages/fit-results?size=&lettersize=&sistersize=&top_rec=&other_rec= — where the size quiz redirects. On
 * live the theme section renders it server-side from the URL params; the clone assembles the same markup from the
 * live answers captured for every product the quiz can recommend (scripts/build_fit_results.py).
 */
type FitData = { template: string; top: Record<string, string>; other: Record<string, string> };
let cached: FitData | null = null;
const data = (): FitData =>
  (cached ??= JSON.parse(fs.readFileSync(path.join(process.cwd(), "src", "data", "listing", "fit-results.json"), "utf8")) as FitData);

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function fitResultsMain(sp: URLSearchParams): string {
  const { template, top, other } = data();
  const others = (sp.get("other_rec") ?? "").split(",").map((h) => h.trim()).filter(Boolean);
  return template
    .replace("<h1><b>34A</b></h1>", `<h1><b>${esc(sp.get("size") ?? "")}</b></h1>`)
    .replace("<span>32B, 36AA</span>", `<span>${esc(sp.get("sistersize") ?? "")}</span>`)
    .replace("<span>S</span>", `<span>${esc(sp.get("lettersize") ?? "")}</span>`)
    .replace("{{TOP}}", top[sp.get("top_rec") ?? ""] ?? "")
    .replace("{{OTHERS}}", others.map((h) => other[h] ?? "").join(""));
}
