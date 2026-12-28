// v1.83 (Tom 6 Dec 2026: the launch screen stayed up too long): the app's files come from this version's saved copy at
// once - no wait for the network. A new publish = a new sw.js (CACHE name) -> it downloads all the files fresh
// in the background; the "new version" banner then reloads into it (updGo waits for the new copy).
// version.json (the update check) is never saved.
const CACHE = 'shalishoot-v263';
const FILES = ['./', 'index.html', 'news.js', 'q-people.js', 'q-places.js', 'q-culture.js', 'q-general.js', 'q-people2.js', 'q-places2.js', 'q-culture2.js', 'q-general2.js', 'q-israel3.js', 'q-world3.js', 'q-things3.js', 'q-haredi.js', 'q-players.js', 'q-more4.js', 'q-more5.js', 'q-daily1.js', 'q-daily2.js', 'q-x1.js', 'q-x2.js', 'q-x3.js', 'q-x4.js', 'q-x5.js', 'q-x6.js', 'q-x7.js', 'q-x8.js', 'q-y1.js', 'q-y2.js', 'q-y3.js', 'q-y4.js', 'q-review.js', 'wordle.js', 'wordle-vs.js', 'wordle-words.js', 'mataveh.js', 'mataveh-q.js', 'admatai.js', 'admatai-q.js', 'matz.js', 'matz-q.js', 'matzi.js', 'arcade.js', 'ui/arc1.webp', 'ui/arc2.webp', 'ui/arc3.webp', 'ui/a-snake.webp', 'ui/a-pong.webp', 'ui/a-waves.webp', 'ui/a-fly.webp', 'ui/a-merge.webp', 'ui/a-cross.webp', 'ui/a-mines.webp', 'bg-arc-pong.webp', 'bg-arc-space.webp', 'bg-arc-sky.webp', 'music-q.js', 'music-guess.js', 'music.js', 'room.js', 'infil-q.js', 'infil.js', 'more-q.js', 'more.js', 'conn-q.js', 'conn.js', 'cards.js', 'yaniv.js', 'durak.js', 'solitaire.js', 'ui/e-music.webp', 'ui/e-infil.webp', 'ui/e-more.webp', 'ui/e-kesh.webp', 'ui/e-cards.webp', 'ui/card-back.webp', 'ui/e-yaniv.webp', 'ui/e-durak.webp', 'ui/e-sol.webp', 'bg-cards.webp', 'ui/i-speaker.webp', 'ui/i-phones.webp', 'bg-music.webp', 'stats.js', 'sg.js', 'today.js', 'league.js', 'matzi-data.js', 'matzi-atlas.webp', 'matzi-ground.webp', 'bg-hub.webp', 'bg-trivia.webp', 'bg-wordle.webp', 'bg-range.webp', 'bg-until.webp', 'bg-matz.webp', 'bg-arcade.webp', 'bg-general.webp', 'ui/f-btn.webp', 'ui/f-btn2.webp', 'ui/f-card.webp', 'ui/f-game.webp', 'ui/f-popup.webp', 'ui/f-ribbon.webp', 'ui/p-broken.webp', 'ui/p-bugle.webp', 'ui/p-crate.webp', 'ui/p-crest.webp', 'ui/p-envelope.webp', 'ui/p-medal.webp', 'ui/p-note.webp', 'ui/p-phone.webp', 'ui/p-victory.webp', 'bg-board.webp', 'bg-results.webp', 'bg-online.webp', 'bg-welcome.webp', 'bg-chat.webp', 'bg-haredi.webp', 'ui/e-think.webp', 'ui/e-blocks.webp', 'ui/e-bricks.webp', 'ui/e-run.webp', 'ui/i-idea.webp', 'ui/i-bug.webp', 'ui/i-lock.webp', 'ui/i-tag.webp', 'ui/i-pencil.webp', 'ui/i-again.webp', 'ui/badge.webp', 'ui/day-done.webp', 'ui/day-miss.webp', 'ui/e-arcade.webp', 'ui/e-matz.webp', 'ui/e-range.webp', 'ui/e-trivia.webp', 'ui/e-until.webp', 'ui/e-wordle.webp', 'ui/i-archive.webp', 'ui/i-flame.webp', 'ui/i-gear.webp', 'ui/pl-1.webp', 'ui/pl-2.webp', 'ui/pl-3.webp', 'ui/pl-4.webp', 'ui/pl-5.webp', 'ui/pl-6.webp', 'ui/i-helmets.webp', 'ui/i-infinity.webp', 'ui/i-manual.webp', 'ui/i-news.webp', 'ui/i-plane.webp', 'ui/i-radio.webp', 'ui/i-trophy.webp', 'ui/sg-post.webp', 'ui/sg-gate-bg.webp', 'ui/sg-gate-kr.webp', 'ui/sg-reports.webp', 'ui/sg-mp.webp', 'ui/sg-closed.webp', 'ui/sg-open.webp', 'ui/sg-l-n.webp', 'ui/sg-l-m.webp', 'ui/sg-l-c.webp', 'ui/sg-l-o.webp', 'ui/sg-bell.webp', 'ui/sg-bell-off.webp', 'ui/i-home.webp', 'ui/i-online.webp', 'ads/ad-dify.jpg', 'ads/ad-uri-fitness.jpg', 'ads/ad-ori-ai.jpg', 'ads/ad-pe-harabe.jpg', 'ads/ad-uri-course.jpg', 'ads/ad-uri-tikshuv.jpg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
const HASH = {"./":"d810d5df4053","index.html":"d810d5df4053","news.js":"8f07a3b26b09","q-people.js":"a35ee58a3ba3","q-places.js":"f5c7a5a83b8d","q-culture.js":"9603f587c198","q-general.js":"1fa387b78f3d","q-people2.js":"f26cb237d4dc","q-places2.js":"99485ffb9b5d","q-culture2.js":"6ac5c5ac8a6d","q-general2.js":"a385b17f2394","q-israel3.js":"3eeb525205d9","q-world3.js":"f194531abd0f","q-things3.js":"d5d9d11e5ab5","q-haredi.js":"30edd9bf1718","q-players.js":"dcd461100063","q-more4.js":"e1b9d15af707","q-more5.js":"0c94d63e8aff","q-daily1.js":"33b8aa60b058","q-daily2.js":"09d973b6db8e","q-x1.js":"50c40cc5aa01","q-x2.js":"da54fa222613","q-x3.js":"38e5d916d9e8","q-x4.js":"2140e39577f6","q-x5.js":"7ad5011b6523","q-x6.js":"0ffed386b5c6","q-x7.js":"68518d723d3d","q-x8.js":"25aa52e8a5da","q-y1.js":"6c8a790a516b","q-y2.js":"542858032775","q-y3.js":"296bf5e3b23f","q-y4.js":"bca87815c852","q-review.js":"5c1de5404d75","wordle.js":"1463ffd90781","wordle-vs.js":"406b813eefa7","wordle-words.js":"9ab8f3d4f540","mataveh.js":"93547bfbf75d","mataveh-q.js":"0b91a10c4270","admatai.js":"764ed45a78d2","admatai-q.js":"3a55b531c59c","matz.js":"957b6d337716","matz-q.js":"c7913bf420e5","matzi.js":"f402080a7c45","arcade.js":"bc5f578dbb0f","ui/arc1.webp":"09cb3552f8a1","ui/arc2.webp":"3b15d93cdea6","ui/arc3.webp":"57b1ae9fb8af","ui/a-snake.webp":"515097102542","ui/a-pong.webp":"d174da5d19be","ui/a-waves.webp":"fddb528881f8","ui/a-fly.webp":"7c1f39d1d5ac","ui/a-merge.webp":"42ee0f4599ed","ui/a-cross.webp":"eeee5a9d93aa","ui/a-mines.webp":"93c8c08c0603","bg-arc-pong.webp":"5b57c82c499b","bg-arc-space.webp":"5e057f05f668","bg-arc-sky.webp":"8c8a4f964ecc","music-q.js":"2e59a3afef9a","music-guess.js":"86e866529b2c","music.js":"723bb3137a6b","room.js":"27d56d7f8637","infil-q.js":"51a558b4069e","infil.js":"bd00874e8708","more-q.js":"3389c1828ab7","more.js":"6f964ea567f7","conn-q.js":"0797f5622da3","conn.js":"e92b0d8dd57c","cards.js":"44eeaccdf3c6","yaniv.js":"6e2fa8f04256","durak.js":"e2cecab6ded5","solitaire.js":"d5149b54e93e","ui/e-music.webp":"27a9148ae0ed","ui/e-infil.webp":"e69b616d43d9","ui/e-more.webp":"1119473138c4","ui/e-kesh.webp":"e68c18e51ba6","ui/e-cards.webp":"cc3286249011","ui/card-back.webp":"1057e1edcbf5","ui/e-yaniv.webp":"5e42d8f07e9f","ui/e-durak.webp":"6b01ae96caed","ui/e-sol.webp":"befa80f72bc5","bg-cards.webp":"0824ad02f638","ui/i-speaker.webp":"4a27075c0cc1","ui/i-phones.webp":"f4e8cf402f7d","bg-music.webp":"8d287a9fd049","stats.js":"1d086a52cf9b","sg.js":"f8f99c899207","today.js":"89967251010a","league.js":"a8a3346242d3","matzi-data.js":"3ebc6ce0737b","matzi-atlas.webp":"d272a8e63a22","matzi-ground.webp":"0022078b7c0c","bg-hub.webp":"10b6e89e5aab","bg-trivia.webp":"bb14aefced08","bg-wordle.webp":"4f442758585f","bg-range.webp":"0879db2880c6","bg-until.webp":"27f632214455","bg-matz.webp":"706c9b24cece","bg-arcade.webp":"1d60c6321cc1","bg-general.webp":"df6a9b0f0306","ui/f-btn.webp":"c08add726351","ui/f-btn2.webp":"349447ea9fed","ui/f-card.webp":"6a27f713c3ce","ui/f-game.webp":"95c0403b1f7b","ui/f-popup.webp":"75ae74031f8b","ui/f-ribbon.webp":"f03c2fc7fb5a","ui/p-broken.webp":"876cb4130402","ui/p-bugle.webp":"0bcaaf554d7e","ui/p-crate.webp":"8abe9eab5cbb","ui/p-crest.webp":"ff8ddd158d91","ui/p-envelope.webp":"d33d596b6636","ui/p-medal.webp":"30d2c2ce1def","ui/p-note.webp":"fbd08cb05a45","ui/p-phone.webp":"34d6f797ac68","ui/p-victory.webp":"13275e6ac3a6","bg-board.webp":"1b7b47f64744","bg-results.webp":"7cab5525fb61","bg-online.webp":"701baeccc27c","bg-welcome.webp":"678fdea834da","bg-chat.webp":"f6274b111381","bg-haredi.webp":"0f31196f6a26","ui/e-think.webp":"e8f144b3a71b","ui/e-blocks.webp":"f6834967fc10","ui/e-bricks.webp":"6100914e2d25","ui/e-run.webp":"9cd7b8932f79","ui/i-idea.webp":"7fa3f7387074","ui/i-bug.webp":"f5beab4d9758","ui/i-lock.webp":"c984b058fe57","ui/i-tag.webp":"2be4ca8e31b0","ui/i-pencil.webp":"33358f2bc717","ui/i-again.webp":"78d6fce963ac","ui/badge.webp":"17dcfb275f69","ui/day-done.webp":"b2e71ee81edd","ui/day-miss.webp":"f4952257723c","ui/e-arcade.webp":"e2b6eba51e3b","ui/e-matz.webp":"768d8ef75473","ui/e-range.webp":"8131005ddea4","ui/e-trivia.webp":"124c40abfca9","ui/e-until.webp":"83d3feaf19a2","ui/e-wordle.webp":"31c685f613f0","ui/i-archive.webp":"e834922fcc9d","ui/i-flame.webp":"76b5276c5abe","ui/i-gear.webp":"29f201251766","ui/pl-1.webp":"1990715421d7","ui/pl-2.webp":"cf48fdb5d4ea","ui/pl-3.webp":"a5e211c3e573","ui/pl-4.webp":"33a9a0f96f09","ui/pl-5.webp":"75e2d3dff326","ui/pl-6.webp":"5e7429fc7584","ui/i-helmets.webp":"bf588d0a213f","ui/i-infinity.webp":"543826c30017","ui/i-manual.webp":"0ae0e83a5513","ui/i-news.webp":"3166c3651bf4","ui/i-plane.webp":"6ac0545c04c4","ui/i-radio.webp":"2aed18a2b52b","ui/i-trophy.webp":"d425084ae3bd","ui/sg-post.webp":"519de7a0f36b","ui/sg-gate-bg.webp":"2993d9d9356a","ui/sg-gate-kr.webp":"638f2b66b799","ui/sg-reports.webp":"b6c0a4e546d8","ui/sg-mp.webp":"f1525ada0b72","ui/sg-closed.webp":"755c761d28b0","ui/sg-open.webp":"b2e75a6c5d14","ui/sg-l-n.webp":"f3389a953cb1","ui/sg-l-m.webp":"08c6eecfa272","ui/sg-l-c.webp":"e9600c6fd9a2","ui/sg-l-o.webp":"0115e208bb3a","ui/sg-bell.webp":"8cd04b173df1","ui/sg-bell-off.webp":"59697299ce96","ui/i-home.webp":"56875cd14edd","ui/i-online.webp":"3d24e0aa2651","ads/ad-dify.jpg":"9cbe6181afe4","ads/ad-uri-fitness.jpg":"789cce7c0204","ads/ad-ori-ai.jpg":"d9c7f2d18d90","ads/ad-pe-harabe.jpg":"6c8f947dbb6b","ads/ad-uri-course.jpg":"8c98608b1176","ads/ad-uri-tikshuv.jpg":"3fbc1b37d4a9","manifest.webmanifest":"0f4935328431","icon-192.png":"72c8fa3cef40","icon-512.png":"cd67e5e09bec","apple-touch-icon.png":"0c7903f7ed25"};   // tools/bump_version.py writes it

self.addEventListener('install', (e) => {
  // v1.88 (Tom): file by file (6 at a time), telling the open app how far it got - its update banner shows a progress bar
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    let next = 0, done = 0, told = 0;
    const tell = async () => {
      if (Date.now() - told < 150 && done < FILES.length) return; told = Date.now();
      for (const cl of await self.clients.matchAll({ includeUncontrolled: true, type: 'window' })) cl.postMessage({ updProg: done / FILES.length });
    };
    // v1.91 (Tom: a tiny update took long): a file whose saved copy has the same fingerprint (HASH, written by
    // tools/bump_version.py) is copied from the phone; only changed files are downloaded (?h= = a fresh copy past the CDN)
    const H = typeof HASH === 'object' ? HASH : {};
    const hex = (buf) => Array.from(new Uint8Array(buf), (x) => x.toString(16).padStart(2, '0')).join('');
    const got = {};
    const one = async () => {
      while (next < FILES.length) {
        const f = FILES[next++], want = H[f];
        let r = null;
        if (want) {
          try { const old = await caches.match(f); if (old && old.ok && hex(await crypto.subtle.digest('SHA-1', await old.clone().arrayBuffer())).slice(0, 12) === want) r = old; } catch (x) { r = null; }
        }
        if (!r && want && got[want]) r = (await got[want]).clone();   // './' and 'index.html' are the same file: download it once
        if (!r) {
          const p = fetch(new Request(want ? f + (f.includes('?') ? '&' : '?') + 'h=' + want : f, { cache: 'reload' }));
          if (want) got[want] = p.then((x) => x.clone());
          r = await p;
          if (!r.ok) throw new Error(f + ' ' + r.status);   // a missing file = no half update: the old version stays
        }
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
    const u = (e.notification.data && e.notification.data.url) || '';
    if (c) { c.postMessage(/#today/.test(u) ? { go: 'today' } : { sg: 1 }); return c.focus(); }
    return self.clients.openWindow((e.notification.data && e.notification.data.url) || './#sg');
  }));
});
