// Keeps the app itself on the phone so it opens offline. Raise the number whenever any file changes.
const VERSION = 'newsfeed-4';
const FILES = [
  './', 'app.css', 'manifest.webmanifest', 'js/app.js', 'js/art.js',
  'js/auth.js', 'js/clean.js', 'js/colors.js', 'js/config.js', 'js/dates.js',
  'js/gmail.js', 'js/pubs.js', 'js/sample.js', 'js/store.js', 'vendor/purify.js',
  'fonts/grace.woff2', 'fonts/serif-bold-ext.woff2', 'fonts/serif-bold.woff2', 'fonts/serif-ext.woff2', 'fonts/serif-italic.woff2',
  'fonts/serif.woff2', 'fonts/stack.woff2', 'art/back-m.webp', 'art/cup-c.webp', 'art/cup-m.webp',
  'art/done-c.webp', 'art/friday-c.webp', 'art/header-c.webp', 'art/header-m.webp', 'art/header-s.webp',
  'art/monday-c.webp', 'art/paper.webp', 'art/refresh-m.webp', 'art/rule-m.webp', 'art/saturday-c.webp',
  'art/specks.webp', 'art/squiggle-c.webp', 'art/stamp-m.webp', 'art/sunday-c.webp', 'art/thursday-c.webp',
  'art/tile1-m.webp', 'art/tile2-m.webp', 'art/tile3-m.webp', 'art/tile4-m.webp', 'art/today-c.webp',
  'art/tuesday-c.webp', 'art/wednesday-c.webp', 'art/yesterday-c.webp', 'icons/pubs/aj.svg', 'icons/pubs/bbc.svg',
  'icons/pubs/ii.svg', 'icons/pubs/mb.svg', 'icons/pubs/td.png', 'icons/icon-192.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => e.waitUntil(
  caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('newsfeed-') && k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return; // Google and images are never touched
  const key = e.request.mode === 'navigate' ? './' : e.request;
  e.respondWith(caches.open(VERSION).then(c => c.match(key, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
