# guidetech.jp

Static site on Netlify, deployed from `main`.

## Local preview

Use `netlify dev`, not a plain static server.

```bash
netlify dev
```

Public URLs are extensionless (`/japan-partner/en/pricing`, not `pricing.html`).
Netlify resolves those to the `.html` file; `python -m http.server` does not, so
a plain static server returns 404 for every page and the redirects in
`_redirects` never run.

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
| Not served publicly | `scripts/`, `docs/`, `image-src/` (404'd in `netlify.toml`) |

## Checks

`scripts/check-public.mjs` checks `public/`, which is what Netlify publishes:
every sitemap URL is served, indexable and self-canonical; every indexable page
has a title, description and canonical and is in the sitemap; titles are unique;
internal links and hreflang alternates resolve; JSON-LD parses. Known findings
left for the owner to decide sit in its `KNOWN` list and print as warnings.

`scripts/check-site.mjs` runs in CI on every push. Each rule exists because the
bug shipped once: template placeholders reaching production, internal links
pointing at non-canonical URLs, missing images, over-long titles, duplicated
paragraphs across the blog, and design tokens defined in two places.
