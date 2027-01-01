// node --test worker/site.test.mjs
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { test } from "node:test";
import { retryFailed } from "./forms.mjs";
import { createWorker, parseRedirects } from "./site.mjs";

const SITE = "https://guidetech.jp";
const redirectsText = readFileSync("worker/redirects.txt", "utf8");
const worker = createWorker(redirectsText);

/** Public files the way Workers static assets serves them (auto-trailing-slash). */
function assets(request) {
  const path = new URL(request.url).pathname;
  const file = (p) => existsSync(`public${p}`);
  const to = (Location) => new Response(null, { status: 307, headers: { Location } });
  if (path.endsWith("/index.html")) return to(path.slice(0, -10));
  if (path.endsWith(".html") && file(path)) return to(path.slice(0, -5));
  if (path.endsWith("/")) {
    if (file(`${path}index.html`)) return new Response("page");
    if (file(`${path.slice(0, -1)}.html`)) return to(path.slice(0, -1));
  } else {
    if (file(`${path}.html`)) return new Response("page");
    if (file(`${path}/index.html`)) return to(`${path}/`);
    if (file(path)) return new Response("file");
  }
  return new Response("404", { status: 404 });
}

function setup({ dbFails, mailFails, limited } = {}) {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("migrations/0001_inquiries.sql", "utf8"));
  const mails = [];
  const state = { mailFails };
  const env = {
    NOTIFY_TO: "owner@example.com",
    NOTIFY_FROM: "noreply@example.com",
    ASSETS: { fetch: async (r) => assets(r) },
    FORM_LIMITER: { limit: async () => ({ success: !limited }) },
    EMAIL: {
      send: async (m) => {
        if (state.mailFails) throw Object.assign(new Error("x"), { code: "E_DELIVERY_FAILED" });
        mails.push(m);
      },
    },
    DB: {
      prepare: (sql) => ({
        bind: (...v) => ({
          run: async () => {
            if (dbFails) throw new Error("down");
            db.prepare(sql).run(...v);
          },
          all: async () => ({ results: db.prepare(sql).all(...v) }),
        }),
      }),
    },
  };
  const pending = [];
  const call = async (path, init) => {
    const res = await worker.fetch(new Request(new URL(path, SITE), init), env, { waitUntil: (p) => pending.push(p) });
    await Promise.all(pending);
    return res;
  };
  const post = (fields, path = "/", origin = SITE) =>
    call(path, { method: "POST", body: new URLSearchParams(fields), headers: { Origin: origin } });
  return { env, state, mails, call, post, rows: () => db.prepare("SELECT * FROM inquiries ORDER BY rowid").all() };
}

const contact = { "form-name": "guidetech-contact", "bot-field": "", name: "Jane", email: "jane@example.com", company: "Acme", topic: "en / general", message: "line 1\nline 2" };
const partner = { "form-name": "japan-partner-contact", "bot-field": "", organization: "Acme", website: "https://example.com", name: "José", email: "jose@example.com", inquiry_type: "Localization", project_size: "5k-25k", timeline: "Now", message: "Hola" };

test("every redirect rule ends at a live page in one hop, with and without the slash", async () => {
  const { call } = setup();
  for (const [from, to] of parseRedirects(redirectsText)) {
    for (const path of [from, `${from}/`]) {
      if (path === to) continue;
      const res = await call(`${path}?utm_source=x`);
      assert.equal(res.status, 301, path);
      const location = new URL(res.headers.get("Location"));
      assert.equal(location.search, "?utm_source=x", path);
      const final = await call(location.pathname);
      assert.equal(final.status, 200, `${path} -> ${location.pathname}`);
    }
  }
});

test("every sitemap URL is served directly", async () => {
  const { call } = setup();
  const urls = [...readFileSync("public/sitemap.xml", "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.ok(urls.length > 100);
  for (const url of urls) assert.equal((await call(new URL(url).pathname)).status, 200, url);
});

test("host, scheme, slash and legacy path are fixed in one redirect", async () => {
  const { call } = setup();
  const to = async (url) => (await call(url)).headers.get("Location");
  assert.equal(await to("http://www.guidetech.jp/pricing?a=1"), `${SITE}/pricing/?a=1`);
  assert.equal(await to("https://www.guidetech.jp/japan-partner/en/pricing.html"), `${SITE}/japan-partner/en/pricing`);
  assert.equal(await to("/japan-localization/en/pricing"), `${SITE}/japan-partner/en/pricing`);
  assert.equal(await to("/japan-localization/"), `${SITE}/japan-partner/`);
  assert.equal(await to("/index.html"), `${SITE}/`);
});

test("embedded studio pages keep their .html address", async () => {
  assert.equal((await setup().call("/studio/ja-roi.html")).status, 200);
});

test("missing pages are 404, other hosts are noindex, headers are set", async () => {
  const { call } = setup();
  for (const p of ["/nope", "/scripts/studio.mjs", "/docs/studio-review.md", "/site-proposal.html"]) assert.equal((await call(p)).status, 404, p);
  const home = await call("/");
  assert.equal(home.headers.get("X-Frame-Options"), "SAMEORIGIN");
  assert.equal(home.headers.get("X-Robots-Tag"), null);
  assert.equal((await call("https://guidetech.example.workers.dev/")).headers.get("X-Robots-Tag"), "noindex");
});

test("the contact form is stored and the owner is notified", async () => {
  const s = setup();
  assert.equal((await s.post({ ...contact, unexpected: "dropped" })).status, 200);
  const [row] = s.rows();
  assert.equal(row.notify_status, "sent");
  assert.equal("unexpected" in JSON.parse(row.fields), false);
  assert.equal(s.mails[0].to, "owner@example.com");
  assert.equal(s.mails[0].replyTo, "jane@example.com");
  for (const [k, v] of Object.entries(contact)) if (k !== "form-name" && k !== "bot-field") assert.ok(s.mails[0].text.includes(`${k}: ${v}`), k);
});

test("the Japan Partner forms go to their thank-you page", async () => {
  for (const [path, thanks] of [["/japan-partner/en/thanks", "en"], ["/japan-partner/en/thanks.html", "en"], ["/japan-partner/es/thanks.html", "es"]]) {
    const s = setup();
    const res = await s.post(partner, path);
    assert.equal(res.status, 303);
    assert.equal(res.headers.get("Location"), `/japan-partner/${thanks}/thanks`);
    assert.ok(s.mails[0].text.includes("inquiry_type: Localization"));
  }
});

test("the published forms use the names the Worker accepts", () => {
  const html = (p) => readFileSync(`public/${p}`, "utf8");
  assert.ok(html("ui/forms.js").includes("'form-name':'guidetech-contact'"));
  for (const p of ["japan-partner/en/index.html", "japan-partner/en/contact.html", "japan-partner/es/contact.html"]) {
    const form = html(p).match(/<form[^>]*japan-partner-contact[\s\S]*?<\/form>/)[0];
    for (const key of Object.keys(partner)) assert.ok(form.includes(`name="${key}"`), `${p} ${key}`);
  }
});

test("incomplete and spam submissions are kept but not sent", async () => {
  const s = setup();
  assert.equal((await s.post({ ...contact, email: "" })).status, 422);
  assert.equal((await s.post({ ...contact, email: "a@b.c, x@y.z" })).status, 422);
  assert.equal((await s.post({ ...contact, message: "x".repeat(10_001) })).status, 422);
  assert.equal((await s.post({ ...contact, "bot-field": "x" })).status, 200);
  assert.deepEqual(s.rows().map((r) => r.reject_reason), ["missing_email", "invalid_email", "too_long", "honeypot"]);
  assert.equal(s.mails.length, 0);
});

test("other sites, floods, oversized and unknown forms are refused", async () => {
  assert.equal((await setup().post(contact, "/", "https://evil.example")).status, 403);
  assert.equal((await setup({ limited: true }).post(contact)).status, 429);
  assert.equal((await setup().post({ ...contact, message: "x".repeat(70_000) })).status, 413);
  assert.equal((await setup().post({ ...contact, "form-name": "constructor" })).status, 400);
  assert.equal((await setup().post(contact, "/pricing/")).status, 405);
});

test("a failed notification is retried; a database outage still notifies", async () => {
  const s = setup({ mailFails: true });
  assert.equal((await s.post(contact)).status, 200);
  assert.equal(s.rows()[0].last_error, "E_DELIVERY_FAILED");
  s.state.mailFails = false;
  await retryFailed(s.env);
  assert.equal(s.mails.length, 0);
  await retryFailed(s.env, Date.now() + 10 * 60_000);
  assert.equal(s.rows()[0].notify_status, "sent");
  assert.equal(s.mails.length, 1);

  const down = setup({ dbFails: true });
  assert.equal((await down.post(contact)).status, 200);
  assert.equal(down.mails.length, 1);
  assert.equal((await setup({ dbFails: true, mailFails: true }).post(contact)).status, 503);
});
