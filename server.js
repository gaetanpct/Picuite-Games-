// ============================================================
// PICUITE GAMES — Serveur du site
// Un seul serveur Express héberge l'accueil et tous les jeux.
// Chaque jeu vit dans games/<id>/ avec un fichier game.json (fiche de présentation)
// et un server.js qui exporte une fonction mount(server, prefix) renvoyant un routeur Express.
// Pour ajouter un jeu plus tard, il suffit de déposer un nouveau dossier dans games/
// et son logo dans public/logos/, rien d'autre à modifier ici.
// ============================================================
const fs = require("fs");
const path = require("path");
const http = require("http");
const express = require("express");
const compression = require("compression");

const PORT = process.env.PORT || 3000;

// Une erreur dans un jeu ne doit jamais faire tomber le site et les parties des autres.
process.on("uncaughtException", (e) => { console.error("Erreur non rattrapée", e && e.stack ? e.stack : e); });
process.on("unhandledRejection", (e) => { console.error("Promesse refusée", e && e.stack ? e.stack : e); });
const app = express();
const server = http.createServer(app);
// Compression des pages, scripts, styles et modèles 3D (brotli ou gzip selon le navigateur). Les modèles 3D passent de 9 Mo à environ 3 Mo sur le réseau.
app.use(compression({ threshold: 1024 }));
// Cache. Les fichiers qui ne changent presque jamais restent longtemps chez le joueur, le reste est revalidé et renvoie un simple 304 quand rien n'a bougé.
app.use((req, res, next) => {
  const p = req.path;
  if (/\/common\/(vendor|assets)\//.test(p)) res.setHeader("Cache-Control", "public, max-age=2592000");
  else if (/\.(glb|webp|png|jpe?g|svg|woff2?|mp3|ogg)$/i.test(p)) res.setHeader("Cache-Control", "public, max-age=604800");
  next();
});
// Éléments partagés par plusieurs jeux, servis une seule fois pour tout le site pour que le navigateur les garde d'un jeu à l'autre.
app.use("/common", express.static(path.join(__dirname, "common", "public"), { maxAge: 0 }));
server.setMaxListeners(40);

// ---------- découverte des jeux ----------
const GAMES_DIR = __dirname;
const NOT_GAMES = new Set(["node_modules", "public"]);
const games = [];
const flushers = [];
fs.readdirSync(GAMES_DIR, { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith(".") && !NOT_GAMES.has(d.name)).forEach((d) => {
  const dir = path.join(GAMES_DIR, d.name);
  const metaFile = path.join(dir, "game.json");
  const serverFile = path.join(dir, "server.js");
  if (!fs.existsSync(metaFile) || !fs.existsSync(serverFile)) return;
  try {
    const meta = JSON.parse(fs.readFileSync(metaFile, "utf8"));
    meta.id = d.name;
    const router = require(serverFile)(server, "/" + d.name);
    if (router && typeof router.flush === "function") flushers.push(router.flush);
    app.get("/" + d.name, (req, res, next) => {
      if (req.originalUrl.split("?")[0].endsWith("/")) return next();
      const q = req.originalUrl.indexOf("?");
      res.redirect(301, "/" + d.name + "/" + (q >= 0 ? req.originalUrl.slice(q) : ""));
    });
    app.use("/" + d.name, router);
    games.push(meta);
  } catch (e) { console.error("Jeu ignoré", d.name, e); }
});
games.sort((a, b) => (a.order || 99) - (b.order || 99));

app.get("/health", (req, res) => res.json({ ok: true, games: games.map((g) => g.id) }));
app.get("/api/games", (req, res) => res.json(games));
app.use(express.static(path.join(__dirname, "public"), { maxAge: 0 }));

// Quand l'hébergeur arrête le serveur (mise à jour, veille), on écrit les parties avant de partir.
let stopping = false;
function stopNow() {
  if (stopping) return; stopping = true;
  flushers.forEach((f) => { try { f(); } catch (e) { /* ignore */ } });
  setTimeout(() => process.exit(0), 300);
}
process.on("SIGTERM", stopNow);
process.on("SIGINT", stopNow);

server.listen(PORT, () => console.log("Picuite Games écoute sur le port " + PORT + " avec " + games.length + " jeux"));
