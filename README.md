# guidetech.jp

Static site on Cloudflare Workers, deployed from `main`.

`public/` is the site. `worker/` serves it, applies `worker/redirects.txt` and handles the
enquiry forms: each submission is stored in the D1 database `guidetech-inquiries`, then
emailed to the owner. A failed email is retried every 30 minutes for a day.

## Local preview

```bash
echo 'NOTIFY_TO=you@example.com' > .dev.vars      # once; not committed
npx wrangler@4 d1 migrations apply DB --local     # once
npx wrangler@4 dev
node --test worker/site.test.mjs                  # tests
```

Public URLs are extensionless (`/japan-partner/en/pricing`, not `pricing.html`), so use
`wrangler dev`, not a plain static server.

## Deploy

Pushing to `main` deploys. Workers Builds (Cloudflare → Workers → `guidetech` → Settings →
Build) runs, without a build command:

```bash
npx wrangler@4 d1 migrations apply DB --remote && npx wrangler@4 deploy
```

- Secret: `NOTIFY_TO`, the owner's address. It must be a verified destination of the account.
- DNS and mail records: `docs/dns-records.md`
- Enquiries: Cloudflare → D1 → `guidetech-inquiries` → table `inquiries`. A row with
  `reject_reason` was not sent; `notify_status` shows what happened to the email.

`netlify.toml` is no longer used. It stays for reference until the Netlify account is settled.

## Regenerating pages

```bash
node scripts/generate-sourcing-articles.mjs   # guides, blog indexes, sitemap, feed, _redirects
node scripts/apply-analytics.mjs              # GA4 + consent block into every page
node scripts/check-site.mjs                   # pre-deploy checks (legacy root pages)
node scripts/check-public.mjs                 # pre-deploy checks for public/, the published site
```

After committing page edits under `public/`, run
`node scripts/sitemap-lastmod.mjs` and commit `public/sitemap.xml`. It dates
each URL from the last commit that changed its page, so `<lastmod>` stays
accurate. It needs full git history, not a shallow clone.

A new column article under `public/column/` needs its dates: run
`node scripts/article-dates.mjs` (structured data) and then
`node scripts/article-visible-dates.mjs` (the 公開日／更新日 line under the lede).
`check-public.mjs` fails if a column article shows no date or a date that
differs from its structured data.
Then add it to the map in `scripts/column-related.mjs` and run that script. It
writes the 関連コラム links at the end of every column article, and stops if an
article is missing from the map or is linked from fewer than two other columns.
Last, run `node scripts/breadcrumbs.mjs`, which describes the visible
breadcrumb trail as structured data. Run it too after adding a service or
industry page or changing a trail. `check-public.mjs` fails if one of these
pages lacks it.

`scripts/generate-japan-partner-pages.mjs` is the retired original generator and
refuses to run. It would overwrite newer pages with placeholder content.

## Where things live

| Concern | File |
|---|---|
| Analytics and Search Console IDs | `scripts/site-config.mjs` |
| Design tokens (the only `:root`) | `assets/japan-partner/tokens.css` |
| Service and guide page styles | `assets/japan-partner/style.css` |
| Homepage component styles | inline in `japan-partner/en/index.html` |
| Cookie consent banner | `assets/japan-partner/consent.js` |
| Guide content | `scripts/generate-sourcing-articles.mjs` |
| Not served publicly | `scripts/`, `docs/`, `image-src/` (outside `public/`) |

## Checks

`scripts/check-public.mjs` checks `public/`, which is what is published:
every sitemap URL is served, indexable and self-canonical; every indexable page
has a title, description and canonical and is in the sitemap; titles are unique;
internal links and hreflang alternates resolve; JSON-LD parses. Known findings
left for the owner to decide sit in its `KNOWN` list and print as warnings.

`scripts/check-site.mjs` runs in CI on every push. Each rule exists because the
bug shipped once: template placeholders reaching production, internal links
pointing at non-canonical URLs, missing images, over-long titles, duplicated
paragraphs across the blog, and design tokens defined in two places.
