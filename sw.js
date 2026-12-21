// بيحفظ شكل الصفحة بس (اللوجو والأيقونات) — بيانات الشيت مش بتتحفظ على الجهاز
// + استقبال إشعارات Firebase والتطبيق مقفول (الإعدادات جاية في عنوان الـ service worker)
const C = 'rehab-shell-v6';
const FILES = ['./', './index.html', './app.html', './manifest.webmanifest', './logo.png', './icon-192.png', './icon-512.png', './favicon.png'];
try {
  const cfg = JSON.parse(new URL(self.location.href).searchParams.get('cfg') || 'null');
  if (cfg && cfg.apiKey) {
    importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
      'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');
    firebase.initializeApp(cfg); firebase.messaging();
  }
} catch (e) { /* الإشعارات مش متجهزة */ }
const fresh = u => fetch(u, { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r; });
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => Promise.all(FILES.map(f => fresh(f).then(r => c.put(f, r)))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))); self.clients.claim(); });
// النسخة المحفوظة فورًا، والتحديث في الخلفية للمرة الجاية
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || e.request.method !== 'GET') return;
  const key = u.origin + u.pathname;
  const net = fresh(key).then(r => { const cp = r.clone(); return caches.open(C).then(c => c.put(key, cp)).then(() => r); });
  e.respondWith(caches.open(C).then(c => c.match(key)).then(hit => hit || net.catch(() => fetch(e.request))));
  e.waitUntil(net.catch(() => {}));
});
