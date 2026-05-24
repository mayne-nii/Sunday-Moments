const CACHE_NAME = "sunday-moments-v1";
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/findme.html",
  "/upload.html",
  "/print.html",
  "/checkout.html",
  "/style.css",
  "/script.js",
  "/findme.js",
  "/upload.js",
  "/print.js",
  "/checkout.js",
  "/icons-192.png",
  "/icons-512.png",
  "https://unpkg.com/@phosphor-icons/web",
  "https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap"
];

// Install — cache static assets
self.addEventListener("install", function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(STATIC_ASSETS);
    })
  );
  self.skipWaiting();
});

// Activate — clean up old caches
self.addEventListener("activate", function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(
        keys.filter(function(key) {
          return key !== CACHE_NAME;
        }).map(function(key) {
          return caches.delete(key);
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch — network first, fall back to cache
self.addEventListener("fetch", function(event) {
  // Skip non-GET and Firebase/Cloudinary requests (always need fresh data)
  if (event.request.method !== "GET") return;
  if (event.request.url.includes("firebasedatabase") ||
      event.request.url.includes("cloudinary") ||
      event.request.url.includes("firebaseauth")) return;

  event.respondWith(
    fetch(event.request)
      .then(function(response) {
        // Cache a copy of fresh responses
        const clone = response.clone();
        caches.open(CACHE_NAME).then(function(cache) {
          cache.put(event.request, clone);
        });
        return response;
      })
      .catch(function() {
        // Network failed — serve from cache
        return caches.match(event.request);
      })
  );
});

// Push notifications
self.addEventListener("push", function(event) {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "Sunday Moments";
  const options = {
    body: data.body || "New photos have been added to the gallery!",
    icon: "/icons-192.png",
    badge: "/icons-192.png",
    data: { url: data.url || "/index.html" },
    vibrate: [200, 100, 200]
  };
  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

// Notification click — open the app
self.addEventListener("notificationclick", function(event) {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then(function(clientList) {
      const url = event.notification.data.url || "/index.html";
      for (const client of clientList) {
        if (client.url === url && "focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(url);
    })
  );
});
// Listen for messages from the app
self.addEventListener('message', function(event) {
  if (event.data && event.data.type === 'NOTIFY_MEMBERS') {
    self.registration.showNotification(event.data.title, {
      body: event.data.body,
      icon: '/icons-192.png',
      badge: '/icons-192.png',
      vibrate: [200, 100, 200],
      data: { url: '/index.html' }
    });
  }
});