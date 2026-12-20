import fs from "node:fs";
import path from "node:path";
import type { NextRequest } from "next/server";

/**
 * Local answers of the Judge.me review widget (public/js/pepper-apps.js renders it like the app's own runtime):
 * GET /api/apps/judgeme/<product id>?page=N&sort_by=<key>&filter_rating=<1-5>&search=<text>
 *   -> { summary, totalPages, page, reviews }
 * Reviews come from the live widget API, captured per review group (scripts/product-cart/capture_judgeme.py every
 * page in the default order, capture_judgeme_sorts.py the relevance order + the extra sets of the groups above the
 * API cap -> build_app_data.py). Sorting / filtering follows the rules checked against live answers
 * (reference/judgeme-sorts/10339013886035_*.json): "<key>, then newest first"; at most 1000 results (200 pages of 5)
 * like the API.
 */
const DIR = path.join(process.cwd(), "src", "data", "apps", "judgeme");
const PER_PAGE = 5;
const MAX_RESULTS = 1000;

type Review = {
  uuid: string;
  title: string;
  body: string;
  rating: number;
  created: string;
  pictures: unknown[];
  video?: boolean;
};
type Data = {
  summary: Record<string, unknown>;
  reviews?: Review[];
  relevant?: number[];
  helpful?: number[];
  totalPages: number;
  group?: string | null;
};

const cache = new Map<string, { mtime: number; data: Data }>();
const read = (id: string): Data | null => {
  const file = path.join(DIR, `${id}.json`);
  if (!/^\d+$/.test(id) || !fs.existsSync(file)) return null;
  const mtime = fs.statSync(file).mtimeMs;
  const hit = cache.get(id);
  if (hit?.mtime === mtime) return hit.data;
  const data = JSON.parse(fs.readFileSync(file, "utf8")) as Data;
  cache.set(id, { mtime, data });
  return data;
};

const newest = (a: Review, b: Review) => (a.created < b.created ? 1 : a.created > b.created ? -1 : 0);
const first = (pick: (r: Review) => boolean) => (a: Review, b: Review) => Number(pick(b)) - Number(pick(a)) || newest(a, b);
const byRank = (ranks: Map<Review, number>) => (a: Review, b: Review) =>
  (ranks.get(a) ?? Infinity) - (ranks.get(b) ?? Infinity) || newest(a, b);
const text = (r: Review) =>
  `${r.title} ${r.body}`
    .replace(/<[^>]+>/g, " ")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .toLowerCase();

function ordered(source: Data, sort: string): Review[] {
  const all = source.reviews ?? [];
  const rank = (list?: number[]) => new Map(list?.map((index, position) => [all[index], position] as const));
  const sorted = [...all];
  switch (sort) {
    case "created_at":
      return sorted.sort(newest);
    case "lowest_rating":
      return sorted.sort((a, b) => a.rating - b.rating || newest(a, b));
    case "with_pictures":
      return sorted.filter((r) => r.pictures.length || r.video).sort(newest);
    case "pictures_first":
      return sorted.sort(first((r) => r.pictures.length > 0));
    case "videos_first":
      return sorted.sort(first((r) => Boolean(r.video)));
    case "most_helpful":
      return sorted.sort(byRank(rank(source.helpful)));
    case "most_relevant":
      return sorted.sort(byRank(rank(source.relevant)));
    default:
      return sorted.sort((a, b) => b.rating - a.rating || newest(a, b));
  }
}

export async function GET(request: NextRequest, { params }: RouteContext<"/api/apps/judgeme/[id]">) {
  const { id } = await params;
  const data = read(id);
  if (!data) return Response.json({ error: "not found" }, { status: 404 });
  const query = request.nextUrl.searchParams;
  // a grouped product shows the reviews of its whole group, kept with the group's first product
  const source = (data.group ? read(data.group) : null) ?? data;
  let list = ordered(source, query.get("sort_by") || "highest_rating");
  const rating = Number(query.get("filter_rating"));
  if (rating >= 1 && rating <= 5) list = list.filter((r) => r.rating === rating);
  const search = (query.get("search") || "").trim().toLowerCase();
  if (search) list = list.filter((r) => text(r).includes(search));
  list = list.slice(0, MAX_RESULTS);
  const totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
  const page = Math.min(Math.max(1, Number(query.get("page")) || 1), totalPages);
  return Response.json(
    { summary: data.summary, totalPages, page, reviews: list.slice((page - 1) * PER_PAGE, page * PER_PAGE) },
    { headers: { "cache-control": "no-store" } },
  );
}
