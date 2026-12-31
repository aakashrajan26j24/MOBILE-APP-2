const CACHE_NAME = "cashkit-pwa-v1";
const ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./login.js",
  "./home.html",
  "./home.css",
  "./home.js",
  "./i18n.js",
  "./expenses.html",
  "./expenses.css",
  "./expenses.js",
  "./offline-payments.html",
  "./offline-payments.css",
  "./offline-payments.js",
  "./essentials.html",
  "./essentials.css",
  "./essentials.js",
  "./budget-plan.html",
  "./budget-plan.css",
  "./budget-plan.js",
  "./family-share.html",
  "./family-share.css",
  "./family-share.js",
  "./atm-finder.html",
  "./atm-finder.css",
  "./atm-finder.js",
  "./reminders.html",
  "./reminders.css",
  "./reminders.js",
  "./upi-status.html",
  "./upi-status.css",
  "./upi-status.js",
  "./contacts.html",
  "./contacts.css",
  "./contacts.js",
  "./relief-funds.html",
  "./relief-funds.css",
  "./relief-funds.js",
  "./help-request.html",
  "./help-request.css",
  "./help-request.js",
  "./receive-qr.html",
  "./receive-qr.css",
  "./receive-qr.js",
  "./reports.html",
  "./reports.css",
  "./reports.js",
  "./savings-goal.html",
  "./savings-goal.css",
  "./savings-goal.js",
  "./disaster-alerts.html",
  "./disaster-alerts.css",
  "./disaster-alerts.js",
  "./checklist.html",
  "./checklist.css",
  "./checklist.js",
  "./pin-lock.html",
  "./pin-lock.css",
  "./pin-lock.js",
  "./backup.html",
  "./backup.css",
  "./backup.js",
  "./support.html",
  "./support.css",
  "./support.js",
  "./manifest.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
