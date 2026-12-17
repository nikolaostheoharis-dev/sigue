/* Sigue – service worker: works offline after the first visit. Bump VERSION on every release. */
const VERSION = 'sigue-v1.0.0';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './js/content.js', './js/content-more.js', './js/dialogues.js', './js/pics.js', './js/app.js', './js/config.js',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-maskable-512.png', './icons/apple-touch-icon.png',
  './fonts/inter-latin-400-normal.woff2', './fonts/inter-latin-500-normal.woff2', './fonts/inter-latin-600-normal.woff2', './fonts/inter-latin-700-normal.woff2',
  './fonts/space-grotesk-latin-500-normal.woff2', './fonts/space-grotesk-latin-600-normal.woff2', './fonts/space-grotesk-latin-700-normal.woff2'
];

try { importScripts('./js/pics.js'); } catch (e) {}
self.addEventListener('install', e => {
  const pics = typeof PICFILES !== 'undefined' ? [...new Set(Object.values(PICFILES))].map(f => './pics/' + f) : [];
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL).then(() => c.addAll(pics).catch(() => {}))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // sync & CDN go to the network
  const isApp = /\/(index\.html)?$/.test(url.pathname) || /\.(js|webmanifest)$/.test(url.pathname) || url.pathname.endsWith('audio/index.json');
  if (isApp) {
    // network first for app code, so updates arrive; cache as fallback offline
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else {
    // cache first for pictures, fonts, audio, dictionary
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok) { const c = res.clone(); caches.open(VERSION).then(x => x.put(e.request, c)); }
      return res;
    })));
  }
});
