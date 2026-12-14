// Test déterministe du blocage de blackjack. Deux blackjacks distribués d'emblée doivent conclure la partie.
// Usage   node outils/test-blackjack.js
const path = require("path");
const { Game } = require(path.join(__dirname, "..", "lib", "engine.js"));
const MG = require(path.join(__dirname, "..", "lib", "minigames.js"));
let now = 0;
const g = new Game({ settings: { pace: "annuel", timer: "fast" }, players: [0, 1].map((i) => ({ name: "T" + i, gender: "m", gift: "genie", bot: true, isBot: true })), clock: () => now });
g.start();
const [a, b] = g.players;
a.cash = b.cash = 5000;
// un paquet truqué, as et dix pour chacun
let ok = true;
const m = MG.queue(g, a, b, "blackjack", 300);
// on remplace les mains par deux blackjacks et on marque les deux joueurs comme ayant fini, comme à la distribution
m.hands[a.seat] = [{ r: 14, s: "♠" }, { r: 13, s: "♥" }];
m.hands[b.seat] = [{ r: 14, s: "♦" }, { r: 12, s: "♣" }];
m.stood[a.seat] = m.stood[b.seat] = true;
if (MG.bjTotal(m.hands[a.seat]) !== 21) { console.log("ECHEC, la main truquée ne vaut pas 21"); ok = false; }
now += 5000;
MG.tick(g, now);
if (m.state === "play") { console.log("ECHEC, la partie reste bloquée en jeu"); ok = false; }
console.log(ok ? "OK, deux blackjacks conclus sans blocage, état " + m.state : "TEST EN ÉCHEC");
process.exit(ok ? 0 : 1);
