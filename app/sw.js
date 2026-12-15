// Service worker de galeria.juliandelgado.co. No guarda nada: las fotos, las sesiones y el panel son privados
// y deben verse siempre al día. Solo muestra un aviso cuando no hay conexión.
// Las entregas (/e/...) no pasan por aquí, para no interferir con las descargas.
const OFFLINE = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a0a0a"><title>Sin conexión — Galería</title>
<style>body{margin:0;min-height:100vh;display:grid;place-content:center;justify-items:start;padding:24px;box-sizing:border-box;background:#0a0a0a;color:#f2f0ec;font:17px/1.5 "Space Grotesk",system-ui,sans-serif}
h1{font-size:40px;line-height:1;letter-spacing:-.03em;margin:0 0 12px}p{margin:0 0 24px;color:#cfccc6;max-width:34ch}
button{font:inherit;font-weight:700;background:#fdcd12;color:#0a0a0a;border:0;border-radius:99px;padding:13px 22px}</style>
<h1>Sin conexión</h1><p>Revisa tu internet y vuelve a intentarlo. Lo que ya habías elegido sigue guardado.</p><button onclick="location.reload()">Reintentar</button>
<script>addEventListener("online",()=>location.reload())</script></html>`;

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.mode !== "navigate" || !["/", "/admin"].includes(new URL(e.request.url).pathname)) return;
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { status: 503, headers: { "content-type": "text/html; charset=utf-8" } })));
});
