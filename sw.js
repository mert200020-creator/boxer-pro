// BOXER PRO service worker: kurulabilirlik + çevrimdışı çalışma
const CACHE = 'boxerpro-v33';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './icon-192.png?v=3', './icon-512.png?v=3', './apple-touch-icon.png?v=3',
  './card-gloves.jpg', './card-ring.jpg', './card-champion.jpg',
  './banner-train.jpg', './banner-tech.jpg', './banner-prog.jpg',
  './level-beginner.jpg?v=3', './level-intermediate.jpg?v=3', './level-advanced.jpg?v=3', './level-mix.jpg?v=3',
  './quick-15.jpg', './quick-30.jpg', './quick-45.jpg', './quick-60.jpg',
  './lottie-burpee.json',
  './img/bitis.jpg',
  './img/bol-agirlikli.jpg',
  './img/bol-agirliksiz.jpg',
  './img/bol-boksor.jpg',
  './img/bol-kosu.jpg',
  './img/bol-toparlanma.jpg',
  './img/ek-bag.jpg',
  './img/ek-barbell.jpg',
  './img/ek-battlerope.jpg',
  './img/ek-box.jpg',
  './img/ek-dips.jpg',
  './img/ek-dumbbell.jpg',
  './img/ek-kettlebell.jpg',
  './img/ek-medball.jpg',
  './img/ek-none.jpg',
  './img/ek-plate.jpg',
  './img/ek-pullup.jpg',
  './img/ek-rope.jpg',
  './img/ek-rowing.jpg',
  './img/hedef-balanced.jpg',
  './img/hedef-compete.jpg',
  './img/hedef-fit.jpg',
  './img/hedef-lose.jpg',
  './img/hedef-skill.jpg',
  './img/hedef-stress.jpg',
  './img/kat-bag.jpg',
  './img/kat-cardio.jpg',
  './img/kat-combo.jpg',
  './img/kat-defense.jpg',
  './img/kat-footwork.jpg',
  './img/kat-shadow.jpg',
  './img/kat-sparring.jpg',
  './img/kat-strength.jpg'
];
// Uygulamanın çalışması için gereken dış kütüphaneler: çevrimdışı açılabilsin diye önceden saklanır
const CDN = [
  'https://unpkg.com/react@18.3.1/umd/react.production.min.js',
  'https://unpkg.com/react-dom@18.3.1/umd/react-dom.production.min.js',
  'https://unpkg.com/@babel/standalone@7.25.6/babel.min.js',
  'https://unpkg.com/lottie-web@5.12.2/build/player/lottie.min.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all([
    ...ASSETS.map(u => c.add(u).catch(() => {})),
    ...CDN.map(u => c.add(new Request(u, { mode: 'no-cors' })).catch(() => {}))
  ])).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  // Videolar önbelleğe alınmaz: iOS Safari parça parça (Range) istek yapar, önbellek videoyu bozabilir
  if (/\.(mp4|mov|webm|m4v)(\?|$)/i.test(req.url) || req.url.indexOf('/videos/') !== -1 || req.headers.has('range')) return;
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('./index.html')));
    return;
  }
  e.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(res => {
      try {
        const same = req.url.startsWith(self.location.origin);
        const cdn = req.url.startsWith('https://unpkg.com/');
        if (res && ((same && res.status === 200) || (cdn && (res.status === 200 || res.type === 'opaque')))) {
          const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy));
        }
      } catch (_) {}
      return res;
    }).catch(() => cached))
  );
});
