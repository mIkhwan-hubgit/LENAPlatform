/* ──────────────────────────────────────────────────────────────────────
   LENA service worker

   Why this exists, in one line: the crisis screen and the user's own
   safety plan have to open when there is no connection, because a safety
   plan you cannot open during a crisis is not a safety plan.

   The whole app is a single HTML document. Since v7 the team photos are
   separate files in /assets/team/ rather than built into the page, which
   took index.html from 3.5 MB to about 0.3 MB. They are precached below
   so the Team screen still works offline. Everything else works offline
   except the chatbot, which needs the network because it calls the API.

   Caching strategy, by request type:

     POST and other non-GET      network only, never cached
     /api/*                      network only; on failure a JSON error is
                                 returned so the app's existing error path
                                 runs instead of throwing
     navigations                 network first, so a new deploy shows on
                                 the first open; the saved copy is used
                                 when offline or when the network has not
                                 answered within 3.5 seconds
     same-origin GET             cache first, then network
     cross-origin GET (fonts)    cache first, then network, failures ignored

   The cache name carries a version. Bump CACHE_VERSION on every deploy
   that changes index.html, otherwise returning users keep being served the
   previous build. This is the one way a service worker commonly goes wrong.
   ────────────────────────────────────────────────────────────────────── */

const CACHE_VERSION = 'v76';
const CACHE = 'lena-' + CACHE_VERSION;

// Everything needed for a cold, offline start.
const PRECACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon-192.png',
  '/icon-512.png',
  '/icon-maskable-512.png',
  '/apple-touch-icon.png',
  '/favicon-32.png',
  '/assets/LENA-logo.webp',
  // Quranic reflections content. Bump CACHE_VERSION whenever this file
  // changes, or returning users keep the old verses.
  '/assets/reflections.json',
  '/assets/dhikr.json',
  // Malay words (v34). Always fetched fresh on update, it will grow.
  '/assets/i18n-ms.js',
  // Article cards and their pictures (v70). Same address as in index.html.
  '/assets/learn-cards.js?v=75',
  '/assets/loading/mountain.webp',
  '/assets/loading/mountain-wide.webp',
  '/assets/loading/grass.webp',
  '/assets/loading/mark-dim.webp',
  '/assets/loading/mark-lit.webp',
  '/assets/team/ahmad-anwar.webp',
  '/assets/team/amir-aatieff.webp',
  '/assets/team/dini-oktarina-dwi-handayani.webp',
  '/assets/team/asmarani.webp',
  '/assets/team/noor-hayani.webp',
  '/assets/team/zahidah.webp',
  '/assets/team/muhammad-ilham.webp',
  '/assets/team/muhammad-ikhwan.webp',
  '/assets/team/nor-hamidah.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // addAll fails the whole install if any single item 404s, which would
    // leave the app with no offline support at all. Add them individually
    // and tolerate the ones that are missing.
    // Pictures and icons rarely change, so an update reuses the copies
    // already on the phone instead of downloading about 1.4 MB again.
    // The page and the reflections file are always fetched fresh. If a
    // picture is ever changed, give it a new file name (or add it to
    // ALWAYS_FRESH) so phones pick up the new one.
    const ALWAYS_FRESH = ['/', '/index.html', '/manifest.json', '/assets/reflections.json', '/assets/dhikr.json', '/assets/i18n-ms.js'];
    await Promise.all(PRECACHE.map(async (url) => {
      try {
        if (!ALWAYS_FRESH.includes(url)) {
          const old = await caches.match(url);
          if (old && old.status === 200) { await cache.put(url, old.clone()); return; }
        }
        const resp = await fetch(url, { cache: 'reload' });
        if (resp && resp.status === 200) await cache.put(url, resp.clone());
      } catch (e) { /* this asset simply will not be available offline */ }
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(
      names.filter((n) => n.startsWith('lena-') && n !== CACHE)
           .map((n) => caches.delete(n))
    );
    await self.clients.claim();
  })());
});

// Allow the page to force an immediate update if it ever needs to.
self.addEventListener('message', (event) => {
  if (event.data === 'skip-waiting') self.skipWaiting();
});

function isCacheable(resp) {
  // 200 only. A 206 partial response must never be cached, and redirects
  // and errors should not be either. Opaque responses (status 0) come from
  // cross-origin font files and are fine to keep.
  if (!resp) return false;
  if (resp.type === 'opaque') return true;
  return resp.status === 200;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;

  // Never touch anything that is not a plain GET.
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Google's sign-in script and pages are Google's to update. Never keep
  // a copy (v36).
  if (url.hostname === 'accounts.google.com' || url.hostname.endsWith('.gstatic.com') && url.pathname.includes('/gsi/')) return;

  // Quran recitation is streamed. Leave it to the browser: sound arrives in
  // parts, and parts must not be kept here (v70).
  if (url.hostname === 'cdn.islamic.network') return;

  // The chatbot endpoint. Always live, never cached. When offline, hand back
  // a JSON error with the right shape so the app shows its own message
  // rather than an unhandled rejection.
  if (url.origin === self.location.origin && url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(req).catch(() => new Response(
        JSON.stringify({ error: 'offline' }),
        { status: 503, headers: { 'Content-Type': 'application/json' } }
      ))
    );
    return;
  }

  // Page loads. Network first, so a deploy is visible straight away; the
  // saved copy if offline or if the network is slow to answer.
  // Other pages (the privacy policy) are plain network pages. Only the app
  // itself is saved as the offline copy, so opening /privacy.html never
  // replaces it.
  if (req.mode === 'navigate' && url.origin === self.location.origin &&
      url.pathname !== '/' && url.pathname !== '/index.html') {
    event.respondWith(fetch(req).catch(async () =>
      (await caches.match('/index.html')) || Response.error()));
    return;
  }

  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);

      const network = fetch(req).then((resp) => {
        if (isCacheable(resp)) cache.put('/index.html', resp.clone());
        return resp;
      }).catch(() => null);

      const fresh = await Promise.race([
        network,
        new Promise((r) => setTimeout(() => r(null), 3500))
      ]);
      if (fresh && fresh.ok) return fresh;

      // Slow or offline. Use the saved copy. If there is none yet, keep
      // waiting for the network, and if that fails too, show a plain
      // notice that still carries the crisis numbers.
      const cached = await cache.match('/index.html');
      return cached || (await network) || new Response(
        '<!doctype html><meta charset="utf-8">' +
        '<meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<title>LENA is offline</title>' +
        '<body style="font-family:system-ui;margin:0;display:flex;' +
        'min-height:100vh;align-items:center;justify-content:center;' +
        'background:#F0F9F6;color:#15493E;text-align:center;padding:24px">' +
        '<div><h1 style="font-size:20px;margin:0 0 8px">LENA is offline</h1>' +
        '<p style="margin:0 0 16px;font-size:14px;line-height:1.6">' +
        'Open LENA once while connected and it will work offline after that.' +
        '</p><p style="margin:0;font-size:14px;line-height:1.8">' +
        'If you need someone now<br>' +
        'Befrienders <a href="tel:0376272929">03-7627 2929</a><br>' +
        'Talian Kasih <a href="tel:15999">15999</a><br>' +
        'Emergency <a href="tel:999">999</a></p></div></body>',
        { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
      );
    })());
    return;
  }

  // Everything else, including Google Fonts. Cache first.
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(req);
    if (cached) return cached;
    try {
      const resp = await fetch(req);
      if (isCacheable(resp)) cache.put(req, resp.clone());
      return resp;
    } catch (e) {
      // Fonts and other extras failing offline is harmless; the app falls
      // back to system fonts.
      return Response.error();
    }
  })());
});
