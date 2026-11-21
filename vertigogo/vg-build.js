// ============================================================
// VERTIGOGO — Construction vérifiée d'un parcours, dans un fil à part pour ne jamais bloquer le serveur
// Le pilote automatique essaie chaque saut. Une étape dont un saut échoue est remplacée par un repli sûr, puis on revérifie.
// ============================================================
const { parentPort } = require("worker_threads");
const Cr = require("./public/game/vgcourse.js");
const Pilot = require("./public/game/vgpilot.js");
parentPort.on("message", (opts) => {
  let out;
  try { const b = Pilot.build(Cr, opts, (m) => console.log(m)); out = { ok: b.ok, salt: b.salt, skip: b.skip, noAlt: b.noAlt || [], noSc: b.noSc || [], bad: b.bad, ms: b.ms }; }
  catch (e) { out = { err: String(e && e.stack || e) }; }
  parentPort.postMessage(out);
});
