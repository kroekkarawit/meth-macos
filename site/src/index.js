// Meth distribution Worker.
//
// Stable public URLs in front of GitHub Releases, so the app's update feed and the
// download link never change even if the files later move (e.g. to R2):
//   /              landing page
//   /download      302 → latest Meth-<version>.dmg
//   /download/zip  302 → latest Sparkle archive
//   /appcast.xml   Sparkle feed (cached copy of the latest release's appcast.xml)
//   /latest.json   {"version","build","dmg","zip","notes"} for scripts
//   /icon.png      app icon
//   /app.js        the landing page's preview script
// No cookies, no analytics, no state.

import { renderPage } from "./page.js";
import { CLIENT_JS } from "./client.js";

const FEED_TTL = 300; // seconds

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method not allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    const repo = env.GITHUB_REPO;
    try {
      switch (url.pathname) {
        case "/":
          return page(await latest(repo, ctx));
        case "/appcast.xml": {
          const feed = await appcast(repo, ctx);
          if (!feed) return text("No release has been published yet.", 404);
          return new Response(feed, { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": `public, max-age=${FEED_TTL}` } });
        }
        case "/download":
        case "/download/dmg":
        case "/download/zip": {
          const l = await latest(repo, ctx);
          if (!l) return text("No release has been published yet. Check back soon.", 404);
          return Response.redirect(url.pathname.endsWith("zip") ? l.zip : l.dmg, 302);
        }
        case "/latest.json": {
          const l = await latest(repo, ctx);
          if (!l) return json({ error: "no_release" }, 404);
          return json(l);
        }
        case "/app.js":
          return script();
        case "/icon.png":
          return proxy(`https://raw.githubusercontent.com/${repo}/main/docs/assets/logo.png`, "image/png", ctx);
        case "/robots.txt":
          return text("User-agent: *\nAllow: /\n");
        default:
          return text("Not found", 404);
      }
    } catch (e) {
      return text("Upstream error. Please try again shortly.", 502);
    }
  },
};

/** Cached fetch of the newest release's appcast (null if none yet). */
async function appcast(repo, ctx) {
  const src = `https://github.com/${repo}/releases/latest/download/appcast.xml`;
  const cache = caches.default;
  const key = new Request(`https://cache.meth.internal/appcast/${repo}`);
  const hit = await cache.match(key);
  if (hit) return hit.text();
  const res = await fetch(src, { redirect: "follow", cf: { cacheTtl: FEED_TTL } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`appcast ${res.status}`);
  const body = await res.text();
  if (!body.includes("<rss")) throw new Error("appcast is not RSS");
  ctx.waitUntil(cache.put(key, new Response(body, { headers: { "Cache-Control": `public, max-age=${FEED_TTL}` } })));
  return body;
}

/** Highest-build item in the appcast. */
async function latest(repo, ctx) {
  const feed = await appcast(repo, ctx);
  if (!feed) return null;
  let best = null;
  for (const item of feed.split("<item>").slice(1)) {
    const build = Number(tag(item, "sparkle:version"));
    const version = tag(item, "sparkle:shortVersionString");
    const zip = (item.match(/<enclosure[^>]*url="([^"]+)"/) || [])[1];
    if (!version || !zip || !Number.isFinite(build)) continue;
    if (!best || build > best.build) {
      best = {
        version,
        build,
        zip,
        dmg: `https://github.com/${repo}/releases/download/v${version}/Meth-${version}.dmg`,
        notes: `https://github.com/${repo}/releases/tag/v${version}`,
        minimumSystemVersion: tag(item, "sparkle:minimumSystemVersion") || "14.0",
      };
    }
  }
  return best;
}

function tag(xml, name) {
  const m = xml.match(new RegExp(`<${name}>([^<]*)</${name}>`));
  return m ? m[1].trim() : null;
}

async function proxy(src, type, ctx) {
  const res = await fetch(src, { cf: { cacheTtl: 3600, cacheEverything: true } });
  if (!res.ok) return text("Not found", 404);
  return new Response(res.body, { headers: { "Content-Type": type, "Cache-Control": "public, max-age=3600" } });
}

function text(body, status = 200) {
  return new Response(body, { status, headers: { "Content-Type": "text/plain; charset=utf-8" } });
}

function json(obj, status = 200) {
  return new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": `public, max-age=${FEED_TTL}`, "Access-Control-Allow-Origin": "*" },
  });
}

const SECURITY_HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; script-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
};

function page(l) {
  return new Response(renderPage(l), { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "public, max-age=300", ...SECURITY_HEADERS } });
}

function script() {
  return new Response(CLIENT_JS, { headers: { "Content-Type": "text/javascript; charset=utf-8", "Cache-Control": "public, max-age=300", "X-Content-Type-Options": "nosniff" } });
}
