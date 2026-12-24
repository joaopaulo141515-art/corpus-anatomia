// Guarda o que já foi aberto. Página, textos e índices: rede primeiro. Arquivos com nome fixo por versão: cópia guardada primeiro.
const CACHE = 'corpus-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
const guardar = (req, res) => { if (res.status === 200) { const c = res.clone(); caches.open(CACHE).then((k) => k.put(req, c)).catch(() => {}); } return res; };
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || e.request.headers.has('range') || /\.mp4$/.test(u.pathname)) return;
  if (/\/assets\/|\.bin\.gz$/.test(u.pathname)) { e.respondWith(caches.match(e.request).then((m) => m || fetch(e.request).then((r) => guardar(e.request, r)))); return; }
  e.respondWith(fetch(e.request).then((r) => guardar(e.request, r)).catch(() => caches.match(e.request, { ignoreSearch: true }).then((m) => m || Promise.reject(new Error('sem internet')))));
});
