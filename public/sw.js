// public/sw.js - Service Worker para PWA
const CACHE_NAME = 'gestor-tareas-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/vite.svg',
  '/manifest.json'
];

// Instalación: guarda los archivos en caché
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('📦 Cache abierto');
        return cache.addAll(urlsToCache);
      })
  );
  // Activa el worker inmediatamente
  self.skipWaiting();
});

// Activación: limpia cachés antiguas
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            console.log('🗑️ Eliminando cache antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  // Toma el control de las páginas abiertas
  event.waitUntil(clients.claim());
});

// Fetch: responde con caché o red
self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request)
      .then((response) => {
        // Si está en caché, devuélvelo
        if (response) {
          return response;
        }
        // Si no, ve a la red
        return fetch(event.request).catch(() => {
          // Si falla la red, muestra la página principal
          return caches.match('/index.html');
        });
      })
  );
});