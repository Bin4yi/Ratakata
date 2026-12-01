/* Ratakata service worker (hand-written, no build plugin; see DECISIONS.md).
 * - App shell: the pages of the maker's language are precached on install.
 * - Pages: network first, cached copy when offline (so the last viewed project works offline).
 * - Static files (/_next/static, /assets, /icons, fonts): cache first.
 * - GET /api/trends and /api/health: stale-while-revalidate.
 * - AI POST calls are never cached; the app falls back to on-device demo fixtures when offline.
 */
const VERSION = "rk-v5";
const SHELL = `${VERSION}-shell`;
const STATIC = `${VERSION}-static`;
const DATA = `${VERSION}-data`;

const locale = new URL(self.location.href).searchParams.get("l") || "si";
const PAGES = ["", "/discover", "/learn", "/market", "/sell", "/approvals", "/settings", "/onboarding", "/settings/wali"].map((p) => `/${locale}${p}`);

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => Promise.allSettled(PAGES.map((u) => c.add(new Request(u, { credentials: "same-origin" })))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

function isStatic(url) {
  return url.pathname.startsWith("/_next/static/") || url.pathname.startsWith("/assets/") || url.pathname.startsWith("/icons/") || url.pathname === "/manifest.webmanifest";
}

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          if (res.ok) caches.open(SHELL).then((c) => c.put(req, copy));
          return res;
        })
        .catch(async () => (await caches.match(req)) || (await caches.match(`/${locale}`)) || Response.error()),
    );
    return;
  }

  if (isStatic(url)) {
    event.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(STATIC).then((c) => c.put(req, copy));
            }
            return res;
          }),
      ),
    );
    return;
  }

  if (url.pathname.startsWith("/api/trends") || url.pathname.startsWith("/api/health") || url.pathname.startsWith("/api/rate")) {
    event.respondWith(
      caches.open(DATA).then(async (c) => {
        const hit = await c.match(req);
        const net = fetch(req)
          .then((res) => {
            if (res.ok) c.put(req, res.clone());
            return res;
          })
          .catch(() => hit);
        return hit || net;
      }),
    );
  }
});
