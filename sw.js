/* Service Worker der F1 Fantasy Liga.
   - Die Seite selbst wird immer zuerst aus dem Netz geholt (so kommen Updates sofort an)
     und nur offline aus dem Zwischenspeicher gezeigt.
   - Symbole und Manifest kommen aus dem Zwischenspeicher.
   - Schriften werden zwischengespeichert.
   - Daten (Supabase, F1-Feeds) und Fotos gehen immer direkt ans Netz und werden nie gespeichert. */
const V = 'f1-liga-v3';
const SHELL = ['./', 'index.html', 'saison-2026.html', 'strecken.js', 'kalender.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k)))).then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  const same = url.origin === self.location.origin;
  const font = /(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(url.hostname);
  if (!same && !font) return; // Supabase, OpenF1, Fotos: nicht anfassen

  if (req.mode === 'navigate') {
    const page = url.pathname.endsWith('/saison-2026.html') ? 'saison-2026.html' : 'index.html';
    e.respondWith(
      fetch(req).then(res => { const copy = res.clone(); if (res.ok) caches.open(V).then(c => c.put(page, copy)); return res; })
        .catch(() => caches.match(page).then(r => r || caches.match('./')))
    );
    return;
  }
  if (font) {
    e.respondWith(
      caches.open(V).then(c => c.match(req).then(hit => {
        const net = fetch(req).then(res => { if (res && res.ok) c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || net;
      }))
    );
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
    if (res && res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(req, copy)); }
    return res;
  })));
});

/* Mitteilung "Du bist dran" */
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json(); } catch { /* ohne Inhalt */ }
  e.waitUntil(self.registration.showNotification(d.title || 'F1 Liga', {
    body: d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: 'f1-turn', renotify: true,
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(l => {
    const c = l.find(x => x.url.startsWith(self.registration.scope));
    return c ? c.focus() : self.clients.openWindow('./');
  }));
});
