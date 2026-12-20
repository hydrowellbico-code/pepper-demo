#!/usr/bin/env node
/** Re-encodes the heavy images of out/ in place (same path / extension) so the published site stays small. */
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const OUT = path.resolve(process.argv[2] || "out");
const MIN = Number(process.env.MIN_KB || 200) * 1024;
const MAX = Number(process.env.MAX_PX || 1800);
const MAX_REVIEWS = Number(process.env.MAX_REVIEW_PX || 1000);
const Q = Number(process.env.QUALITY || 78);
sharp.concurrency(1);
sharp.cache(false);
const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(jpe?g|png|webp)$/i.test(e.name) && fs.statSync(p).size > MIN) files.push(p);
  }
})(path.join(OUT, "cdn"));
let before = 0, after = 0;
for (const f of files) {
  const size = fs.statSync(f).size;
  try {
    const max = f.includes(`${path.sep}judgeme${path.sep}`) ? MAX_REVIEWS : MAX;
    const img = sharp(f, { failOn: "none" }).rotate().resize({ width: max, height: max * 2, fit: "inside", withoutEnlargement: true });
    const ext = path.extname(f).toLowerCase();
    const buf = ext === ".png" ? await img.png({ palette: true, quality: 80, effort: 7 }).toBuffer()
      : ext === ".webp" ? await img.webp({ quality: Q }).toBuffer()
      : await img.jpeg({ quality: Q, mozjpeg: true }).toBuffer();
    before += size;
    if (buf.length < size) { fs.writeFileSync(f, buf); after += buf.length; } else after += size;
  } catch (e) {
    console.error("skip", f, e.message);
  }
}
console.log(`${files.length} images: ${(before / 1048576).toFixed(0)} MB -> ${(after / 1048576).toFixed(0)} MB`);
