// Guarda o app no aparelho. Abre sempre a cópia guardada e, com internet, busca a nova para a próxima abertura.
const CAIXA = 'flashcards-v3';
const ARQUIVOS = ['./', 'manifest.webmanifest', 'geist.woff2', 'geist-mono.woff2', 'icone-192.png', 'icone-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('flashcards-') && k !== CAIXA) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || u.pathname.endsWith('.apk')) return;
  const chave = e.request.mode === 'navigate' ? new URL('./', self.registration.scope).href : e.request;
  const rede = fetch(chave, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CAIXA)).put(chave, r.clone());
    return r;
  });
  e.waitUntil(rede.catch(() => {}));
  e.respondWith(caches.open(CAIXA).then(c => c.match(chave)).then(g => g || rede));
});
