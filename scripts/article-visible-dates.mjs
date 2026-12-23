// Show each column article's published and updated dates on the page.
//
//   node scripts/article-visible-dates.mjs
//
// The column articles (public/column/*/) carry datePublished and dateModified in
// their Article structured data (scripts/article-dates.mjs), but readers and
// search engines saw no date on the page itself. This adds one line under the
// lede, built from the structured data so the two cannot disagree:
//
//   <p class="dates">公開日 <time datetime="2026-12-14">2026年12月14日</time>
//     ／ 更新日 <time datetime="2026-12-16">2026年12月16日</time></p>
//
// The 更新日 part is left out when the article has not changed since it was
// published. Pages that already have the line are skipped, so running it again
// changes nothing. If you later change an article's dateModified, edit the line
// too; scripts/check-public.mjs fails when they differ.

import fs from "node:fs";
import path from "node:path";

const ARTICLE = /"@type": "Article", "datePublished": "(\d{4}-\d{2}-\d{2})", "dateModified": "(\d{4}-\d{2}-\d{2})"/;
// The intro template: breadcrumbs, then <h1>, then one lede paragraph.
const LEDE = /(<div class="intro"><div class="wrap"><div class="crumbs">[\s\S]*?<\/div><h1>[\s\S]*?<\/h1><p>[\s\S]*?<\/p>)(<\/div><\/div>)/;

const ja = (d) => {
  const [y, m, day] = d.split("-").map(Number);
  return `${y}年${m}月${day}日`;
};
const line = (published, modified) =>
  `<p class="dates">公開日 <time datetime="${published}">${ja(published)}</time>` +
  (modified > published ? ` ／ 更新日 <time datetime="${modified}">${ja(modified)}</time>` : "") +
  `</p>`;

const dir = path.join("public", "column");
let changed = 0;

for (const slug of fs.readdirSync(dir)) {
  const file = path.join(dir, slug, "index.html");
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, "utf8");
  if (html.includes('class="dates"')) continue;
  const m = html.match(ARTICLE);
  if (!m) continue; // not an article (e.g. the column index)
  if (!/<html lang="ja"/.test(html)) throw new Error(`${file}: only Japanese pages are handled`);
  if (!LEDE.test(html)) throw new Error(`${file}: intro template not found`);
  const [, published, modified] = m;
  fs.writeFileSync(file, html.replace(LEDE, `$1${line(published, modified)}$2`));
  changed += 1;
}

console.log(`${changed} column articles now show their dates.`);
