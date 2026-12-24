// Offline-Cache (Runde 18/28 PWA): Spiel-Dateien, Welten, Icons, Unterricht & Modelle lokal gecacht.
// Der Cache-Name wird beim Build automatisch aus dem Hash des Index-Chunks gesetzt (siehe vite.config.ts).
const RAW_CACHE = 'kora-DiP7ykVs';
const CACHE = RAW_CACHE.startsWith('__') ? 'kora-dev' : RAW_CACHE;
self.addEventListener('install', () => { self.skipWaiting(); });
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k.startsWith('kora-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(r, { ignoreSearch: r.mode === 'navigate' });
    // Programmdateien (HTML/JS/CSS): immer zuerst das Netz, damit nie ein alter Stand erscheint; Modelle/Welten: Cache zuerst
    const code = r.mode === 'navigate' || /\.(js|css|html)(\?|$)|manifest\.json/.test(r.url);
    if (code) return fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit || c.match('./'));
    const net = fetch(r).then((res) => { if (res.ok) c.put(r, res.clone()); return res; }).catch(() => hit || (r.mode === 'navigate' ? c.match('./') : undefined));
    return hit || net;
  }));
});
