/* Dent Hakiem — offline shell
   الشبكة الأول للصفحة (عشان ?v=N يجيب النسخة الجديدة)،
   والملفات الثابتة من الكاش. اسم الكاش بيتغير مع كل بناء. */
var BUILD = 'v55';
var CACHE = 'dh-' + BUILD;
var SHELL = new URL('./index.html', self.location).href;
var ASSETS = ['./manifest.json', './icon-192.png', './icon-512.png', './icon-180.png', './icon-maskable-512.png']
  .map(function (u) { return new URL(u, self.location).href; });

self.addEventListener('install', function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll([SHELL].concat(ASSETS).map(function (u) { return new Request(u, { cache: 'reload' }); })).catch(function () {});
  }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('message', function (e) {
  if (e.data === 'skip-waiting') self.skipWaiting();
});

self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.method !== 'GET') return;
  var u;
  try { u = new URL(r.url); } catch (x) { return; }
  if (u.origin !== self.location.origin) return;

  // صفحة HTML: شبكة أولًا — أي ?v=N يجيب النسخة الجديدة من السيرفر
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(function (res) {
      try { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(SHELL, cp); }); } catch (x) {}
      return res;
    }).catch(function () {
      return caches.match(SHELL).then(function (m) { return m || offline(); });
    }));
    return;
  }

  // ملفات ثابتة: كاش أولًا
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(function (m) {
    if (m) return m;
    return fetch(r).then(function (res) {
      try { if (res && res.ok) { var cp = res.clone(); caches.open(CACHE).then(function (c) { c.put(r, cp); }); } } catch (x) {}
      return res;
    });
  }));
});

function offline() {
  var html = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>مفيش نت</title>' +
    '<body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b2b33;color:#e8f0f3;' +
    'font-family:system-ui,Tahoma,Arial,sans-serif;text-align:center;padding:24px">' +
    '<div><div style="font-size:54px;line-height:1">📴</div>' +
    '<h1 style="font-size:22px;margin:14px 0 6px;color:#3de0c4">مفيش نت</h1>' +
    '<p style="margin:0 0 18px;color:#9fc0cf;font-size:15px;line-height:1.7">افتح البرنامج تاني لما النت يرجع.<br>بياناتك المحفوظة على الجهاز زي ما هي.</p>' +
    '<button onclick="location.reload()" style="font:inherit;font-weight:700;padding:12px 22px;border-radius:12px;' +
    'border:1px solid #3de0c4;background:#3de0c4;color:#06222b">جرّب تاني</button></div></body></html>';
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
}
