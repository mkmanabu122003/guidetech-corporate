// Link each column article to related columns and to one service or industry page.
//
//   node scripts/column-related.mjs
//
// The first 24 column articles (public/column/*/) linked only to a demo and the
// contact form, so each was reachable from the column index and one service or
// industry page. This adds, at the end of every article:
//
//   <h2>関連コラム</h2><ul><li><a href="/column/…/">見出し</a></li>…</ul>
//   <p>関連ページ：<a href="/service/…/">ページ名</a></p>
//
// Link text is the target page's own <h1> (columns) or the part of its <title> before "｜" (service
// and industry pages), so it always matches the page it opens. The block is rewritten on every run: change
// the map below, or a heading, and run it again. dateModified is left alone,
// because the article text itself does not change.
// It stops if an article is missing from the map or is linked from fewer than
// two other columns.

import fs from "node:fs";
import path from "node:path";

// slug: [two or three related columns, most relevant first], service or industry page
const RELATED = {
  "ai-agent-cost": [["human-review-ai", "independent-ai-consultant", "chatgpt-internal-system"], "service/ai-agents"],
  "ai-introduction-cost": [["ai-pilot", "ai-agent-cost", "small-system-budget"], "service/ai-integration"],
  "ai-pilot": [["ai-introduction-cost", "small-business-ai-use", "chatgpt-claude-business", "human-review-ai"], "service/ai-integration"],
  "automation-outsourcing-cost": [["small-system-budget", "gas-outsourcing", "back-office-workflow"], "service/workflow-automation"],
  "back-office-workflow": [["invoice-automation", "automation-outsourcing-cost", "notion-api-workflow"], "service/workflow-automation"],
  "chatgpt-claude-business": [["ai-pilot", "chatgpt-internal-system", "small-business-ai-use"], "service/ai-integration"],
  "chatgpt-internal-system": [["chatgpt-claude-business", "human-review-ai", "ai-agent-cost"], "service/ai-agents"],
  "editorial": [["seo-leads", "renewal", "website-change-alerts"], "industry/professional"],
  "email-draft-review": [["human-review-ai", "sheets-ai-classification", "line-ai-handoff"], "service/workflow-automation"],
  "excel-automation": [["invoice-automation", "gas-outsourcing", "sales-list-workflow"], "service/data-analytics"],
  "gas-outsourcing": [["sheets-ai-classification", "excel-automation", "automation-outsourcing-cost"], "service/custom-software"],
  "human-review-ai": [["email-draft-review", "ai-agent-cost", "ai-pilot"], "service/ai-agents"],
  "independent-ai-consultant": [["ai-introduction-cost", "ai-pilot", "ai-agent-cost"], "service/ai-integration"],
  "invoice-automation": [["solo-business-automation", "excel-automation", "back-office-workflow"], "service/system-integration"],
  "line-ai-handoff": [["line-bot-development", "email-draft-review", "human-review-ai"], "service/ai-agents"],
  "line-bot-development": [["line-ai-handoff", "small-system-budget", "notion-api-workflow"], "service/custom-software"],
  "notion-api-workflow": [["sheets-ai-classification", "website-change-alerts", "back-office-workflow"], "service/system-integration"],
  "renewal": [["seo-leads", "editorial"], "service/data-analytics"],
  "sales-list-workflow": [["small-business-ai-use", "excel-automation", "seo-leads"], "service/data-analytics"],
  "seo-leads": [["renewal", "editorial", "sales-list-workflow"], "service/data-analytics"],
  "sheets-ai-classification": [["gas-outsourcing", "email-draft-review", "notion-api-workflow"], "service/data-analytics"],
  "small-business-ai-use": [["ai-introduction-cost", "ai-pilot", "solo-business-automation"], "service/ai-integration"],
  "small-system-budget": [["automation-outsourcing-cost", "line-bot-development", "independent-ai-consultant"], "service/custom-software"],
  "solo-business-automation": [["invoice-automation", "small-business-ai-use", "automation-outsourcing-cost"], "service/workflow-automation"],
  "website-change-alerts": [["notion-api-workflow", "gas-outsourcing", "editorial"], "service/system-integration"],
};
const MIN_INBOUND = 2;

const file = (section, slug) => path.join("public", section, slug, "index.html");
const page = (section, slug) => {
  const f = file(section, slug);
  if (!fs.existsSync(f)) throw new Error(`${f}: not found`);
  return fs.readFileSync(f, "utf8");
};
const first = (html, re, where) => {
  const m = html.match(re);
  if (!m) throw new Error(`${where}: ${re} not found`);
  return m[1];
};

const dir = path.join("public", "column");
const slugs = fs.readdirSync(dir).filter((s) => fs.existsSync(file("column", s)));
for (const s of slugs) if (!RELATED[s]) throw new Error(`${s}: add it to RELATED`);
for (const s of Object.keys(RELATED)) if (!slugs.includes(s)) throw new Error(`${s}: in RELATED but not in ${dir}`);

const inbound = {};
for (const [slug, [columns]] of Object.entries(RELATED)) {
  if (columns.includes(slug)) throw new Error(`${slug}: links to itself`);
  if (new Set(columns).size !== columns.length) throw new Error(`${slug}: duplicate link`);
  for (const c of columns) inbound[c] = (inbound[c] || 0) + 1;
}
for (const s of slugs) {
  if ((inbound[s] || 0) < MIN_INBOUND) throw new Error(`${s}: linked from ${inbound[s] || 0} columns, needs ${MIN_INBOUND}`);
}

// The article body ends with one demo link; the block goes right after it.
const END = /(<p>執筆　GuideTech<\/p><a class="morelink" href="[^"]+">[^<]*<\/a>)(?:<h2>関連コラム<\/h2><ul>(?:<li><a href="[^"]+">[^<]*<\/a><\/li>)+<\/ul><p>関連ページ：<a href="[^"]+">[^<]*<\/a><\/p>)?(<\/div><section class="end">)/;

let changed = 0;
for (const slug of slugs) {
  const [columns, target] = RELATED[slug];
  const items = columns
    .map((c) => `<li><a href="/column/${c}/">${first(page("column", c), /<h1>([^<]+)<\/h1>/, c)}</a></li>`)
    .join("");
  const name = first(page(...target.split("/")), /<title>([^<|]+?) \| GuideTech<\/title>/, target).split("｜")[0];
  const block = `<h2>関連コラム</h2><ul>${items}</ul><p>関連ページ：<a href="/${target}/">${name}</a></p>`;
  const html = page("column", slug);
  if (!END.test(html)) throw new Error(`${slug}: end of article not found`);
  const next = html.replace(END, (_, before, after) => before + block + after);
  if (next !== html) {
    fs.writeFileSync(file("column", slug), next);
    changed += 1;
  }
}

console.log(`${changed} of ${slugs.length} column articles updated.`);
