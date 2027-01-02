// 離線快取：修改任何檔案後，請把 VERSION 改成新的字串，使用者才會取得新版
const VERSION = 'qing-taiwan-v11';
const FILES = [
  './', './index.html', './manifest.json', './css/style.css',
  './js/main.js', './js/audio.js', './js/narrator.js', './js/ui/panels.js', './js/ui/port.js', './js/ui/water.js', './js/ui/harbor.js',
  './js/data/chapters.js', './js/data/npcs.js', './js/data/learn.js', './js/data/port.js', './js/data/water.js', './js/data/harbor.js',
  './js/world/scene.js', './js/world/terrain.js', './js/world/kit.js', './js/world/builders.js', './js/world/figures.js', './js/world/attire.js', './js/world/zones.js', './js/world/trade.js', './js/world/water.js', './js/world/harbor.js', './js/world/street.js',
  './vendor/three.module.min.js', './vendor/three.core.js', './vendor/OrbitControls.js', './vendor/BufferGeometryUtils.js', './vendor/gsap.min.js', './vendor/Tone.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png'
];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('qing-taiwan-') && n !== VERSION).map(n => caches.delete(n)))).then(() => self.clients.claim())));
// 網路優先、快取備援：有網路時總是最新版，離線或網路逾時則使用快取
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(VERSION), hit = await c.match(r, { ignoreSearch: true });
    const net = fetch(r).then(x => { if (x.ok) c.put(r, x.clone()); return x; });
    if (!hit) return net.catch(() => r.mode === 'navigate' ? c.match('./index.html') : Response.error());
    return Promise.race([net.catch(() => hit), new Promise(s => setTimeout(() => s(hit), 2500))]);
  })());
});
