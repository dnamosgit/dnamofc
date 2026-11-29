// Runs in front of every request to the site.
//  - /media/<id> serves photos uploaded in the admin.
//  - Public pages pass through, with any content saved in the admin applied.
// This project has no admin of its own: the admin lives in the Foundation project and
// saves to the shared database that this project reads.
import { notFound } from '../server/assets.js';
import { savedContent, serveMedia, siteFor } from '../server/content.js';
import { activePopups } from '../server/popups.js';
import { pageFile, render } from '../server/render.js';
import { handleTrack, withTracker } from '../server/track.js';

// The address the club publishes the site at is dnamofc.com. The same pages also answer at the free *.pages.dev
// addresses Cloudflare gives every project and every preview deployment; those are told to search engines not to
// index them, so Google keeps one copy of the site (at the real address) instead of competing copies.
export async function onRequest(context) {
  const res = await handle(context);
  let host = '';
  try { host = new URL(context.request.url).hostname; } catch (e) { /* not a web address */ }
  if (!host.endsWith('.pages.dev')) return res;
  const headers = new Headers(res.headers);
  headers.set('X-Robots-Tag', 'noindex, nofollow');
  return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
}

async function handle(context) {
  const { request, env } = context;
  const url = new URL(request.url);
  const path = url.pathname;

  // Files the admin used to keep here are never served.
  if (path === '/_adm' || path.startsWith('/_adm/')) return page(context, url, await notFound(env, url));

  // Visitor counting: the script (/t.js) reports here. See server/track.js.
  if (path === '/_t' && request.method === 'POST') {
    const site = env.DB ? await siteFor(env).catch(() => null) : null;
    return handleTrack(context, site && site.id);
  }

  const media = path.match(/^\/media\/([0-9a-f]{24})$/);
  if (media && env.DB && request.method === 'GET') {
    return (await serveMedia(context, media[1])) || page(context, url, await notFound(env, url));
  }

  // Pages are always fetched in full (never "not modified"), because saved
  // content can change what a page shows without the file itself changing.
  const last = path.split('/').pop();
  if (request.method === 'GET' && (!last.includes('.') || last.endsWith('.html'))) {
    const headers = new Headers(request.headers);
    headers.delete('If-None-Match');
    headers.delete('If-Modified-Since');
    return page(context, url, await context.next(new Request(request, { headers })));
  }
  return context.next();
}

// Apply saved admin content to an HTML response. If anything goes wrong
// (for example the database is unreachable) the original page is served.
async function page(context, url, response) {
  return withTracker(await showPage(context, url, response));
}

async function showPage(context, url, response) {
  const { request, env } = context;
  if (request.method !== 'GET' || !env.DB) return response;
  if (!(response.headers.get('Content-Type') || '').includes('text/html')) return response;
  try {
    const site = await siteFor(env);
    if (!site) return response;
    // Pop-ups are for real pages only, never the "page not found" page.
    const [saved, popups] = await Promise.all([
      savedContent(env, site.id, site.tpl),
      response.status === 200 ? activePopups(env, site.id, pageFile(url.pathname)).catch(() => []) : [],
    ]);
    // Anything a page shows that is fetched as it is asked for (Instagram posts). A failure leaves it out.
    const live = response.status === 200 ? await site.tpl.live(env, site.id, pageFile(url.pathname), saved).catch(() => null) : null;
    return render(response, saved, url.pathname, popups, site.tpl, live);
  } catch (e) {
    console.error('render failed', e);
    return response;
  }
}
