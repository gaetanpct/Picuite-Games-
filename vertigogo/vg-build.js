// ============================================================
// VERTIGOGO — Construction vérifiée des parcours, dans un fil à part qui reste ouvert
// Le pilote automatique essaie chaque saut. Une étape dont un saut échoue est remplacée par un passage sûr, puis on revérifie.
// Le fil garde en mémoire les poses déjà calculées, les parcours suivants se construisent plus vite.
// ============================================================
const { parentPort } = require("worker_threads");
const Cr = require("./public/game/vgcourse.js");
const Pilot = require("./public/game/vgpilot.js");
Cr.envelope();
parentPort.on("message", (m) => {
  let out;
  try { const b = Pilot.build(Cr, m.opts, (t) => console.log(t)); out = { ok: b.ok, salt: b.salt, skip: b.skip, noAlt: b.noAlt || [], noSc: b.noSc || [], bad: b.bad, ms: b.ms }; }
  catch (e) { out = { err: String((e && e.stack) || e) }; }
  out.id = m.id; parentPort.postMessage(out);
});
