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

module.exports = function mount(server, prefix) {
  const game = {
    dir: __dirname, id: "deadlight", maxPlayers: 8, minPlayers: 2, colors: COLORS,
    botNames: ["Voltige", "Halo", "Strobe", "Pixel", "Néon", "Flash", "Spectre", "Lumen", "Arc", "Vortex", "Prisme", "Éclair"],
    botLevels: Rules.LEVELS.map((l) => ({ id: l.id, label: l.label })),
    defaults: Rules.defaults, normalize: (s) => Rules.normalize(s),
    start: Game.start, bind: Game.bind, onReconnect: Game.onReconnect, onDisconnect: Game.onDisconnect, onLeave: Game.onLeave, onDestroy: Game.onDestroy, canReturn: Game.canReturn,
  };
  return createRoomKit(server, prefix, game).router;
};
