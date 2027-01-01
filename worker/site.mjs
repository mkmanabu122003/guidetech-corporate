/**
 * guidetech.jp on Cloudflare Workers: serves public/ and replaces what Netlify
 * used to do (canonical host, worker/redirects.txt, the enquiry forms).
 */
import { FORM_PATHS, handleForm, retryFailed } from "./forms.mjs";

const APEX = "guidetech.jp";

const HEADERS = {
  "X-Frame-Options": "SAMEORIGIN",
  "X-XSS-Protection": "1; mode=block",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

const noSlash = (path) => path.replace(/(.)\/+$/, "$1");

/** Reads worker/redirects.txt: one "from to" pair per line. */
export function parseRedirects(text) {
  const table = new Map();
  for (const line of text.split("\n")) {
    const [from, to] = line.trim().split(/\s+/);
    if (from && !from.startsWith("#") && to) table.set(noSlash(from), to);
  }
  return table;
}

export function createWorker(redirectsText) {
  const table = parseRedirects(redirectsText);

  /** Where a retired path went; the path itself if it is current. */
  function current(path) {
    const moved = path.replace(/^\/japan-localization(\/|$)/, "/japan-partner/");
    return table.get(noSlash(moved)) ?? moved;
  }

  async function servePage(request, env, url) {
    const target = new URL(url);
    if (url.hostname === APEX || url.hostname === `www.${APEX}`) {
      target.hostname = APEX;
      target.protocol = "https:";
      target.port = "";
    }
    // "/contact" and "/contact/" share one rule whose target may be the request itself.
    target.pathname = current(url.pathname);

    let asset = await env.ASSETS.fetch(new Request(target, request));
    const location = asset.headers.get("Location");
    if (asset.status >= 300 && asset.status < 400 && location) {
      const final = new URL(location, target).pathname;
      // /studio/ja-roi.html is embedded under that name, and Netlify served it as is.
      if (/\.html$/.test(target.pathname) && !target.pathname.endsWith("/index.html")) {
        asset = await env.ASSETS.fetch(new Request(new URL(final, target), request));
      } else {
        target.pathname = final;
      }
    }
    // One redirect straight to the final URL, never a chain.
    if (target.href !== url.href) {
      return new Response(null, { status: 301, headers: { Location: target.href } });
    }
    return new Response(asset.body, asset);
  }

  async function route(request, env, ctx, url) {
    if (request.method === "POST" && FORM_PATHS.has(url.pathname)) return handleForm(request, env, ctx, url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    return servePage(request, env, url);
  }

  return {
    async fetch(request, env, ctx) {
      const url = new URL(request.url);
      const res = await route(request, env, ctx, url);
      for (const [name, value] of Object.entries(HEADERS)) res.headers.set(name, value);
      if (url.hostname === APEX) res.headers.set("Strict-Transport-Security", "max-age=31536000");
      // Anything but the production domain (workers.dev, previews) stays out of search.
      else res.headers.set("X-Robots-Tag", "noindex");
      return res;
    },
    async scheduled(_controller, env, ctx) {
      ctx.waitUntil(retryFailed(env));
    },
  };
}
