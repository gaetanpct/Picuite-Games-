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

// ---------- les équipes du salon ----------
// Chaque joueur porte un numéro d'équipe. Les nouveaux venus vont dans l'équipe qui a le moins de monde, chacun peut changer la sienne, et l'hôte place aussi les bots.
const MODE_NAME = { duo: "2 contre 2", trio: "2 contre 2 contre 2" };
const teamsOf = (room) => Rules.teamCount(room.settings && room.settings.mode);
function ensureTeams(room) {
  const nt = teamsOf(room), ok = (p) => Number.isInteger(p.team) && p.team >= 0 && p.team < nt; const cnt = new Array(nt).fill(0); room.players.forEach((p) => { if (ok(p)) cnt[p.team]++; });
  room.players.forEach((p) => { if (!ok(p)) { p.team = cnt.indexOf(Math.min(...cnt)); cnt[p.team]++; } });
  return cnt;
}
function checkStart(room) {
  const nt = teamsOf(room); if (!nt) return null; const n = room.players.length, need = nt * 2;
  if (n !== need) return "Le " + MODE_NAME[room.settings.mode] + " demande exactement " + need + " pilotes, il y en a " + n + ". Ajoute ou retire des joueurs, ou choisis « Chacun pour soi ».";
  const cnt = ensureTeams(room);
  if (room.settings.teamPick !== "tirage" && cnt.some((c) => c !== 2)) return "Il faut deux pilotes dans chaque équipe, change l'équipe d'un joueur dans le salon.";
  return null;
}

function bindTeams(socket, h, api) {
  const { ctx, me, toast, isHost, safe } = h;
  // un joueur change son équipe, l'hôte peut aussi changer celle d'un bot ou d'un autre joueur
  socket.on("dl:team", safe(({ id, team }) => {
    const room = ctx.room; if (!room || room.status !== "lobby" || !teamsOf(room)) return;
    team = team | 0; if (team < 0 || team >= teamsOf(room)) return; const mine = me(); if (!mine) return;
    const who = id && id !== mine.id ? room.players.find((x) => x.id === id) : mine; if (!who) return;
    if (who !== mine && !isHost()) return;
    ensureTeams(room);
    if (who.team === team) return;
    // équipe pleine, on échange les places. L'hôte peut toujours, un joueur seulement avec un bot.
    const full = room.players.filter((x) => x.team === team);
    if (full.length >= 2) { const sw = full.find((x) => x.isBot) || (isHost() ? full[0] : null); if (!sw) return toast("Cette équipe a déjà deux joueurs, demande à l'un d'eux de changer."); sw.team = who.team; }
    who.team = team; api.broadcastRoom(room);
  }));
}

module.exports = function mount(server, prefix) {
  const game = {
    dir: __dirname, id: "deadlight", maxPlayers: 8, minPlayers: 2, colors: COLORS,
    botNames: ["Voltige", "Halo", "Strobe", "Pixel", "Néon", "Flash", "Spectre", "Lumen", "Arc", "Vortex", "Prisme", "Éclair"],
    botLevels: Rules.LEVELS.map((l) => ({ id: l.id, label: l.label })),
    defaults: Rules.defaults, normalize: (s) => Rules.normalize(s),
    publicPlayer: (p, room) => { if (teamsOf(room)) { ensureTeams(room); return { team: p.team }; } return null; }, checkStart,
    start: Game.start, bind: (socket, h, api) => { Game.bind(socket, h, api); bindTeams(socket, h, api); }, onReconnect: Game.onReconnect, onDisconnect: Game.onDisconnect, onLeave: Game.onLeave, onDestroy: Game.onDestroy, canReturn: Game.canReturn,
  };
  return createRoomKit(server, prefix, game).router;
};
