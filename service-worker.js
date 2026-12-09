const CACHE_NAME = "cm-dental-shell-v282";
const SHELL_FILES = [
  "/",
  "/index.html",
  "/styles.css?v=20261202-pasar-pacientes",
  "/odontograma.css?v=20261010-color-al-lado-del-tipo",
  "/precios-odontograma.js?v=20261115-precios-elegir",
  "/app.js?v=20261209-evolucion-quitar-fila",
  "/fotos.js?v=20261116-respaldo-y-pdf",
  "/respaldo-drive.js?v=20261116-respaldo-y-pdf",
  "/dialogos.js?v=20261019-ventanas",
  "/hojas-extra.js?v=20261209-evolucion-quitar-fila",
  "/recetas.js?v=20261202-receta-concentracion",
  "/ver-contrasena.js?v=20261005-ojo-contrasena",
  "/odontograma.js?v=20261118-una-impresion",
  "/assets/dientes/incisivo.png",
  "/assets/dientes/canino.png",
  "/assets/dientes/premolar.png",
  "/assets/dientes/molar-superior.png",
  "/assets/dientes/molar-inferior.png",
  "/manifest.webmanifest",
  "/assets/logo.svg",
  "/assets/logo-cm.png",
  "/assets/app-icon-cm-loseta-192.png",
  "/assets/app-icon-cm-loseta-512.png",
  "/assets/app-icon-cm-apple-180.png",
  "/assets/favicon.ico"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES)));
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.pathname.startsWith("/api/")) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put("/index.html", copy));
          return response;
        })
        .catch(() => caches.match("/index.html"))
    );
    return;
  }

  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response.ok) {
          // el clon se saca aqui, antes de devolverla: despues ya no se puede
          const copia = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copia));
        }
        return response;
      })
      .catch(() => caches.match(request))
  );
});
