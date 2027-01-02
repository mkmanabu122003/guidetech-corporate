// Checks for the site that is actually published: public/ and public/sitemap.xml.
//
//   node scripts/check-public.mjs
//
// scripts/check-site.mjs predates the move to public/ and still reads the
// legacy pages at the repo root, so nothing checked what search engines see.
// These rules cover what decides whether a page can be found and indexed:
//
//   1. every sitemap URL is served (not 404, not a forced redirect), is listed
//      once, is not noindex, and its canonical points back at itself
//   2. every indexable page has one title, a meta description and one canonical
//      on https://guidetech.jp, and is in the sitemap
//   3. no two indexable pages share a title
//   4. internal links resolve, and hreflang alternates on indexable pages
//      point at an indexable page
//   5. JSON-LD parses
//   6. a date shown on the page (<p class="dates">) matches the Article's
//      datePublished and dateModified, and every column article shows one
//   7. a visible breadcrumb trail (<div class="crumbs">) matches the page's
//      BreadcrumbList where it has one, and every column, service and
//      industry page has one
//
// Exits non-zero on any failure so CI blocks the change.

import fs from "node:fs";
import path from "node:path";

const root = path.join(process.cwd(), "public");
const base = "https://guidetech.jp";
const failures = [];
const notes = [];
const warnings = [];

// Findings already known and left for the site owner to decide, as
// { rule: ["exact detail", ...] }. They print as warnings on every run so they
// stay visible, but do not block a change. Remove an entry once the page is
// fixed; a stale entry is reported.
const KNOWN = { "breadcrumb-missing": ["column/line-bot-development/index.html: shows a trail, 0 BreadcrumbList(s)", "service/custom-software/index.html: shows a trail, 0 BreadcrumbList(s)"] };
const known = new Set(Object.entries(KNOWN).flatMap(([rule, list]) => list.map((d) => rule + "|" + d)));
const seenKnown = new Set();
const fail = (rule, detail) => {
  const key = rule + "|" + detail;
  if (known.has(key)) { seenKnown.add(key); warnings.push({ rule, detail }); }
  else failures.push({ rule, detail });
};

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(path.relative(root, full).split(path.sep).join("/"));
  }
  return out;
}

const files = new Set(walk(root));
const htmlFiles = [...files].filter((f) => f.endsWith(".html"));
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");

/* --- worker/redirects.txt: every rule is a 301 that wins over files ------- */
const redirects = [];
for (const line of fs.readFileSync("worker/redirects.txt", "utf8").split("\n")) {
  const [from, to] = line.trim().split(/\s+/);
  if (!from || from.startsWith("#") || !to) continue;
  redirects.push({ from, to, forced: true });
}
// The Worker matches a rule with or without the trailing slash.
const noSlash = (p) => (p.length > 1 ? p.replace(/\/$/, "") : p);
function redirectFor(urlPath) {
  for (const r of redirects) {
    if (r.from.endsWith("*") ? urlPath.startsWith(r.from.slice(0, -1)) : noSlash(urlPath) === noSlash(r.from)) {
      return r;
    }
  }
  return null;
}

/** The file served for a site path, or null. */
function fileFor(urlPath) {
  const rel = decodeURI(urlPath.split("#")[0].split("?")[0]).slice(1);
  const candidates = rel === "" || rel.endsWith("/")
    ? [rel + "index.html"]
    : [rel, rel + ".html", rel + "/index.html"];
  return candidates.find((c) => files.has(c)) || null;
}

/** Does a site path reach a page, either directly or through a redirect? */
function reachable(urlPath, hops = 0) {
  const clean = urlPath.split("#")[0].split("?")[0];
  const r = redirectFor(clean);
  if (r && (r.forced || !fileFor(clean))) {
    if (/^https?:/.test(r.to)) return true;
    return hops < 5 && reachable(r.to.replace(/:splat$/, ""), hops + 1);
  }
  return Boolean(fileFor(clean));
}

/** The site path a page is served at, matching how the sitemap writes it. */
function urlFor(file) {
  if (file === "index.html") return "/";
  if (file.endsWith("/index.html")) return "/" + file.slice(0, -"index.html".length);
  return "/" + file.slice(0, -".html".length);
}

/* --- read every page once ---------------------------------------------- */
// Attribute order differs between generators, so read tags attribute by attribute.
function attrs(tag) {
  const out = {};
  for (const m of tag.matchAll(/([a-zA-Z:-]+)\s*=\s*"([^"]*)"/g)) out[m[1].toLowerCase()] = m[2];
  return out;
}
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, "gi"))].map((m) => attrs(m[0]));

const pages = new Map();
for (const f of htmlFiles) {
  const html = read(f);
  const metas = tags(html, "meta");
  const links = tags(html, "link");
  const rels = (a) => (a.rel || "").toLowerCase().split(/\s+/);
  const robots = metas.filter((a) => (a.name || "").toLowerCase() === "robots").map((a) => a.content || "");
  const desc = metas.find((a) => (a.name || "").toLowerCase() === "description");
  pages.set(f, {
    html,
    noindex: robots.some((c) => /noindex/i.test(c)),
    canonicals: links.filter((a) => rels(a).includes("canonical")).map((a) => a.href),
    alternates: links.filter((a) => rels(a).includes("alternate") && a.hreflang).map((a) => a.href),
    // Only the head counts: an inline <svg><title> in the body is not a page title.
    titles: [...html.split(/<\/head>/i)[0].matchAll(/<title>([\s\S]*?)<\/title>/gi)].map((m) => m[1].trim()),
    desc: desc ? desc.content || "" : null
  });
}
const indexable = [...pages].filter(([f, p]) => !p.noindex && f !== "404.html");

/* --- 1. sitemap -------------------------------------------------------- */
const sitemapPaths = new Set();
if (!files.has("sitemap.xml")) fail("sitemap-missing", "public/sitemap.xml");
else {
  const locs = [...read("sitemap.xml").matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1].trim());
  for (const loc of locs) {
    if (!loc.startsWith(base + "/")) { fail("sitemap-foreign-url", loc); continue; }
    const u = loc.slice(base.length);
    if (sitemapPaths.has(u)) fail("sitemap-duplicate", u);
    sitemapPaths.add(u);
    if (u.endsWith(".html")) fail("sitemap-extension", u);
    const r = redirectFor(u);
    const file = fileFor(u);
    if (r && (r.forced || !file)) { fail("sitemap-redirected", `${u} -> ${r.to}`); continue; }
    if (!file) { fail("sitemap-not-found", u); continue; }
    // The Worker 301s /pricing to /pricing/ and /x.html to /x, so only the final URL is 200.
    if (u !== urlFor(file)) fail("sitemap-not-final-url", `${u} is served at ${urlFor(file)}`);
    const p = pages.get(file);
    if (!p) continue;
    if (p.noindex) fail("sitemap-noindex", u);
    if (p.canonicals.length === 1 && p.canonicals[0] !== loc) {
      fail("sitemap-canonical-mismatch", `${u} declares ${p.canonicals[0]}`);
    }
  }
  notes.push(`${locs.length} sitemap URLs checked`);
}

/* --- 2. head tags on indexable pages ------------------------------------ */
for (const [f, p] of indexable) {
  if (p.titles.length !== 1 || !p.titles[0]) fail("title", `${f} has ${p.titles.length} title(s)`);
  if (!p.desc || !p.desc.trim()) fail("description-missing", f);
  if (p.canonicals.length !== 1) { fail("canonical-count", `${f} has ${p.canonicals.length}`); continue; }
  const c = p.canonicals[0];
  if (!c.startsWith(base + "/")) { fail("canonical-foreign", `${f} -> ${c}`); continue; }
  const u = c.slice(base.length);
  if (u.endsWith(".html")) fail("canonical-extension", `${f} -> ${c}`);
  if (fileFor(u) !== f) fail("canonical-not-self", `${f} -> ${c}`);
  else if (u !== urlFor(f)) fail("canonical-not-final-url", `${f} -> ${c} (served at ${urlFor(f)})`);
  else if (!sitemapPaths.has(u)) fail("not-in-sitemap", u);
}
notes.push(`${indexable.length} indexable pages, ${pages.size - indexable.length} noindex or 404`);

/* --- 3. titles are unique among indexable pages ------------------------ */
const seenTitles = new Map();
for (const [f, p] of indexable) {
  const t = p.titles[0];
  if (!t) continue;
  if (seenTitles.has(t)) fail("duplicate-title", `${f} and ${seenTitles.get(t)}: ${t}`);
  else seenTitles.set(t, f);
}

/* --- 4. internal links and hreflang alternates resolve ----------------- */
let linkCount = 0;
for (const [f, p] of pages) {
  // Canonical and hreflang links are checked on their own below.
  const html = p.html
    .replace(/<script[\s\S]*?<\/script>/gi, "")
    .replace(/<link\b[^>]*\brel="(?:canonical|alternate)"[^>]*>/gi, "");
  for (const m of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    let v = m[1];
    if (v.startsWith(base + "/")) v = v.slice(base.length);
    if (!v.startsWith("/") || v.startsWith("//")) continue;
    linkCount += 1;
    if (!reachable(v)) fail("broken-link", `${f} -> ${m[1]}`);
  }
  // Search engines ignore hreflang on a noindex page, so only indexable pages count.
  if (p.noindex) continue;
  for (const href of p.alternates) {
    if (!href.startsWith(base + "/")) { fail("hreflang-foreign", `${f} -> ${href}`); continue; }
    const u = href.slice(base.length);
    const r = redirectFor(u);
    const target = fileFor(u);
    if (r && (r.forced || !target)) fail("hreflang-redirected", `${f} -> ${href}`);
    else if (!target) fail("hreflang-not-found", `${f} -> ${href}`);
    else if (u !== urlFor(target)) fail("hreflang-not-final-url", `${f} -> ${href} (served at ${urlFor(target)})`);
    else if (pages.get(target)?.noindex) fail("hreflang-noindex", `${f} -> ${href}`);
  }
}
notes.push(`${linkCount} internal links checked`);

/* --- 5. JSON-LD parses ------------------------------------------------- */
let ldCount = 0;
for (const [f, p] of pages) {
  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    ldCount += 1;
    try { JSON.parse(m[1]); } catch (e) { fail("invalid-json-ld", `${f}: ${e.message}`); }
  }
}
notes.push(`${ldCount} JSON-LD blocks parsed`);

/* --- 6. visible article dates match the structured data --------------- */
let datedCount = 0;
for (const [f, p] of pages) {
  // Read the dates from the parsed JSON-LD, so key order does not matter.
  let ld = null;
  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { continue; } // reported by rule 5
    const items = [data].flat().flatMap((d) => (d && d["@graph"] ? d["@graph"] : [d]));
    const a = items.find((d) => d && d["@type"] === "Article" && d.datePublished);
    if (a) { ld = [null, a.datePublished, a.dateModified || a.datePublished]; break; }
  }
  const shown = p.html.match(/<p class="dates">([\s\S]*?)<\/p>/);
  if (!shown) {
    // scripts/article-visible-dates.mjs adds the line to column articles.
    if (ld && f.startsWith("column/") && !p.noindex) fail("article-date-not-shown", f);
    continue;
  }
  if (!ld) { fail("article-date-without-structured-data", f); continue; }
  datedCount += 1;
  const shownTimes = [...shown[1].matchAll(/<time datetime="([^"]+)">([^<]*)<\/time>/g)];
  const times = shownTimes.map((m) => m[1]);
  // The text a reader sees must say the same date as the datetime attribute.
  for (const [, iso, text] of shownTimes) {
    const [y, mo, d] = iso.split("-").map(Number);
    if (text !== `${y}年${mo}月${d}日`) fail("article-date-text-mismatch", `${f}: datetime ${iso}, text ${text}`);
  }
  const [published, modified] = ld.slice(1);
  const expected = modified > published ? [published, modified] : [published];
  if (times.join(" ") !== expected.join(" ")) {
    fail("article-date-mismatch", `${f}: shows ${times.join(" / ") || "none"}, structured data ${expected.join(" / ")}`);
  }
}
notes.push(`${datedCount} visible article dates match their structured data`);

/* --- 7. breadcrumb trails match the structured data ------------------- */
const plain = (html) => html.replace(/<[^>]*>/g, "")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").trim();
// Same list as scripts/breadcrumbs.mjs, which adds the list to these pages.
const TRAIL_SECTIONS = ["column", "service", "industry", "en/services", "en/industries", "es/servicios", "es/sectores"];
let trailCount = 0;
for (const [f, p] of pages) {
  const lists = [];
  for (const m of p.html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    let data;
    try { data = JSON.parse(m[1]); } catch { continue; } // reported by rule 5
    const items = [data].flat().flatMap((d) => (d && d["@graph"] ? d["@graph"] : [d]));
    const context = [data].flat()[0]?.["@context"];
    lists.push(...items.filter((d) => d && d["@type"] === "BreadcrumbList").map((d) => ({ context, ...d })));
  }
  const shown = p.html.match(/<div class="crumbs">([\s\S]*?)<\/div>/);
  if (TRAIL_SECTIONS.some((s) => f.startsWith(s + "/")) && !p.noindex && (!shown || lists.length !== 1)) {
    fail("breadcrumb-missing", `${f}: ${shown ? "shows" : "does not show"} a trail, ${lists.length} BreadcrumbList(s)`);
    continue;
  }
  if (!shown || !lists.length) continue;
  trailCount += 1;
  const links = [...shown[1].matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)];
  const current = plain(shown[1].slice(shown[1].lastIndexOf("</a>") + 4)).replace(/^\/\s*/, "");
  const expected = [...links.map((m) => [plain(m[2]), base + m[1]]), [current, base + urlFor(f)]];
  const show = (rows) => rows.map(([name, item]) => `${name} <${item}>`).join(" / ");
  const heading = p.html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);
  if (f.startsWith("column/") && (!heading || plain(heading[1]) !== current)) {
    fail("breadcrumb-heading", `${f}: trail ends with "${current}"`);
  }
  for (const list of lists) {
    const got = (list.itemListElement || []).map((i) => [i.name, i.item]);
    const wellFormed = /^https?:\/\/schema\.org\/?$/.test(list.context || "")
      && (list.itemListElement || []).every((i, n) => i["@type"] === "ListItem" && i.position === n + 1);
    if (!wellFormed) fail("breadcrumb-structure", `${f}: needs the schema.org @context and ListItem positions 1, 2, 3...`);
    if (JSON.stringify(got) !== JSON.stringify(expected)) {
      fail("breadcrumb-mismatch", `${f}: shows ${show(expected)}, structured data ${show(got)}`);
    }
  }
}
notes.push(`${trailCount} breadcrumb trails match their structured data`);

/* ---------------------------------------------------------------------- */

for (const key of known) {
  if (!seenKnown.has(key)) failures.push({ rule: "stale-known-entry", detail: key.replace("|", ": ") });
}

const grouped = new Map();
for (const { rule, detail } of failures) {
  if (!grouped.has(rule)) grouped.set(rule, []);
  grouped.get(rule).push(detail);
}

console.log(`Checked ${pages.size} pages under public/.`);
for (const n of notes) console.log(`  ${n}`);
if (warnings.length) {
  console.log(`\n${warnings.length} known finding(s), not blocking:`);
  for (const { rule, detail } of warnings) console.log(`  ${rule}: ${detail}`);
}

if (!failures.length) {
  console.log("\nAll checks passed.");
  process.exit(0);
}

console.error(`\n${failures.length} failure(s):\n`);
for (const [rule, details] of grouped) {
  console.error(`  ${rule} (${details.length})`);
  for (const d of details.slice(0, 10)) console.error(`     ${d}`);
  if (details.length > 10) console.error(`     ...and ${details.length - 10} more`);
}
process.exit(1);
