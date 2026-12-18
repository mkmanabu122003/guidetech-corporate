// Add <lastmod> to public/sitemap.xml from git history.
//
//   node scripts/sitemap-lastmod.mjs
//
// Each URL gets the date of the last commit that changed the HTML file serving
// it, so the value only moves when the page itself changes. Google uses lastmod
// only while it stays accurate, so do not set it to the build date. Run this
// after committing page edits under public/, then commit the sitemap.
//
// The URL list and its order are kept as they are; only lastmod is written.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const root = path.join(process.cwd(), "public");
const file = path.join(root, "sitemap.xml");
const site = "https://guidetech.jp";

if (execFileSync("git", ["rev-parse", "--is-shallow-repository"], { encoding: "utf8" }).trim() === "true") {
  throw new Error("Shallow clone: every page would get the same date. Run `git fetch --unshallow` first.");
}

const xml = fs.readFileSync(file, "utf8");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!urls.length) throw new Error("No <loc> entries in public/sitemap.xml");

function servingFile(url) {
  const rel = url.slice(site.length).split("#")[0].split("?")[0].replace(/^\//, "");
  const candidates = rel === "" || rel.endsWith("/")
    ? [rel + "index.html"]
    : [rel + ".html", rel + "/index.html", rel];
  const hit = candidates.find((c) => fs.existsSync(path.join(root, c)) && fs.statSync(path.join(root, c)).isFile());
  if (!hit) throw new Error(`No file serves ${url}`);
  return path.join("public", hit);
}

function lastCommitDate(rel) {
  const out = execFileSync("git", ["log", "-1", "--format=%cs", "--", rel], { encoding: "utf8" }).trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(out)) throw new Error(`No commit date for ${rel} (shallow clone or uncommitted file?)`);
  return out;
}

const entries = urls.map((url) => `<url><loc>${url}</loc><lastmod>${lastCommitDate(servingFile(url))}</lastmod></url>`);
fs.writeFileSync(file, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries.join("\n")}\n</urlset>\n`);
console.log(`${entries.length} sitemap URLs dated from git history.`);
