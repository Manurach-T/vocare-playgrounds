// cards-sw.js: keeps the practice-card app working offline.
// Registered from cards.html with scope "./cards", so it never touches the other playground pages.
// Strategy: answer from the cache at once, then refresh the cache from the network in the background.
const CACHE = 'vocare-cards-v1';
const FILES = ['cards.html', 'cards-data.js', 'cards-manifest.json', 'cards-icon.svg', 'cards-icon-180.png', 'cards-icon-192.png', 'cards-icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('vocare-cards-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  const name = url.pathname.split('/').pop() || 'cards.html';
  if (!FILES.includes(name)) return;
  const key = new URL(name, self.registration.scope).href;
  const fresh = fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return res;
  });
  e.respondWith(caches.match(key).then((hit) => hit || fresh));
  e.waitUntil(fresh.then(() => {}, () => {}));
});
