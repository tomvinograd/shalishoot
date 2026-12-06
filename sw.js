// v1.83 (Tom 6 Dec 2026: the launch screen stayed up too long): the app's files come from this version's saved copy at
// once - no wait for the network. A new publish = a new sw.js (CACHE name) -> it downloads all the files fresh
// in the background; the "new version" banner then reloads into it (updGo waits for the new copy).
// version.json (the update check) is never saved.
const CACHE = 'shalishoot-v188';
const FILES = ['./', 'index.html', 'news.js', 'q-people.js', 'q-places.js', 'q-culture.js', 'q-general.js', 'q-people2.js', 'q-places2.js', 'q-culture2.js', 'q-general2.js', 'q-israel3.js', 'q-world3.js', 'q-things3.js', 'q-haredi.js', 'q-players.js', 'q-more4.js', 'q-more5.js', 'q-daily1.js', 'q-daily2.js', 'q-x1.js', 'q-x2.js', 'q-x3.js', 'q-x4.js', 'q-x5.js', 'q-x6.js', 'q-x7.js', 'q-x8.js', 'q-review.js', 'wordle.js', 'wordle-vs.js', 'wordle-words.js', 'mataveh.js', 'mataveh-q.js', 'admatai.js', 'admatai-q.js', 'matz.js', 'matz-q.js', 'matzi.js', 'arcade.js', 'stats.js', 'sg.js', 'matzi-data.js', 'matzi-atlas.webp', 'matzi-ground.webp', 'bg-hub.webp', 'bg-trivia.webp', 'bg-wordle.webp', 'bg-range.webp', 'bg-until.webp', 'bg-matz.webp', 'bg-arcade.webp', 'bg-general.webp', 'ui/f-btn.webp', 'ui/f-btn2.webp', 'ui/f-card.webp', 'ui/f-game.webp', 'ui/f-popup.webp', 'ui/f-ribbon.webp', 'ui/p-broken.webp', 'ui/p-bugle.webp', 'ui/p-crate.webp', 'ui/p-crest.webp', 'ui/p-envelope.webp', 'ui/p-medal.webp', 'ui/p-note.webp', 'ui/p-phone.webp', 'ui/p-victory.webp', 'bg-board.webp', 'bg-results.webp', 'bg-online.webp', 'bg-welcome.webp', 'bg-chat.webp', 'bg-haredi.webp', 'ui/e-think.webp', 'ui/e-blocks.webp', 'ui/e-bricks.webp', 'ui/i-idea.webp', 'ui/i-bug.webp', 'ui/i-lock.webp', 'ui/i-tag.webp', 'ui/i-pencil.webp', 'ui/i-again.webp', 'ui/badge.webp', 'ui/day-done.webp', 'ui/day-miss.webp', 'ui/e-arcade.webp', 'ui/e-matz.webp', 'ui/e-range.webp', 'ui/e-trivia.webp', 'ui/e-until.webp', 'ui/e-wordle.webp', 'ui/i-archive.webp', 'ui/i-flame.webp', 'ui/i-gear.webp', 'ui/pl-1.webp', 'ui/pl-2.webp', 'ui/pl-3.webp', 'ui/pl-4.webp', 'ui/pl-5.webp', 'ui/pl-6.webp', 'ui/i-helmets.webp', 'ui/i-infinity.webp', 'ui/i-manual.webp', 'ui/i-news.webp', 'ui/i-plane.webp', 'ui/i-radio.webp', 'ui/i-trophy.webp', 'ui/sg-post.webp', 'ui/sg-gate-bg.webp', 'ui/sg-gate-kr.webp', 'ui/sg-reports.webp', 'ui/sg-mp.webp', 'ui/sg-closed.webp', 'ui/sg-open.webp', 'ui/sg-l-n.webp', 'ui/sg-l-m.webp', 'ui/sg-l-c.webp', 'ui/sg-l-o.webp', 'ui/sg-bell.webp', 'ui/sg-bell-off.webp', 'ui/i-home.webp', 'ui/i-online.webp', 'ads/ad-dify.jpg', 'ads/ad-uri-fitness.jpg', 'ads/ad-ori-ai.jpg', 'ads/ad-pe-harabe.jpg', 'ads/ad-uri-course.jpg', 'ads/ad-uri-tikshuv.jpg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  // v1.88 (Tom): file by file (6 at a time), telling the open app how far it got - its update banner shows a progress bar
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    let next = 0, done = 0, told = 0;
    const tell = async () => {
      if (Date.now() - told < 150 && done < FILES.length) return; told = Date.now();
      for (const cl of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) cl.postMessage({ updProg: done / FILES.length });
    };
    const one = async () => {
      while (next < FILES.length) {
        const f = FILES[next++];
        const r = await fetch(new Request(f, { cache: 'reload' }));
        if (!r.ok) throw new Error(f + ' ' + r.status);   // a missing file = no half update: the old version stays
        await c.put(f, r); done++; tell();
      }
    };
    await Promise.all(Array.from({ length: 6 }, one));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('shalishoot-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

function fromNet(req) {
  return fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' })   // ask the server (cheap 304), never a stale browser copy
    .then((response) => {
      if (response.ok && !/version\.json/.test(req.url)) { const copy = response.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return response;
    });
}

self.addEventListener('fetch', (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  if (/version\.json/.test(url.pathname)) return;   // the update check always goes to the network
  const nav = req.mode === 'navigate';
  e.respondWith(
    caches.open(CACHE)
      .then((c) => (nav ? c.match('./', { ignoreSearch: true }) : c.match(req)))
      .then((hit) => hit || fromNet(req).catch(() => caches.match(nav ? './' : req, { ignoreSearch: nav }))),
  );
});

// ש.ג (Tom 6 Dec 2026): gate alerts pushed by the Cloudflare Worker shalishoot-push ({title, body, tag, url})
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.title || 'ש.ג', { body: d.body || '', tag: d.tag || 'sg', renotify: true, dir: 'rtl', lang: 'he',
    icon: 'icon-192.png', badge: 'icon-192.png', vibrate: [300, 120, 300], data: { url: d.url || './#sg' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((cs) => {
    const c = cs.find((x) => new URL(x.url).pathname.startsWith(new URL(self.registration.scope).pathname));
    if (c) { c.postMessage({ sg: 1 }); return c.focus(); }
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || './#sg');
  }));
});
