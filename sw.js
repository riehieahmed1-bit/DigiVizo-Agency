// Reçoit les alertes de l'administration, même quand la page est fermée. Ne garde aucune page en mémoire.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener('push', function (e) {
  var m = {}; try { m = e.data.json(); } catch (x) {}
  e.waitUntil(self.registration.showNotification(m.title || 'DigiVizo', { body: m.body || 'Ouvrez l’administration.', tag: m.tag, icon: '/assets/icone-192-v1.png', requireInteraction: true }));
});
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (l) {
    var c = l.find(function (x) { return /\/admin(\.html)?$/.test(new URL(x.url).pathname); });
    return c ? c.focus().then(function (w) { return w.navigate('/admin'); }) : self.clients.openWindow('/admin');
  }));
});
