// ============================================================
// ZOOMALOU — Serveur (Express + Socket.io)
// ============================================================
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const express = require("express");
const createRoomKit = require("../common/room-kit.js");
const Rules = require("./public/game/rules.js");
const Game = require("./zoom-game.js");
const Bot = require("./zoom-bot.js");

const COLORS = [
  { name: "Rouge", hex: "#e8453c" }, { name: "Bleu", hex: "#2f78d1" }, { name: "Vert", hex: "#3aa653" }, { name: "Jaune", hex: "#f2c230" },
  { name: "Violet", hex: "#8a55c8" }, { name: "Orange", hex: "#f08a24" }, { name: "Rose", hex: "#ee6fb0" }, { name: "Turquoise", hex: "#25b9b0" },
];

module.exports = function mount(server, prefix) {
  const game = {
    dir: __dirname, id: "zoomalou", maxPlayers: 8, minPlayers: 1, colors: COLORS,
    botNames: ["Vroum", "Dérapage", "Turbo-Tom", "Pneu-Lisse", "Klaxonne", "Rond-Point", "Pit-Stop", "Gomme", "Frein-à-Main", "Mach Zéro"],
    botLevels: Object.values(Bot.LEVELS).map((l) => ({ id: l.id, label: l.label })),
    defaults: Rules.defaults, normalize: (s) => Rules.normalize(s),
    start: Game.start, bind: Game.bind, onReconnect: Game.onReconnect, onLeave: Game.onLeave, onDestroy: Game.onDestroy, canReturn: Game.canReturn,
  };
  const router = express.Router(); router.get(["/", "/index.html"], page); router.use(createRoomKit(server, prefix, game).router); return router;
};

// ---------- contrôle de la mise à jour ----------
// fichiers.json garde l'empreinte de chaque fichier de la version livrée. Si un dépôt sur GitHub est resté incomplet, le jeu le dit et nomme les fichiers à redéposer,
// au lieu de lancer une course avec un mélange d'ancien et de nouveau
const stampOf = (f) => { try { let b = fs.readFileSync(path.join(__dirname, f)); if (/\.(js|html|css|json)$/.test(f)) b = Buffer.from(b.toString("utf8").replace(/\r/g, "")); return crypto.createHash("sha1").update(b).digest("hex").slice(0, 12); } catch (e) { return "absent"; } };
let late = [], stamp = String(Date.now());
try { const list = JSON.parse(fs.readFileSync(path.join(__dirname, "fichiers.json"), "utf8")).fichiers || {}; const now = {}; Object.keys(list).forEach((f) => { now[f] = stampOf(f); if (now[f] !== list[f]) late.push(f); }); stamp = crypto.createHash("sha1").update(JSON.stringify(now)).digest("hex").slice(0, 10); } catch (e) { /* pas de liste, pas de contrôle */ }
if (late.length) console.error("Zoomalou, mise à jour incomplète. Fichiers restés anciens ou absents, " + late.join(", "));
// la page demande chaque script avec l'empreinte de la version, le navigateur ne peut donc pas en garder un ancien
function page(req, res, next) {
  if (!req.originalUrl.split("?")[0].match(/(\/|\.html)$/)) return next();
  fs.readFile(path.join(__dirname, "public", "index.html"), "utf8", (err, html) => {
    if (err) return next();
    html = html.replace(/(src|href)="((?:game|js)\/[\w.-]+\.js|style\.css)"/g, (m, k, u) => k + '="' + u + "?v=" + stamp + '"');
    if (late.length) html = html.replace("</body>", '<div style="position:fixed;left:0;right:0;top:0;z-index:99999;background:#a3261d;color:#fff;font:600 15px/1.45 system-ui,sans-serif;padding:12px 18px;text-align:center">La mise à jour de Zoomalou est incomplète sur GitHub, le jeu peut se bloquer. Fichiers à redéposer, ' + late.map((f) => "zoomalou/" + f).join(", ") + ' <button onclick="this.parentNode.remove()" style="margin-left:10px">Fermer</button></div></body>');
    res.setHeader("Cache-Control", "no-store"); res.type("html").send(html);
  });
}
