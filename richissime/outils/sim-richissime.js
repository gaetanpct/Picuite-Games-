// Simulation de parties completes de Richissime Destiny avec uniquement des joueurs automatiques.
// Usage   node outils/sim-richissime.js chemin/vers/richissime [nombre de parties] [annuel ou quinquennal]
const path = require("path");
const dir = path.resolve(process.argv[2] || "richissime");
const N = Number(process.argv[3] || 5), pace = process.argv[4] || "annuel";
const { Game } = require(path.join(dir, "lib/engine.js"));
let ok = 0, fail = 0, ages = 0; const t0 = Date.now();
for (let n = 0; n < N; n++) {
  let now = 0;
  const players = Array.from({ length: 2 + (n % 5) }, (_, i) => ({ name: "Robot" + i, gender: i % 2 ? "f" : "m", gift: "cerveau", bot: true, isBot: true }));
  try {
    const g = new Game({ settings: { pace, timer: "fast" }, players, clock: () => now });
    g.start();
    let guard = 0;
    while (!["review", "over", "end", "done"].includes(g.phase) && guard < 100000) { now += 120000; g.tick(); guard++; }
    if (guard >= 100000) throw new Error("blocage en phase " + g.phase + " a l'age " + g.age);
    ages += g.age; ok++;
  } catch (e) { fail++; console.log("ECHEC partie " + n, String(e && e.stack || e).split("\n").slice(0, 3).join(" | ")); }
}
console.log("rythme " + pace + ", parties reussies " + ok + ", echecs " + fail + ", age moyen de fin " + Math.round(ages / Math.max(1, ok)) + ", duree " + Math.round((Date.now() - t0) / 1000) + " s");
process.exit(fail ? 1 : 0);
