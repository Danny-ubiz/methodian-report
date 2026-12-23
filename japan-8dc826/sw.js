// שומר את העמוד, התמונות והשוברים בטלפון כדי שהכול יעבוד גם בלי אינטרנט.
const V = 'jp-b15d2a212b';
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.add(new Request('./', { cache: 'reload' }))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(async ks => { const old = ks.filter(k => k.startsWith('jp-') && k !== V); const c = await caches.open(V); for (const k of old) { const o = await caches.open(k); for (const r of await o.keys()) if (/\/(i|b)\//.test(r.url) && !(await c.match(r))) await c.put(r, await o.match(r)); await caches.delete(k); } }).then(() => self.clients.claim())); });
self.addEventListener('message', e => {
  if (!e.data || !e.data.files) return;
  e.waitUntil(caches.open(V).then(async c => {
    const F = e.data.files.slice(); let bad = 0;
    const one = async () => { while (F.length) { const u = F.shift(); try { if (!(await c.match(u))) { const r = await fetch(u); if (r.ok) await c.put(u, r); else bad++; } } catch (x) { bad++; } } };
    await Promise.all([one(), one(), one(), one()]);
    if (!bad) (await self.clients.matchAll()).forEach(k => k.postMessage('cached'));
  }));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (/\/(i|b)\//.test(u.pathname)) { e.respondWith(caches.open(V).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()); return n; })))); return; }
  if (e.request.mode === 'navigate') { e.respondWith(Promise.race([fetch(e.request).then(n => { if (n.ok) { const k = n.clone(); caches.open(V).then(c => c.put('./', k)); } return n; }), new Promise((_, f) => setTimeout(f, 3500))]).catch(() => caches.match('./', { ignoreSearch: true }))); }
});
