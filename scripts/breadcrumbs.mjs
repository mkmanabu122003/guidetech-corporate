// Describe each page's visible breadcrumb trail as structured data.
//
//   node scripts/breadcrumbs.mjs
//
// Column articles and the service and industry pages show a trail under the header:
//
//   <div class="crumbs"><a href="/">ホーム</a> / <a href="/service/">サービス</a> / Title</div>
//
// but, unlike the articles under /insights/, had no BreadcrumbList. This adds
// one JSON-LD block after the page's Article or WebPage block, read from the
// visible trail so the two say the same thing. Running it again rewrites the
// block, so rerun it after changing a trail or adding a page in these sections;
// scripts/check-public.mjs fails when they differ or the block is missing.

import fs from "node:fs";
import path from "node:path";

const site = "https://guidetech.jp";
const CRUMBS = /<div class="crumbs">([\s\S]*?)<\/div>/g;
const CANONICAL = /<link\b[^>]*\brel="canonical"[^>]*>/g;
const LD = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'" };
const text = (html, file) => html.replace(/<[^>]*>/g, "").replace(/&([^;\s]+);/g, (all, name) => {
  if (!(name in ENTITIES)) throw new Error(`${file}: unhandled entity ${all}`);
  return ENTITIES[name];
}).trim();

const only = (matches, what, file) => {
  if (matches.length !== 1) throw new Error(`${file}: expected one ${what}, found ${matches.length}`);
  return matches[0];
};

// Sections whose pages all show a trail; check-public.mjs keeps the same list.
const SECTIONS = ["column", "service", "industry", "en/services", "en/industries", "es/servicios", "es/sectores"];

let changed = 0;
let total = 0;

const pages = SECTIONS.flatMap((section) => {
  const dir = path.join("public", section);
  return ["", ...fs.readdirSync(dir).sort()].map((slug) => path.join(dir, slug, "index.html"));
}).filter((file) => fs.existsSync(file));

for (const file of pages) {
  const column = file.startsWith(path.join("public", "column"));
  const html = fs.readFileSync(file, "utf8");

  const blocks = [...html.matchAll(LD)].map((m) => ({ raw: m[0], type: JSON.parse(m[1])["@type"] }));
  const type = column ? "Article" : "WebPage";
  const main = only(blocks.filter((b) => b.type === type), `${type} block`, file);
  const old = blocks.filter((b) => b.type === "BreadcrumbList");
  if (old.length > 1) throw new Error(`${file}: ${old.length} BreadcrumbList blocks`);

  const trail = only([...html.matchAll(CRUMBS)], "breadcrumb trail", file)[1];
  const canonical = only([...html.matchAll(CANONICAL)], "canonical", file)[0].match(/\bhref="([^"]+)"/)[1];

  const links = [...trail.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"[^>]*>([\s\S]*?)<\/a>/g)];
  const current = text(trail.slice(trail.lastIndexOf("</a>") + "</a>".length), file).replace(/^\/\s*/, "");
  if (links.length < 1 || !current) throw new Error(`${file}: breadcrumb template not found`);
  if (links.length !== (trail.match(/<a\b/g) || []).length) throw new Error(`${file}: breadcrumb links must be site paths ("/...")`);
  if (column) { // a column's trail ends with its full heading; service pages use a short name
    const heading = text(only([...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)], "h1", file)[1], file);
    if (current !== heading) throw new Error(`${file}: trail ends with "${current}", heading is "${heading}"`);
  }

  const items = [
    ...links.map((m) => ({ name: text(m[2], file), item: site + m[1] })),
    { name: current, item: canonical }
  ];
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((i, n) => ({ "@type": "ListItem", position: n + 1, ...i }))
  };
  const block = `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;

  const without = old.length ? html.replace(old[0].raw, () => "") : html;
  const next = without.replace(main.raw, () => main.raw + block);
  total += 1;
  if (next === html) continue;
  fs.writeFileSync(file, next);
  changed += 1;
}

console.log(`${total} pages have breadcrumb structured data (${changed} changed).`);
