// Service worker de la web de fotos (juliandelgado.co/fotos/). Permite abrirla sin conexión con lo ya visto.
const CACHE = "fotos-v1";
const IMAGES = "fotos-img-v1";
const MAX_IMAGES = 120;
const HOME = "/fotos/";
const CDN = ["cdn.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];

// Los archivos de otros dominios se piden con CORS para no guardar respuestas opacas, que ocupan mucha cuota.
const get = (req) => new URL(req.url).origin === location.origin ? fetch(req) : fetch(req.url, { mode: "cors", credentials: "omit" });

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil((async () => {
    const res = await fetch(HOME, { cache: "no-cache" });
    if (!res.ok) throw new Error(res.status);
    const html = await res.clone().text();
    const cache = await caches.open(CACHE);
    await cache.put(HOME, res);
    // Estilos, scripts y logos que enlaza la página. Si alguno falla, se guarda después, al usarlo.
    const urls = [...html.matchAll(/<(?:script|link|img)[^>]+(?:src|href)="([^"]+\.(?:js|css|svg)|https:\/\/fonts\.googleapis\.com\/css2[^"]+)"/g)]
      .map((m) => new URL(m[1].replaceAll("&amp;", "&"), location.origin + HOME).href);
    await Promise.allSettled([...new Set(urls)].map((u) => cache.add(new Request(u, { mode: "cors", credentials: "omit" }))));
    await (await caches.open(IMAGES)).add(HOME + "img/fotos/hero.jpg").catch(() => {});
  })());
});
self.addEventListener("activate", (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith("fotos-") && k !== CACHE && k !== IMAGES) await caches.delete(k);
  await self.clients.claim();
})()));

async function save(name, key, res) {
  const cache = await caches.open(name);
  await cache.put(key, res);
  if (name !== IMAGES) return;
  const keys = await cache.keys();
  await Promise.all(keys.slice(0, Math.max(0, keys.length - MAX_IMAGES)).map((k) => cache.delete(k)));
}

async function networkFirst(e, key) {
  try {
    const r = await get(e.request);
    if (r.status === 200) e.waitUntil(save(CACHE, key, r.clone()).catch(() => {}));
    return r;
  } catch {
    return (await caches.match(key, { cacheName: CACHE })) || Response.error();
  }
}

async function cacheFirst(e, name, refresh) {
  const hit = await caches.match(e.request, { cacheName: name });
  if (hit && !refresh) return hit;
  const net = get(e.request).then((r) => {
    if (r.status === 200) e.waitUntil(save(name, e.request, r.clone()).catch(() => {}));
    return r;
  });
  if (!hit) return net;
  e.waitUntil(net.catch(() => {}));
  return hit;
}

self.addEventListener("fetch", (e) => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || req.headers.has("range")) return;
  if (CDN.includes(url.host)) return e.respondWith(cacheFirst(e, CACHE, url.host === "fonts.googleapis.com"));
  // /fotos/app/ son las páginas de la galería, que se usan en su propio dominio.
  if (url.origin !== location.origin || !url.pathname.startsWith(HOME) || url.pathname.startsWith(HOME + "app/")) return;
  if (req.mode === "navigate") return url.pathname === HOME ? e.respondWith(networkFirst(e, HOME)) : undefined;
  if (url.pathname.startsWith(HOME + "img/")) return e.respondWith(cacheFirst(e, IMAGES, true));
  e.respondWith(networkFirst(e, req));
});
