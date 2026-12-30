// cards-sw.js: keeps the practice-card app working offline.
// Registered from cards.html with scope "./cards", so it never controls the other playground pages.
// Strategy: answer from the cache at once, then refresh the cache from the network in the background.
// v2: player picker and per-player progress, brand webfonts in fonts/.
// v3: footer links to the new hub (index.html); stays in step with the hub's player choice.
// v4: shared site.css, hub link on every screen, the round in progress survives a reload.
const CACHE = 'vocare-cards-v4';
const FILES = [
  'cards.html', 'cards-data.js', 'cards-manifest.json', 'site.css',
  'cards-icon.svg', 'cards-icon-180.png', 'cards-icon-192.png', 'cards-icon-512.png',
  'fonts/ibm-plex-sans-thai-400-thai.woff2', 'fonts/ibm-plex-sans-thai-400-latin.woff2',
  'fonts/ibm-plex-sans-thai-600-thai.woff2', 'fonts/ibm-plex-sans-thai-600-latin.woff2',
  'fonts/ibm-plex-sans-thai-700-thai.woff2', 'fonts/ibm-plex-sans-thai-700-latin.woff2',
  'fonts/plus-jakarta-sans-400-800-latin.woff2',
];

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
  const base = new URL('./', self.registration.scope);         // the folder that holds cards.html
  if (!url.pathname.startsWith(base.pathname)) return;
  const name = url.pathname.slice(base.pathname.length) || 'cards.html';
  if (!FILES.includes(name)) return;
  const key = new URL(name, base).href;
  const fresh = fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return res;
  });
  e.respondWith(caches.match(key).then((hit) => hit || fresh));
  e.waitUntil(fresh.then(() => {}, () => {}));
});
