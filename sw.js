/* Offline: cache the app shell; serve from cache, refresh it in the background (new version on next open). */
const V = 'neetos-v7'
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
  'js/app.js', 'js/core.js', 'js/util.js', 'js/data.js', 'js/engine.js', 'js/state.js', 'js/store.js', 'js/fsrs.js', 'js/drills.js', 'js/diagrams.js',
  'js/sketch.js', 'js/ics.js', 'js/log.js', 'js/views-now.js', 'js/views-practice.js', 'js/views-recall.js', 'js/views-chapters.js', 'js/views-settings.js', 'js/views-tools.js', 'js/coach.js', 'js/ai.js', 'js/ptable.js', 'js/decks.js', 'js/orgmap.js', 'js/mocks.js', 'js/views-mock.js', 'js/subs.js', 'js/subtopics.js', 'js/drills2.js']
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())) })
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim())) })
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return
  e.respondWith(caches.open(V).then(async (c) => {
    const hit = await c.match(e.request, { ignoreSearch: true })
    const net = fetch(e.request).then((r) => { if (r.ok) c.put(e.request, r.clone()); return r }).catch(() => hit)
    return hit || net
  }))
})
