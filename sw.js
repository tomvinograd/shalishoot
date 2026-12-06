// Network first, so updates arrive at once; the saved copy is used when offline.
// version.json (the update check) is never precached.
const CACHE = 'shalishoot-v181';
const FILES = ['./', 'index.html', 'news.js', 'q-people.js', 'q-places.js', 'q-culture.js', 'q-general.js', 'q-people2.js', 'q-places2.js', 'q-culture2.js', 'q-general2.js', 'q-israel3.js', 'q-world3.js', 'q-things3.js', 'q-haredi.js', 'q-players.js', 'q-more4.js', 'q-more5.js', 'q-daily1.js', 'q-daily2.js', 'q-x1.js', 'q-x2.js', 'q-x3.js', 'q-x4.js', 'q-x5.js', 'q-x6.js', 'q-x7.js', 'q-x8.js', 'q-review.js', 'wordle.js', 'wordle-vs.js', 'wordle-words.js', 'mataveh.js', 'mataveh-q.js', 'admatai.js', 'admatai-q.js', 'matz.js', 'matz-q.js', 'matzi.js', 'arcade.js', 'stats.js', 'sg.js', 'matzi-data.js', 'matzi-atlas.webp', 'matzi-ground.webp', 'bg-hub.webp', 'bg-trivia.webp', 'bg-wordle.webp', 'bg-range.webp', 'bg-until.webp', 'bg-matz.webp', 'bg-arcade.webp', 'bg-general.webp', 'ui/f-btn.webp', 'ui/f-btn2.webp', 'ui/f-card.webp', 'ui/f-game.webp', 'ui/f-popup.webp', 'ui/f-ribbon.webp', 'ui/p-broken.webp', 'ui/p-bugle.webp', 'ui/p-crate.webp', 'ui/p-crest.webp', 'ui/p-envelope.webp', 'ui/p-medal.webp', 'ui/p-note.webp', 'ui/p-phone.webp', 'ui/p-victory.webp', 'bg-board.webp', 'bg-results.webp', 'bg-online.webp', 'bg-welcome.webp', 'bg-chat.webp', 'bg-haredi.webp', 'ui/e-think.webp', 'ui/e-blocks.webp', 'ui/e-bricks.webp', 'ui/i-idea.webp', 'ui/i-bug.webp', 'ui/i-lock.webp', 'ui/i-tag.webp', 'ui/i-pencil.webp', 'ui/i-again.webp', 'ui/badge.webp', 'ui/day-done.webp', 'ui/day-miss.webp', 'ui/e-arcade.webp', 'ui/e-matz.webp', 'ui/e-range.webp', 'ui/e-trivia.webp', 'ui/e-until.webp', 'ui/e-wordle.webp', 'ui/i-archive.webp', 'ui/i-flame.webp', 'ui/i-gear.webp', 'ui/pl-1.webp', 'ui/pl-2.webp', 'ui/pl-3.webp', 'ui/pl-4.webp', 'ui/pl-5.webp', 'ui/pl-6.webp', 'ui/i-helmets.webp', 'ui/i-infinity.webp', 'ui/i-manual.webp', 'ui/i-news.webp', 'ui/i-plane.webp', 'ui/i-radio.webp', 'ui/i-trophy.webp', 'ads/ad-dify.jpg', 'ads/ad-uri-fitness.jpg', 'ads/ad-ori-ai.jpg', 'ads/ad-pe-harabe.jpg', 'ads/ad-uri-course.jpg', 'ads/ad-uri-tikshuv.jpg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' })   // ask the server every time (cheap 304), never a stale browser copy
      .then((response) => {
        if (response.ok) {
          const copy = response.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(e.request)),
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
