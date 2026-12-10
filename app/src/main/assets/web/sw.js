const CACHE_NAME = 'qrorder-pwa-v14';
const IMAGE_CACHE = 'qrorder-images-v14';

const APP_SHELL = [
  '/',
  '/index.html',
  '/login.html',
  '/register.html',
  '/plans.html',
  '/blocked.html',
  '/payment-waiting.html',
  '/book.html',
  '/demo.html',
  '/kitchen.html',
  '/counter.html',
  '/manager.html',
  '/admin.html',
  '/super-admin.html',
  '/handbook.html',
  '/app.js',
  '/pwa.js',
  '/billing.js',
  '/coupons.js',
  '/qr-studio.js',
  '/homepage-themes.js',
  '/firebase-config.js',
  '/style.css',
  '/manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME && k !== IMAGE_CACHE)
          .map((k) => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

function isImageRequest(req, url) {
  if (req.destination === 'image') return true;
  if (/\.(png|jpg|jpeg|webp|gif|svg)(\?|$)/i.test(url.pathname)) return true;
  if (url.hostname.includes('images.unsplash.com') || url.hostname.includes('firebasestorage.googleapis.com')) return true;
  return false;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Never intercept Firebase Firestore/Auth live API channels
  if (
    url.hostname.includes('firestore.googleapis.com') ||
    url.hostname.includes('identitytoolkit.googleapis.com') ||
    url.hostname.includes('securetoken.googleapis.com')
  ) {
    return;
  }

  // 1. Offline caching for menu dish photos, logos, and banners (Cache-First + background refresh)
  if (isImageRequest(req, url)) {
    event.respondWith(
      caches.open(IMAGE_CACHE).then(async (cache) => {
        const cached = await cache.match(req);
        if (cached) {
          fetch(req).then((netRes) => {
            if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
              cache.put(req, netRes.clone());
            }
          }).catch(() => {});
          return cached;
        }
        try {
          const netRes = await fetch(req);
          if (netRes && (netRes.status === 200 || netRes.type === 'opaque')) {
            cache.put(req, netRes.clone());
          }
          return netRes;
        } catch (_) {
          return cached || Response.error();
        }
      })
    );
    return;
  }

  // 2. HTML Navigation (Homepage, /?restaurant={slug}&source=pwa, /r/{slug}, /manager, /super-admin)
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req.url, { cache: 'no-store' })
        .then((res) => {
          if (res && res.status === 200 && url.origin === self.location.origin) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(async () => {
          const exact = await caches.match(req);
          if (exact) return exact;
          const p = url.pathname;
          if (p.startsWith('/super-admin/handbook')) return caches.match('/handbook.html');
          if (p.startsWith('/super-admin')) return caches.match('/super-admin.html');
          if (p.startsWith('/manager')) return caches.match('/manager.html');
          if (p.startsWith('/kitchen')) return caches.match('/kitchen.html');
          if (p.startsWith('/counter')) return caches.match('/counter.html');
          if (p.startsWith('/login')) return caches.match('/login.html');
          if (p.startsWith('/register')) return caches.match('/register.html');
          if (p.startsWith('/plans')) return caches.match('/plans.html');
          if (p.startsWith('/blocked')) return caches.match('/blocked.html');
          if (p.startsWith('/payment-waiting')) return caches.match('/payment-waiting.html');
          if (p.startsWith('/book') || p.endsWith('/book')) return caches.match('/book.html');
          if (p.startsWith('/demo')) return caches.match('/demo.html');
          return caches.match('/index.html') || caches.match('/');
        })
    );
    return;
  }

  // 3. Same-origin app shell JS / CSS / JSON (Network-first with instant cache fallback)
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, clone));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});
