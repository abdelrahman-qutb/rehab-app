// بيحفظ شكل الصفحة بس (اللوجو والأيقونات) — بيانات الشيت مش بتتحفظ على الجهاز
// + استقبال إشعارات Firebase والتطبيق مقفول
const C = 'rehab-shell-v3';
const FILES = ['./', './index.html', './manifest.webmanifest', './logo.png', './icon-192.png', './icon-512.png', './favicon.png'];
try {
  importScripts('firebase-config.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
    'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
  if (self.FB_CONFIG && !/^PASTE/.test(self.FB_CONFIG.apiKey)) { firebase.initializeApp(self.FB_CONFIG); firebase.messaging(); }
} catch (e) { /* الإشعارات مش متجهزة لسه */ }
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || /firebase-config\.js$/.test(u.pathname)) return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true })));
});
