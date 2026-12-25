// Deja la app disponible sin internet (el reconocimiento de voz sí necesita conexión).
const CACHE = 'papapwa-v2'
const EXTRAS = ['/manifest.json', '/favicon.ico', '/icons/icon-192x192.png']

const isStatic = (path) => path.startsWith('/_next/static/')

// Guarda la portada junto con los archivos que usa, y borra los de versiones anteriores.
async function saveShell(response) {
  const html = await response.clone().text()
  const assets = [...new Set(html.match(/\/_next\/static\/[^"'\\\s)]+/g) || [])]
  const cache = await caches.open(CACHE)
  const missing = []
  for (const asset of assets) if (!(await cache.match(asset))) missing.push(asset)
  await cache.addAll(missing)
  await cache.put('/', response)
  for (const request of await cache.keys()) {
    const { pathname } = new URL(request.url)
    if (isStatic(pathname) && !assets.includes(pathname)) await cache.delete(request)
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(EXTRAS)
      await saveShell(await fetch('/', { cache: 'no-cache' }))
      await self.skipWaiting()
    })()
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key)
      await self.clients.claim()
    })()
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== location.origin) return

  if (request.mode === 'navigate' && url.pathname === '/') {
    event.respondWith(
      (async () => {
        try {
          const response = await fetch(request)
          if (response.ok && !response.redirected) {
            event.waitUntil(saveShell(response.clone()).catch(() => {}))
          }
          return response
        } catch {
          return (await caches.match('/')) || Response.error()
        }
      })()
    )
  } else if (isStatic(url.pathname)) {
    event.respondWith(caches.match(request).then((hit) => hit || fetch(request)))
  } else if (EXTRAS.includes(url.pathname)) {
    event.respondWith(fetch(request).catch(async () => (await caches.match(request)) || Response.error()))
  }
})
