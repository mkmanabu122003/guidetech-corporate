// Add datePublished and dateModified to Article structured data under public/.
//
//   node scripts/article-dates.mjs
//
// Only Article blocks that have no datePublished yet are touched, so running it
// again changes nothing. The dates come from git history, not the build date:
//   datePublished: the first commit in which the page could be indexed (no
//                  noindex), at its public/ path or at the same path in the repo
//                  root (the site was published from the root until 2026-12-16).
//                  Draft versions that carried noindex do not count.
//   dateModified:  the last commit that changed the page under public/ when the
//                  script runs. Adding the dates is itself a commit, so a later
//                  run of sitemap-lastmod.mjs may give a newer <lastmod> than
//                  dateModified; that is expected for a structured-data-only edit.
// When you later edit an article's content, update its dateModified by hand.
// It needs full git history, not a shallow clone.

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

if (git("rev-parse", "--is-shallow-repository") === "true") {
  throw new Error("Shallow clone: dates would be wrong. Run `git fetch --unshallow` first.");
}

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s);

function show(commit, p) {
  try {
    return execFileSync("git", ["show", `${commit}:${p}`], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] });
  } catch {
    return null; // the file did not exist at this commit
  }
}

function firstIndexable(rel) {
  const dates = [];
  for (const p of [rel, rel.replace(/^public\//, "")]) {
    const log = git("log", "--reverse", "--format=%H %cs", "--", p).split("\n").filter(Boolean);
    for (const line of log) {
      const [commit, date] = line.split(" ");
      const html = show(commit, p);
      if (html && !/<meta[^>]+name="robots"[^>]+noindex/i.test(html)) {
        dates.push(date);
        break;
      }
    }
  }
  const valid = dates.filter(isDate).sort();
  if (!valid.length) throw new Error(`No indexable version of ${rel} in git history`);
  return valid[0];
}

function lastChanged(rel) {
  const d = git("log", "-1", "--format=%cs", "--", rel);
  if (!isDate(d)) throw new Error(`No commit date for ${rel} (uncommitted file?)`);
  return d;
}

const MARK = '"@type": "Article", ';
let changed = 0;

for (const file of walk("public")) {
  const html = fs.readFileSync(file, "utf8");
  if (!html.includes(MARK) || html.includes('"datePublished"')) continue;
  if (html.split(MARK).length !== 2) throw new Error(`${file}: expected one Article block`);

  const rel = path.relative(process.cwd(), file).split(path.sep).join("/");
  const published = firstIndexable(rel);
  const modified = lastChanged(rel);
  const next = html.replace(MARK, `${MARK}"datePublished": "${published}", "dateModified": "${modified < published ? published : modified}", `);

  // The structured data must still parse.
  for (const m of next.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(m[1]);

  fs.writeFileSync(file, next);
  changed += 1;
}

console.log(`${changed} articles dated from git history.`);
