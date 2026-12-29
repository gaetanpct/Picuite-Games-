// ============================================================
// DEADLIGHT — Serveur (Express + Socket.io)
// ============================================================
const createRoomKit = require("../common/room-kit.js");
const Rules = require("./public/game/dlrules.js");
const Game = require("./dl-game.js");

const COLORS = [
  { name: "Cyan", hex: "#18e6ff" }, { name: "Rose", hex: "#ff2ea8" }, { name: "Vert", hex: "#4dff6a" }, { name: "Orange", hex: "#ff8a1f" },
  { name: "Violet", hex: "#a35bff" }, { name: "Jaune", hex: "#ffe53d" }, { name: "Rouge", hex: "#ff3b3b" }, { name: "Blanc", hex: "#e8f0ff" },
];

// ---------- le 2 contre 2, équipes du salon ----------
// Chaque joueur porte une équipe, 0 ou 1. Les nouveaux venus vont dans l'équipe qui a le moins de monde, et chacun peut changer la sienne, l'hôte peut aussi placer les bots.
function ensureTeams(room) {
  const cnt = [0, 0]; room.players.forEach((p) => { if (p.team === 0 || p.team === 1) cnt[p.team]++; });
  room.players.forEach((p) => { if (p.team !== 0 && p.team !== 1) { p.team = cnt[0] <= cnt[1] ? 0 : 1; cnt[p.team]++; } });
}
function checkStart(room) {
  if (room.settings.mode !== "duo") return null;
  const n = room.players.length;
  if (n !== 4) return "Le 2 contre 2 demande exactement 4 pilotes, il y en a " + n + ". Ajoute ou retire des joueurs, ou choisis « Chacun pour soi ».";
  ensureTeams(room);
  if (room.settings.teamPick !== "tirage" && room.players.filter((p) => p.team === 0).length !== 2) return "Il faut deux pilotes dans chaque équipe, change l'équipe d'un joueur dans le salon.";
  return null;
}

function bindTeams(socket, h, api) {
  const { ctx, me, toast, isHost, safe } = h;
  // un joueur change son équipe, l'hôte peut aussi changer celle d'un bot ou d'un autre joueur
  socket.on("dl:team", safe(({ id, team }) => {
    const room = ctx.room; if (!room || room.status !== "lobby" || room.settings.mode !== "duo") return;
    team = team === 1 ? 1 : 0; const mine = me(); if (!mine) return;
    const who = id && id !== mine.id ? room.players.find((x) => x.id === id) : mine; if (!who) return;
    if (who !== mine && !isHost()) return;
    ensureTeams(room);
    if (who.team === team) return;
    if (room.players.filter((x) => x.team === team).length >= 2) return toast("Cette équipe a déjà deux pilotes, change d'abord l'équipe d'un autre joueur.");
    who.team = team; api.broadcastRoom(room);
  }));
}

module.exports = function mount(server, prefix) {
  const game = {
    dir: __dirname, id: "deadlight", maxPlayers: 8, minPlayers: 2, colors: COLORS,
    botNames: ["Voltige", "Halo", "Strobe", "Pixel", "Néon", "Flash", "Spectre", "Lumen", "Arc", "Vortex", "Prisme", "Éclair"],
    botLevels: Rules.LEVELS.map((l) => ({ id: l.id, label: l.label })),
    defaults: Rules.defaults, normalize: (s) => Rules.normalize(s),
    publicPlayer: (p, room) => { if (room.settings && room.settings.mode === "duo") { ensureTeams(room); return { team: p.team }; } return null; }, checkStart,
    start: Game.start, bind: (socket, h, api) => { Game.bind(socket, h, api); bindTeams(socket, h, api); }, onReconnect: Game.onReconnect, onDisconnect: Game.onDisconnect, onLeave: Game.onLeave, onDestroy: Game.onDestroy, canReturn: Game.canReturn,
  };
  return createRoomKit(server, prefix, game).router;
};
