// アプリ本体を端末に保存し、オフラインでも開けるようにする。
// 開くときは保存済みを使い、つながっていれば裏で新しいものに差し替える（次に開いたときに反映）。
const CACHE = 'fx-practice-app';
const FILES = ['./', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url), scope = new URL(self.registration.scope);
  if (e.request.method !== 'GET' || url.origin !== scope.origin || !url.pathname.startsWith(scope.pathname) || url.pathname.startsWith('/.netlify/')) return;   // 公開先のスクリプトは保存しない
  const key = e.request.mode === 'navigate' ? scope.href : url.origin + url.pathname;
  const net = fetch(key, { cache: 'no-cache' }).then(async r => { if (r.ok && !r.redirected) await (await caches.open(CACHE)).put(key, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || net));
});
