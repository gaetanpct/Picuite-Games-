// Quêtes secondaires. Une quête à la fois, proposée au hasard selon ta vie, avec un délai et une récompense.
// Tous les textes évitent les deux-points.
const C = require("./core");
const vc = (p, cat) => p.assets.filter((a) => a.venture && a.venture.cat === cat).length;
const QUESTS = [
  { id: "million", l: "Premier million", d: "Atteins un million de fortune.", yrs: 15, ok: (p) => C.netWorth(p) >= 1e6, when: (p) => C.netWorth(p) >= 50000 && C.netWorth(p) < 800000, rw: { bonheur: 8, repute: 4 }, cash: 0 },
  { id: "amis", l: "Trois amis fidèles", d: "Aie trois amis très proches.", yrs: 8, ok: (p) => p.npcs.filter((n) => (n.kind === "friend" || n.kind === "bestfriend") && n.alive && !n.out && n.close >= 70).length >= 3, when: (p) => p.age >= 14, rw: { bonheur: 6, sociable: 3 }, cash: 0 },
  { id: "forme", l: "Forme olympique", d: "Sport à 80 et santé à 70.", yrs: 6, ok: (p) => p.stats.sport >= 80 && p.stats.sante >= 70, when: (p) => p.stats.sport < 75 && p.age < 55, rw: { sante: 4, bonheur: 5 }, cash: 0 },
  { id: "commerce", l: "Mon premier commerce", d: "Deviens propriétaire d'un commerce ou d'une franchise.", yrs: 8, ok: (p) => vc(p, "commerce") >= 1, when: (p) => p.age >= 22 && p.cash > 40000 && !vc(p, "commerce"), rw: { repute: 3, bonheur: 4 }, cash: 5000 },
  { id: "dette", l: "Sans dette", d: "Rembourse toutes tes dettes.", yrs: 8, ok: (p) => p.debt <= 0, when: (p) => p.debt > 15000 && !p.bankrupt, rw: { bonheur: 8, prudent: 2 }, cash: 0 },
  { id: "diplome", l: "Un diplôme de plus", d: "Monte d'un niveau d'études.", yrs: 8, snap: (p) => ({ edu: p.school.edu }), ok: (p, s) => p.school.edu > s.edu, when: (p) => p.age >= 17 && p.age < 45 && p.school.edu < 6, rw: { intel: 3, repute: 3 }, cash: 0 },
  { id: "promotion", l: "Une vraie promotion", d: "Monte d'un échelon dans ton métier.", yrs: 6, snap: (p) => ({ lv: p.job ? p.job.level : -1, tr: p.job ? p.job.track : null }), ok: (p, s) => p.job && p.job.track === s.tr && p.job.level > s.lv, when: (p) => p.job && p.age < 58, rw: { repute: 4, bonheur: 4 }, cash: 3000 },
  { id: "reputation", l: "Réputation en or", d: "Atteins 75 en réputation.", yrs: 10, ok: (p) => p.stats.repute >= 75, when: (p) => p.stats.repute < 70 && p.age >= 18, rw: { bonheur: 5, charme: 2 }, cash: 0 },
  { id: "zen", l: "Zen", d: "Atteins 80 en bonheur.", yrs: 8, ok: (p) => p.stats.bonheur >= 80, when: (p) => p.stats.bonheur < 70 && p.age >= 16, rw: { sante: 3 }, cash: 0 },
  { id: "famille", l: "Fonder une famille", d: "Aie un partenaire et au moins un enfant.", yrs: 12, ok: (p) => p.partner && p.npcs.some((n) => n.kind === "child" && n.alive), when: (p) => p.age >= 22 && p.age < 42 && !p.npcs.some((n) => n.kind === "child"), rw: { bonheur: 10 }, cash: 0 },
  { id: "proprio", l: "Propriétaire", d: "Possède un bien immobilier.", yrs: 10, ok: (p) => p.assets.some((a) => a.kind === "immo"), when: (p) => p.age >= 22 && p.cash > 30000 && !p.assets.some((a) => a.kind === "immo"), rw: { bonheur: 5, prudent: 2 }, cash: 0 },
  { id: "collectionneur", l: "Collectionneur", d: "Possède une collection.", yrs: 10, ok: (p) => vc(p, "collection") >= 1, when: (p) => C.netWorth(p) > 120000 && !vc(p, "collection"), rw: { creatif: 3, bonheur: 4 }, cash: 0 },
  { id: "epargne", l: "Matelas de sécurité", d: "Aie en réserve trois fois ton salaire, au moins vingt mille euros.", yrs: 6, ok: (p) => p.cash >= Math.max(20000, 3 * (p.lastNetSalary || 0)), when: (p) => p.age >= 20 && p.cash < 15000, rw: { prudent: 3, bonheur: 3 }, cash: 0 },
  { id: "propre", l: "Dix ans sans histoires", d: "Reste dix ans hors de prison.", yrs: 10, snap: (p) => ({ jail: p.mem.jailYears || 0 }), ok: (p, s, st) => st >= 9 && (p.mem.jailYears || 0) === s.jail, when: (p) => p.age >= 20 && (p.mem.jailYears || 0) > 0, rw: { repute: 5, bonheur: 4 }, cash: 0 },
  { id: "genie", l: "Esprit affûté", d: "Atteins 85 en intelligence.", yrs: 12, ok: (p) => p.stats.intel >= 85, when: (p) => p.stats.intel >= 60 && p.stats.intel < 80 && p.age < 60, rw: { repute: 3, bonheur: 3 }, cash: 0 },
  { id: "charmeur", l: "Charme irrésistible", d: "Atteins 85 en charme.", yrs: 12, ok: (p) => p.stats.charme >= 85, when: (p) => p.stats.charme >= 60 && p.stats.charme < 80 && p.age < 60, rw: { repute: 3, bonheur: 3 }, cash: 0 },
  { id: "club", l: "Président de club", d: "Rachète un club de sport.", yrs: 15, ok: (p) => vc(p, "club") >= 1, when: (p) => C.netWorth(p) > 1500000 && !vc(p, "club"), rw: { repute: 8, bonheur: 6 }, cash: 0 },
  { id: "retraite", l: "Retraite assurée", d: "Atteins 300 000 € de fortune avant de partir.", yrs: 10, ok: (p) => C.netWorth(p) >= 300000, when: (p) => p.age >= 48 && p.age < 62 && C.netWorth(p) < 250000, rw: { bonheur: 8, prudent: 2 }, cash: 0 },
  { id: "placeur", l: "Portefeuille varié", d: "Aie au moins trois sortes de placements.", yrs: 8, ok: (p) => new Set(p.assets.filter((a) => a.pool || a.venture).map((a) => a.kind + (a.venture ? a.venture.cat : ""))).size >= 3, when: (p) => p.age >= 20 && p.cash > 20000, rw: { intel: 2, prudent: 2 }, cash: 2000 },
  { id: "creatif", l: "Esprit créatif", d: "Atteins 80 en créativité.", yrs: 10, ok: (p) => p.traits.creatif >= 80, when: (p) => p.traits.creatif >= 55 && p.traits.creatif < 75, rw: { bonheur: 5, charme: 2 }, cash: 0 },
];
const byId = Object.fromEntries(QUESTS.map((q) => [q.id, q]));

function yearly(g, p, rep) {
  if (p.bot || p.age < 14 || !p.alive) return;
  p.quests = p.quests || { active: null, done: [], failed: [] };
  const Q = p.quests, a = Q.active;
  if (a) {
    const def = byId[a.id];
    if (!def) { Q.active = null; return; }
    const st = p.age - a.since;
    if (def.ok(p, a.snap || {}, st)) {
      Object.keys(def.rw).forEach((k) => { if (k in p.stats) p.stats[k] = C.clamp(p.stats[k] + def.rw[k], 0, 100); else if (k in p.traits) p.traits[k] = C.clamp(p.traits[k] + def.rw[k], 0, 100); });
      if (def.cash) { p.cash += def.cash; rep.income += def.cash; }
      Q.done.push(def.id); Q.active = null;
      rep.lines.push("🎯 Quête accomplie, " + def.l + ". " + (def.cash ? "Une prime de " + C.fmt(def.cash) + " t'attend. " : "") + "Ta vie avance dans la bonne direction.");
      p.journal.push({ age: p.age, text: "Quête accomplie, " + def.l + ".", ic: "🎯", tag: "vie" });
    } else if (st >= def.yrs) { Q.failed.push(def.id); Q.active = null; rep.lines.push("🎯 Le délai de ta quête " + def.l + " est passé. Tant pis, d'autres occasions viendront."); }
    return;
  }
  if (g.rng() > 0.3) return;
  const pool = QUESTS.filter((q) => !Q.done.includes(q.id) && !Q.failed.includes(q.id) && q.when(p));
  if (!pool.length) return;
  const q = pool[Math.floor(g.rng() * pool.length)];
  Q.active = { id: q.id, since: p.age, snap: q.snap ? q.snap(p) : null };
  rep.lines.push("🎯 Nouvelle quête, " + q.l + ". " + q.d + " Tu as " + q.yrs + " ans.");
}
function view(p) {
  const a = p.quests && p.quests.active; if (!a || !byId[a.id]) return null;
  const q = byId[a.id]; return { l: q.l, d: q.d, left: Math.max(0, q.yrs - (p.age - a.since)), done: (p.quests.done || []).length };
}
module.exports = { QUESTS, yearly, view };
