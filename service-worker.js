/* Network-only navigation for the installable website. No Cache Storage, no
   background sync, no interception of APIs, auth, media or analytics. This
   intentionally does not offer offline guides or member data. */
'use strict';
const offlinePage = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="theme-color" content="#101013"><title>Glitch Quarry | Offline</title><style>*{box-sizing:border-box}body{font:16px/1.6 system-ui,sans-serif;background:#09090b;color:#eee;margin:0;padding:24px}main{max-width:560px;margin:12vh auto;border:1px solid #45232b;border-radius:12px;padding:24px;background:#131315}strong,a{color:#ff6878}h1{line-height:1.15;font-size:clamp(28px,6vw,48px)}a{display:inline-block;margin-top:8px;padding:12px;border:1px solid #ff6878;border-radius:6px;color:#fff;text-decoration:none}a:focus-visible{outline:2px solid #fff;outline-offset:3px}</style></head><body><main><strong>GLITCH QUARRY</strong><h1>You’re offline.</h1><p>Reconnect to check the latest gaming intel and sign in. For your privacy, this app does not save offline copies of your account or feed.</p><a href="/">Try again</a></main></body></html>`;
self.addEventListener('install', event => { event.waitUntil(self.skipWaiting()); });
self.addEventListener('activate', event => { event.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', event => {
  const request = event.request;
  if (request.method !== 'GET' || request.mode !== 'navigate' || new URL(request.url).origin !== self.location.origin) return;
  event.respondWith(fetch(request, {cache: 'no-store'}).catch(() => new Response(offlinePage, {
    status: 503,
    headers: {'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer'}
  })));
});
