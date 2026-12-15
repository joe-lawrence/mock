/* WortMatch service worker — keep Google auth/API traffic uncached. */
const GOOGLE_HOST_SUFFIXES = [
  'googleapis.com',
  'accounts.google.com',
];

function isGoogleAuthOrApiHost(hostname) {
  const host = String(hostname || '').toLowerCase();
  if (!host) return false;
  // oauth2.googleapis.com, www.googleapis.com, openidconnect.googleapis.com, …
  if (host === 'googleapis.com' || host.endsWith('.googleapis.com')) return true;
  if (host === 'accounts.google.com' || host.endsWith('.accounts.google.com')) return true;
  return GOOGLE_HOST_SUFFIXES.some((suffix) => host === suffix || host.endsWith(`.${suffix}`));
}

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  let url;
  try {
    url = new URL(req.url);
  } catch (_) {
    return;
  }

  // Never put Google OAuth / Drive / UserInfo / tokeninfo into the Cache API.
  if (isGoogleAuthOrApiHost(url.hostname)) {
    event.respondWith(fetch(req));
    return;
  }

  // No offline asset cache yet — network only for everything else too.
  event.respondWith(fetch(req));
});
