// Service worker: guarda a app para funcionar sem internet
// e serve os vídeos guardados (com suporte a pedidos parciais, necessários no iPhone).
const VERSAO = "v16";
const CACHE_APP = "app-" + VERSAO;
const CACHE_VIDEOS = "videos-v1";
const FICHEIROS_APP = [
  "./",
  "./index.html",
  "./app.css",
  "./app.js",
  "./exercicios.js",
  "./escalas.js",
  "./ilustracoes.js",
  "./config.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/logo-emblema.png",
  "./icons/logo-completo.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_APP).then((c) => c.addAll(FICHEIROS_APP)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((nomes) =>
      Promise.all(nomes.filter((n) => n.startsWith("app-") && n !== CACHE_APP).map((n) => caches.delete(n)))
    ).then(() => self.clients.claim())
  );
});

async function respostaParcial(pedido, resposta) {
  const intervalo = pedido.headers.get("range");
  if (!intervalo) return resposta;
  const dados = await resposta.arrayBuffer();
  const total = dados.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(intervalo);
  let inicio = m && m[1] ? parseInt(m[1], 10) : 0;
  let fim = m && m[2] ? parseInt(m[2], 10) : total - 1;
  if (m && !m[1] && m[2]) { inicio = total - parseInt(m[2], 10); fim = total - 1; }
  fim = Math.min(fim, total - 1);
  return new Response(dados.slice(inicio, fim + 1), {
    status: 206,
    headers: {
      "Content-Type": resposta.headers.get("Content-Type") || "video/mp4",
      "Content-Range": `bytes ${inicio}-${fim}/${total}`,
      "Content-Length": String(fim - inicio + 1),
      "Accept-Ranges": "bytes"
    }
  });
}

self.addEventListener("fetch", (e) => {
  const pedido = e.request;
  if (pedido.method !== "GET") return;
  const url = new URL(pedido.url);
  if (url.origin !== location.origin) return;

  if (url.pathname.includes("/videos/")) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE_VIDEOS);
      const guardado = await cache.match(url.pathname, { ignoreSearch: true });
      if (guardado) return respostaParcial(pedido, guardado);
      return fetch(pedido);
    })());
    return;
  }

  // App: tenta a rede primeiro (para receber atualizações) e usa a cópia guardada sem internet.
  e.respondWith(
    fetch(pedido)
      .then((r) => {
        if (r.ok) { const copia = r.clone(); caches.open(CACHE_APP).then((c) => c.put(pedido, copia)); }
        return r;
      })
      .catch(() => caches.match(pedido, { ignoreSearch: true }).then((r) => r || caches.match("./index.html")))
  );
});
