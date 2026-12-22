// ============================================================
// RICHISSIME DESTINY — La vie en prison
// Un détenu garde la main sur sa partie, sans jamais parler aux autres joueurs.
//   1. Le parloir d'affaires, des ordres donnés à son empire par un gérant de confiance.
//   2. Le portable caché, qui rouvre les placements et la gestion des biens. Les sociétés à deux restent fermées, elles engagent un autre joueur.
//   3. Les affaires de la prison, un petit empire de l'ombre qui grandit d'année en année.
//   4. L'atelier pénitentiaire, la voie légale qui devient une vraie entreprise à la sortie.
//   5. Diriger son organisation depuis la cellule.
//   6. La vie de l'établissement, les prisons réelles, les événements et les codétenus.
// L'état vit dans p.pris.x. Les choix de l'année sont dans plan.cell, un identifiant par rubrique.
// Tous les textes évitent les deux-points.
// ============================================================
const C = require("./core");
const JU = require("./justice");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rint = (rng, a, b) => a + Math.floor(rng() * (b - a + 1));
const fmt = C.fmt;

// ---------- les établissements ----------
// dang multiplie les mauvais événements, corr la facilité à corrompre et à faire des affaires,
// search la fréquence des fouilles, work le rendement des ateliers
const PRISONS = [
  { id: "fleury", n: "Fleury-Mérogis", c: "France", dang: 0.9, corr: 0.9, search: 0.25, work: 1.0, d: "La plus grande prison d'Europe. Beaucoup de monde, beaucoup de trafics, et des surveillants débordés." },
  { id: "sante", n: "La Santé", c: "France", dang: 0.7, corr: 0.8, search: 0.3, work: 0.9, d: "En plein Paris. Plus calme, plus surveillée, et des ateliers très demandés." },
  { id: "baumettes", n: "Les Baumettes", c: "France", dang: 1.0, corr: 1.15, search: 0.2, work: 0.8, d: "Marseille. Les clans y font la loi et les surveillants regardent ailleurs." },
  { id: "fresnes", n: "Fresnes", c: "France", dang: 0.8, corr: 0.85, search: 0.25, work: 1.1, d: "Un vieux centre pénitentiaire bien tenu, avec de vrais ateliers." },
  { id: "rikers", n: "Rikers Island", c: "États-Unis", dang: 1.5, corr: 1.3, search: 0.3, work: 0.7, d: "Une île-prison où l'on s'enrichit vite et où l'on se fait mal plus vite encore." },
  { id: "singsing", n: "Sing Sing", c: "États-Unis", dang: 1.3, corr: 0.95, search: 0.35, work: 1.2, d: "Une forteresse sur l'Hudson. Très surveillée, mais ses ateliers sont réputés." },
];
const prisonOf = (p) => PRISONS.find((x) => x.id === X(p).pid) || PRISONS[0];

// ---------- l'état ----------
function X(p) {
  const S = JU.pris(p);
  if (!S.x) S.x = { pid: null, aff: {}, atl: null, lt: 65, perks: {}, order: -1, guard: -1, iso: -1, gain: 0, ateliers: 0 };
  return S.x;
}
function assign(g, p) { const x = X(p); if (!x.pid) x.pid = PRISONS[Math.floor(g.rng() * PRISONS.length)].id; return x; }

// ---------- les affaires de la prison ----------
const AFF = {
  cantine: { ic: "🛒", l: "La cantine", d: "Tu contrôles ce que les détenus achètent, tabac, café, produits d'hygiène.", cost: [4000, 12000, 30000], inc: [1200, 3000, 6500] },
  portables: { ic: "📱", l: "Les téléphones", d: "Tu loues des portables cachés. Ça rapporte bien, mais ça attire les fouilles.", cost: [6000, 18000, 40000], inc: [2000, 5000, 10500] },
  paris: { ic: "🎲", l: "Les paris", d: "Matchs, combats dans la cour, courses de cafards. Certaines années sont très bonnes, d'autres très mauvaises.", cost: [5000, 15000, 35000], inc: [1500, 4500, 10000] },
  prets: { ic: "💶", l: "Les prêts aux détenus", d: "Tu avances de l'argent et tu récupères beaucoup plus. Les mauvais payeurs ont des ennuis, toi aussi parfois.", cost: [8000, 22000, 50000], inc: [2500, 6000, 12000] },
  buanderie: { ic: "🧺", l: "La buanderie", d: "Elle gagne peu, mais elle lave ton argent sale chaque année, de mieux en mieux.", cost: [10000, 26000, 60000], inc: [800, 2000, 4500], wash: [30000, 60000, 120000], fee: [0.35, 0.25, 0.15] },
};
const AFF_KEYS = Object.keys(AFF);
const STATUS = [["Nouveau venu", 0], ["Respecté", 3], ["Caïd de l'aile", 6], ["Boss de l'aile", 10], ["Roi de l'établissement", 15]];
function score(p) {
  const x = X(p), S = JU.pris(p);
  let s = 0; AFF_KEYS.forEach((k) => { s += x.aff[k] || 0; });
  return s + (S.rep || 0) / 20 + (S.gang ? 1 : 0) + (p.org ? p.org.rank * 0.5 : 0);
}
function statusIdx(p) { const s = score(p); let i = 0; STATUS.forEach((t, k) => { if (s >= t[1]) i = k; }); return i; }
const affOn = (p) => { const S = JU.pris(p); return (S.uAff || 0) > 0 || !!S.gang; };
const affLevels = (p) => AFF_KEYS.reduce((s, k) => s + (X(p).aff[k] || 0), 0);

// ---------- l'atelier ----------
const ATL = {
  sous: { ic: "🏭", art: "l'atelier de sous-traitance", l: "Atelier de sous-traitance", d: "Des détenus assemblent des pièces pour une entreprise du dehors. Régulier et sans éclat.", inc: [2500, 6000, 12500], wob: 0.3 },
  imprim: { ic: "🖨️", art: "l'imprimerie", l: "Imprimerie", d: "Livres, affiches et cartes de visite. Un peu moins rentable au début, très bien vu par l'administration.", inc: [2000, 5500, 12500], wob: 0.3, bonus: 1 },
  appels: { ic: "📞", art: "le centre d'appels", l: "Centre d'appels", d: "Un contrat avec une grande marque. Les années sont très inégales, mais le plafond est haut.", inc: [2800, 7500, 15000], wob: 0.8 },
};
const ATL_COST = [3000, 9000, 22000];

// ---------- le gérant du parloir ----------
function manager(p) {
  const S = JU.pris(p);
  const ok = p.npcs.filter((n) => n.alive && !n.out && n.age >= 18 && ["partner", "spouse", "mere", "pere", "sibling", "bestfriend", "friend", "child"].includes(n.kind));
  ok.sort((a, b) => b.close - a.close);
  const n = ok[0];
  const phone = (S.phone || 0) > 0;
  if (!n) return phone ? { loy: 70, name: "toi-même, par téléphone", n: null } : null;
  return { loy: phone ? Math.max(70, n.close) : n.close, name: n.name, n };
}
const loyWord = (l) => (l >= 75 ? "très loyal" : l >= 55 ? "loyal" : l >= 35 ? "tiède" : "peu fiable");

// ---------- les actions de la cellule ----------
// slot est la rubrique, une seule action par rubrique et par année
const SLOTS = {
  parloir: { ic: "🗂️", l: "Le parloir d'affaires", d: "Une visite par an pour donner un ordre à ton empire. Plus ton gérant t'est attaché, mieux ça se passe." },
  affaires: { ic: "🕶️", l: "Tes affaires dans la prison", d: "Un petit empire de l'ombre, qui rapporte du liquide chaque année et que les rivaux voudraient bien prendre." },
  atelier: { ic: "🏭", l: "L'atelier pénitentiaire", d: "La voie légale. Il rapporte moins, mais il t'attend à la sortie sous la forme d'une vraie entreprise." },
  orga: { ic: "🕴️", l: "Ton organisation", d: "Tu diriges ton réseau depuis la cellule. Si tu n'envoies aucun ordre, ton lieutenant s'émancipe." },
};
const ACTS = [];
const act = (a) => { ACTS.push(a); return a; };

// parloir
const totalGoods = (p) => p.assets.filter((a) => !a.partnerCompany && a.value > 0).reduce((s, a) => s + a.value, 0);
function theft(g, p, m) {
  const S = JU.pris(p);
  if ((S.phone || 0) > 0 || !m || !m.n) return false;
  if (g.rng() >= clamp((70 - m.loy) / 160, 0, 0.4)) return false;
  const t = Math.min(Math.max(0, Math.round(p.cash * (0.02 + g.rng() * 0.04))), 60000);
  p.cash -= t; m.n.close = clamp(m.n.close - 15, 0, 100);
  p.yearLog.push("😠 " + m.name + " a profité de ton absence et s'est servi pour " + fmt(t) + ". Votre lien en souffre.");
  return true;
}
act({ id: "p_gere", slot: "parloir", ic: "🗂️", l: "Faire gérer ton empire", d: "Ton gérant passe en revue tes biens et tes sociétés. Il peut les faire grandir un peu et rapporter du liquide.", cost: () => 0, ok: (g, p) => !!manager(p) && totalGoods(p) > 5000,
  run: (g, p) => {
    const m = manager(p); if (theft(g, p, m)) return;
    const base = totalGoods(p), rng = g.rng;
    const gain = Math.min(80000, Math.round(base * (0.004 + 0.012 * m.loy / 100) * (0.6 + 0.8 * rng())));
    p.cash += gain;
    const goods = p.assets.filter((a) => !a.pool && !a.partnerCompany && a.value > 0).sort(() => rng() - 0.5).slice(0, 2);
    let up = 0;
    goods.forEach((a) => { const d = Math.min(120000, Math.round(a.value * (0.015 + 0.02 * m.loy / 100))); a.value += d; up += d; });
    if (m.n) m.n.close = clamp(m.n.close + 2, 0, 100);
    const t = "🗂️ Au parloir, " + m.name + " met de l'ordre dans ton empire. Il rapporte " + fmt(gain) + " et fait gagner " + fmt(up) + " de valeur à tes biens.";
    p.yearLog.push(t); p.journal.push({ age: p.age, text: t, ic: "🗂️", tag: "argent" });
  } });
act({ id: "p_place", slot: "parloir", ic: "📈", l: "Faire placer ton liquide", d: "Ton gérant place un quart de ton argent disponible dans un fonds indiciel, pour 2 % de frais.", cost: () => 0, ok: (g, p) => !!manager(p) && p.cash >= 4000,
  run: (g, p) => {
    const m = manager(p); if (theft(g, p, m)) return;
    const amt = Math.floor(p.cash * 0.25 * 0.98); if (amt < 500) return;
    p.cash -= Math.floor(p.cash * 0.25);
    let a = p.assets.find((x) => x.kind === "etf" && x.liquid !== false && x.pool);
    if (!a) { const R = require("./rules"); a = { id: "a" + (++p.assetSeq), kind: "etf", name: R.ASSET_KINDS.etf.l, value: 0, cost: 0, upkeep: 0, income: 0, pool: true }; p.assets.push(a); }
    a.value += amt; a.cost += amt;
    p.yearLog.push("📈 " + m.name + " place " + fmt(amt) + " de ton argent dans un fonds indiciel.");
  } });
act({ id: "p_achat", slot: "parloir", ic: "🏪", l: "Faire acheter une affaire dehors", d: "Ton gérant achète pour toi l'une des offres de l'année, à un prix que tes moyens permettent.", cost: () => 0,
  ok: (g, p) => !!manager(p) && p.age >= 18 && !p.bankrupt && !!pickOffer(g, p),
  run: (g, p) => {
    const m = manager(p); if (theft(g, p, m)) return;
    const o = pickOffer(g, p); if (!o) return;
    const r = require("./placements").buy(g, p, { oid: o.oid, credit: false });
    if (r && r.ok) p.yearLog.push("🏪 " + m.name + " achète " + o.name + " pour toi, pendant que tu es enfermé(e).");
  } });
act({ id: "p_dette", slot: "parloir", ic: "💳", l: "Faire rembourser tes dettes", d: "Ton gérant verse la moitié de ton argent disponible à tes créanciers, les intérêts s'arrêtent d'autant.", cost: () => 0, ok: (g, p) => !!manager(p) && p.debt > 0 && p.cash >= 3000,
  run: (g, p) => {
    const m = manager(p); if (theft(g, p, m)) return;
    const amt = Math.min(Math.ceil(p.debt), Math.floor(p.cash * 0.5)); if (amt < 1) return;
    p.cash -= amt; p.debt -= amt;
    p.yearLog.push("💳 " + m.name + " rembourse " + fmt(amt) + " de tes dettes.");
  } });
function pickOffer(g, p) {
  const offs = require("./placements").ensureOffers(g, p).filter((o) => o.cost <= p.cash * 0.6 && p.cash - o.cost >= 8000);
  if (!offs.length) return null;
  return offs.sort((a, b) => b.cost - a.cost)[0];
}

// les affaires
AFF_KEYS.forEach((k) => {
  const A = AFF[k];
  act({ id: "a_" + k, slot: "affaires", ic: A.ic, ill: true,
    l: (p) => ((X(p).aff[k] || 0) === 0 ? "Lancer " : "Développer ") + A.l.toLowerCase() + " (niveau " + ((X(p).aff[k] || 0) + 1) + ")",
    d: (p) => A.d, cost: (p) => A.cost[X(p).aff[k] || 0],
    ok: (g, p) => affOn(p) && (X(p).aff[k] || 0) < 3,
    run: (g, p) => {
      const x = X(p), S = JU.pris(p); const lvl = (x.aff[k] || 0) + 1; x.aff[k] = lvl; S.rep += 3 + lvl;
      const t = lvl === 1 ? "🕶️ Tu mets la main sur " + A.l.toLowerCase() + ". Les autres détenus savent désormais à qui parler." : "🕶️ Tu fais grossir " + A.l.toLowerCase() + ", niveau " + lvl + ". Les affaires sont bonnes.";
      p.yearLog.push(t); p.journal.push({ age: p.age, text: t, ic: A.ic, tag: "justice" });
      if (statusIdx(p) === 4 && !x.king) { x.king = 1; p.flags.roi_prison = 1; g.news(p, "👑 " + p.name + " règne désormais sur toute la prison.", "crime"); }
    } });
});
act({ id: "a_garde", slot: "affaires", ic: "🛡️", ill: true, l: "Payer des gardes du corps et des surveillants", d: () => "Cette année, les clans rivaux et la fouille auront beaucoup de mal à t'atteindre.", cost: (p) => 3000 + affLevels(p) * 1500, ok: (g, p) => affOn(p) && affLevels(p) > 0,
  run: (g, p) => { X(p).guard = g.round; p.yearLog.push("🛡️ Tes hommes et deux surveillants veillent sur tes affaires cette année."); } });

// l'atelier
Object.keys(ATL).forEach((k) => {
  act({ id: "t_" + k, slot: "atelier", ic: ATL[k].ic, l: "Monter " + ATL[k].art, d: () => ATL[k].d, cost: () => ATL_COST[0],
    ok: (g, p) => (JU.pris(p).uAtl || 0) > 0 && !X(p).atl,
    run: (g, p) => { const x = X(p), S = JU.pris(p); x.atl = { k, lvl: 1, form: 0, made: 0, put: ATL_COST[0] }; S.dossier += 6; S.conduct = (S.conduct || 0) + 1;
      const t = "🏭 " + ATL[k].l + " ouvre ses portes dans l'établissement. L'administration te regarde d'un autre œil."; p.yearLog.push(t); p.journal.push({ age: p.age, text: t, ic: ATL[k].ic, tag: "travail" }); } });
});
act({ id: "t_dev", slot: "atelier", ic: "🏗️", l: "Agrandir l'atelier", d: () => "Plus de machines et plus de détenus employés. Le rendement monte nettement.", cost: (p) => ATL_COST[(X(p).atl || { lvl: 1 }).lvl] || 0, ok: (g, p) => !!X(p).atl && X(p).atl.lvl < 3,
  run: (g, p) => { const a = X(p).atl; a.put += ATL_COST[a.lvl]; a.lvl++; p.yearLog.push("🏗️ L'atelier s'agrandit, niveau " + a.lvl + ". Les commandes arrivent."); } });
act({ id: "t_form", slot: "atelier", ic: "🎓", l: "Former des détenus au métier", d: () => "Tu paies des formations. Ton atelier produit mieux et ton dossier de réinsertion s'étoffe.", cost: () => 1500, ok: (g, p) => !!X(p).atl && X(p).atl.form < 3,
  run: (g, p) => { const a = X(p).atl, S = JU.pris(p); a.form++; S.dossier += 8; p.stats.repute = clamp(p.stats.repute + 2, 0, 100); p.yearLog.push("🎓 Tes détenus formés sortent un meilleur travail. Ton nom circule dans l'administration."); } });

// l'organisation
const orgOk = (p) => !!p.org && p.org.rank >= 2;
act({ id: "o_terr", slot: "orga", ic: "🗺️", ill: true, l: "Étendre le territoire", d: () => "Tu ordonnes de prendre un quartier à un réseau voisin. Gros gain si ça passe, mais ton lieutenant doit suivre.", cost: (p) => 6000 * ((p.org ? p.org.rank : 0) + 1), ok: (g, p) => orgOk(p),
  run: (g, p) => {
    const x = X(p), S = JU.pris(p), rng = g.rng; x.order = g.round;
    const win = rng() < clamp(0.5 + x.lt / 250, 0.3, 0.85);
    if (win) {
      const gain = Math.round(14000 * (1 + p.org.rank * 0.6) * (0.6 + 0.8 * rng()));
      JU.addDirty(p, gain); S.rep += 4; x.lt = clamp(x.lt + 8, 0, 100);
      let t = "🗺️ Tes hommes prennent un nouveau quartier. " + fmt(gain) + " de plus dans les caisses.";
      if (p.org.rank < 4 && rng() < 0.12) { p.org.rank++; t += " Tu montes en grade."; }
      p.yearLog.push(t); p.journal.push({ age: p.age, text: t, ic: "🗺️", tag: "justice" });
    } else {
      S.rep = Math.max(0, S.rep - 3); x.lt = clamp(x.lt - 10, 0, 100); S.dossier -= 5;
      p.yearLog.push("🗺️ L'opération tourne mal, des hommes tombent et ton nom est cité par la police.");
      if (rng() < 0.15 && p.prison) { p.prison.left++; p.prison.total++; p.yearLog.push("⚖️ La justice y voit ta main, une année s'ajoute à ta peine."); }
    }
  } });
act({ id: "o_cotis", slot: "orga", ic: "💼", l: "Faire remonter les cotisations", d: () => "Ton réseau t'envoie sa part. Si ton lieutenant te sent faible, il en garde un peu.", cost: () => 0, ok: (g, p) => orgOk(p),
  run: (g, p) => {
    const x = X(p), rng = g.rng; x.order = g.round;
    let gain = Math.round(3000 * (p.org.rank + 1) * (0.7 + 0.6 * rng()));
    if (x.lt < 45 && rng() < 0.4) { gain = Math.round(gain * 0.5); x.lt = clamp(x.lt - 5, 0, 100); p.yearLog.push("💼 Ton lieutenant a gardé une part pour lui."); }
    JU.addDirty(p, gain); x.lt = clamp(x.lt + 3, 0, 100);
    p.yearLog.push("💼 Les cotisations de ton réseau t'apportent " + fmt(gain) + " en liquide.");
  } });
act({ id: "o_regl", slot: "orga", ic: "🤫", l: "Faire passer un message au réseau", d: () => "Tu rappelles à tous qui commande. Ton lieutenant se range, mais les écoutes peuvent te trahir.", cost: () => 0, ok: (g, p) => orgOk(p),
  run: (g, p) => {
    const x = X(p), S = JU.pris(p), rng = g.rng; x.order = g.round;
    x.lt = clamp(x.lt + 15, 0, 100); S.rep += 3;
    p.yearLog.push("🤫 Ton message passe. Le réseau se range derrière toi.");
    if (rng() < 0.2 && p.prison) { S.dossier -= 8; p.prison.left++; p.prison.total++; p.yearLog.push("🎧 Une écoute a tout capté. Une année s'ajoute à ta peine."); }
  } });

const actById = (id) => ACTS.find((a) => a.id === id);
const val = (v, p) => (typeof v === "function" ? v(p) : v);
function canAfford(p, a) { const c = a.cost(p); return c <= 0 || p.cash + (a.ill ? JU.dirty(p) : 0) >= c; }
function pay(p, a) {
  const c = a.cost(p); if (c <= 0) return true;
  if (!canAfford(p, a)) return false;
  if (a.ill) JU.pay(p, c, true); else p.cash -= c;
  return true;
}

// ---------- ce que le joueur voit ----------
function offer(g, p) {
  if (!p.prison || p.age < 18) return [];
  assign(g, p);
  if (X(p).iso === g.round) return [];
  const out = [];
  Object.keys(SLOTS).forEach((slot) => {
    const acts = ACTS.filter((a) => a.slot === slot && a.ok(g, p)).map((a) => ({ id: a.id, l: val(a.l, p), ic: a.ic, d: val(a.d, p), cost: a.cost(p), ill: !!a.ill, can: canAfford(p, a) }));
    if (acts.length) out.push({ slot, l: SLOTS[slot].l, ic: SLOTS[slot].ic, d: SLOTS[slot].d, acts });
  });
  return out;
}
function validate(g, p, list) {
  if (!p.prison || !Array.isArray(list)) return [];
  const offs = offer(g, p); const byId = {};
  offs.forEach((s) => s.acts.forEach((a) => { byId[a.id] = { slot: s.slot, a }; }));
  const used = new Set(), out = []; let cash = p.cash, dirt = JU.dirty(p);
  for (const raw of list.slice(0, 8)) {
    const id = String(raw), e = byId[id]; if (!e || used.has(e.slot)) continue;
    const c = e.a.cost; const fromD = e.a.ill ? Math.min(dirt, c) : 0;
    if (cash + fromD < c) continue;
    dirt -= fromD; cash -= c - fromD; used.add(e.slot); out.push(id);
  }
  return out;
}
function exec(g, p, ids) {
  if (!p.prison || !ids || !ids.length) return;
  ids.forEach((id) => {
    const a = actById(id); if (!a || !a.ok(g, p) || !pay(p, a)) return;
    a.run(g, p);
  });
}

// la fiche de la cellule, pour l'écran
function view(g, p) {
  if (!p.prison || p.age < 18) return null;
  assign(g, p);
  const x = X(p), S = JU.pris(p), pr = prisonOf(p), m = manager(p), st = statusIdx(p);
  return {
    name: pr.n, country: pr.c, info: pr.d, status: STATUS[st][0], next: STATUS[st + 1] ? STATUS[st + 1][0] : null,
    phone: (S.phone || 0) > 0, vip: (S.vip || 0) > 0, iso: x.iso === g.round,
    mgr: m ? { name: m.name, word: loyWord(m.loy) } : null,
    aff: affOn(p) ? AFF_KEYS.map((k) => ({ id: k, ic: AFF[k].ic, l: AFF[k].l, lvl: x.aff[k] || 0 })) : null,
    atl: x.atl ? { l: ATL[x.atl.k].l, ic: ATL[x.atl.k].ic, lvl: x.atl.lvl, form: x.atl.form, made: Math.round(x.atl.made) } : null,
    lt: p.org ? { word: x.lt >= 70 ? "fidèle" : x.lt >= 45 ? "correct" : x.lt >= 30 ? "inquiet" : "prêt à te trahir" } : null,
    slots: offer(g, p),
  };
}

// ---------- chaque année ----------
const MATES = [
  { id: "escroc", w: 3, ic: "💼", t: "Un escroc financier partage ta cellule. En quelques mois, il t'explique comment faire travailler un capital sans lever le nez. Ton gérant te paraîtra moins dépassé.",
    run: (g, p) => { X(p).perks.fin = 1; mod(g, p, { pro: { skill: 4, net: 3 } }); } },
  { id: "hacker", w: 2, ic: "💻", t: "Un pirate informatique, arrêté à vingt ans, te prend sous son aile. Il sait cacher un portable mieux que personne, et te laisse miser sur l'un de ses coups.",
    run: (g, p) => { X(p).perks.hack = 1; JU.addDirty(p, rint(g.rng, 4000, 15000)); mod(g, p, { pro: { skill: 3 } }); } },
  { id: "braqueur", w: 2, ic: "🔫", t: "Un ancien braqueur de fourgons, la soixantaine tranquille, te raconte ses meilleurs coups. Tu n'oublieras rien, ni les plans ni les erreurs.",
    run: (g, p) => { X(p).perks.braq = 1; p.flags.mate_braqueur = 1; JU.pris(p).plan = clamp((JU.pris(p).plan || 0) + 12, 0, 100); mod(g, p, { pro: { net: 3, heat: 2 } }); } },
  { id: "politique", w: 1.5, ic: "🏛️", t: "Un ancien ministre tombé pour détournement de fonds occupe la cellule voisine. Il connaît tous les rouages de la justice et te dicte des lettres qui font mouche.",
    run: (g, p) => { X(p).perks.pol = 1; const S = JU.pris(p); S.dossier = clamp((S.dossier || 0) + 15, 0, 100); if (g.rng() < 0.3 && p.prison.left > 1) { p.prison.left--; p.yearLog.push("📜 Une de ses lettres fait réduire ta peine d'un an."); } mod(g, p, { pro: { net: 5 } }); } },
  { id: "medecin", w: 2, ic: "🩺", t: "Un médecin radié te soigne à sa façon et te remet sur pied. Tu dors mieux, tu manges mieux et tu te sens mieux.",
    run: (g, p) => { p.stats.sante = clamp(p.stats.sante + 8, 0, 100); p.stats.bonheur = clamp(p.stats.bonheur + 4, 0, 100); } },
  { id: "perceur", w: 0.8, ic: "🪚", t: "Un évadé repris, que tout le monde appelle Le Perceur, t'enseigne les failles de l'établissement. Si un jour tu veux sortir par le mur, tu sauras par où.",
    run: (g, p) => { X(p).perks.perce = 1; JU.pris(p).plan = clamp((JU.pris(p).plan || 0) + 25, 0, 100); } },
  { id: "caid", w: 0.6, ic: "🧓", cond: (p) => !JU.pris(p).gang && JU.pris(p).rep >= 15, t: "Un vieux caïd de Marseille, respecté de tous, te remarque et te prend sous sa protection. Ses amis dehors se souviendront de toi.",
    run: (g, p) => { const S = JU.pris(p); S.rep += 25; S.gang = JU.orgName(g); p.yearLog.push("🕴️ Tu fais désormais partie de " + S.gang + "."); } },
];
function mod(g, p, fx) { require("./fx").applyFx(g, p, fx, { slots: {}, vals: {}, hard: true }); }
function meet(g, p) {
  const x = X(p);
  const pool = MATES.filter((m) => !x.perks[m.id] && (!m.cond || m.cond(p)));
  if (!pool.length) return false;
  const tot = pool.reduce((s, m) => s + m.w, 0); let r = g.rng() * tot, m = pool[0];
  for (const y of pool) { r -= y.w; if (r <= 0) { m = y; break; } }
  p.yearLog.push(m.ic + " " + m.t);
  p.journal.push({ age: p.age, text: m.t, ic: m.ic, tag: "justice" });
  m.run(g, p);
  return true;
}

function yearly(g, p, rep) {
  const x = assign(g, p), S = JU.pris(p), pr = prisonOf(p), rng = g.rng;
  const L = (t) => rep.lines.push(t);
  const vip = (S.vip || 0) > 0;
  const guard = x.guard === g.round ? 0.25 : 1;
  // le quartier VIP coûte cher chaque année
  if (vip) {
    if (p.cash + JU.dirty(p) >= 25000) { JU.pay(p, 25000, true); p.stats.sante = clamp(p.stats.sante + 2, 0, 100); p.stats.bonheur = clamp(p.stats.bonheur + 3, 0, 100); L("🛋️ Ton quartier aménagé coûte 25 000 € cette année. Tu y vis presque comme dehors."); }
    else { S.vip = 0; L("🛋️ Tu ne peux plus payer le quartier aménagé et tu retournes en détention normale."); }
  }
  // les affaires
  const st = statusIdx(p);
  let tot = 0, raid = false;
  if (x.iso !== g.round) {
    AFF_KEYS.forEach((k) => {
      const lvl = x.aff[k] || 0; if (!lvl) return; const A = AFF[k];
      let inc = A.inc[lvl - 1] * pr.corr * (1 + st * 0.07) * (vip ? 0.7 : 1);
      if (k === "paris") inc *= rng() < 0.7 ? 1.6 * (0.7 + 0.6 * rng()) : -0.5 * (0.7 + 0.6 * rng());
      else inc *= 0.6 + 0.8 * rng();
      if (k === "prets" && rng() < 0.12) { p.stats.sante = clamp(p.stats.sante - rint(rng, 4, 10), 0, 100); L("🩹 Un mauvais payeur t'a laissé un souvenir."); }
      inc = Math.round(inc); tot += inc; JU.addDirty(p, inc);
    });
    if (tot !== 0) L("🕶️ Tes affaires dans la prison " + (tot > 0 ? "ont rapporté " + fmt(tot) + " en liquide." : "ont coûté " + fmt(-tot) + " cette année."));
    // la buanderie lave
    const bl = x.aff.buanderie || 0;
    if (bl && JU.dirty(p) >= 1000) { const a = Math.min(JU.dirty(p), AFF.buanderie.wash[bl - 1]); const r = JU.launder(g, p, a, AFF.buanderie.fee[bl - 1]); L("🧺 La buanderie lave " + fmt(r.used) + " et tu en récupères " + fmt(r.net) + " bien propres."); }
    // un rival prend une affaire
    const rv = affLevels(p) > 0 && rng() < 0.07 * pr.dang * guard * (vip ? 0.4 : 1) * (1 - st * 0.06);
    if (rv) {
      const ks = AFF_KEYS.filter((k) => x.aff[k] > 0); const k = ks[Math.floor(rng() * ks.length)];
      x.aff[k]--; raid = true; S.rep = Math.max(0, S.rep - 4);
      L("⚔️ Un clan rival s'attaque à " + AFF[k].l.toLowerCase() + ". " + (x.aff[k] === 0 ? "Tu perds l'affaire." : "Elle perd un niveau."));
    }
  }
  // l'atelier
  if (x.atl) {
    const a = x.atl, A = ATL[a.k];
    let inc = A.inc[a.lvl - 1] * (1 + 0.15 * a.form) * pr.work * (1 - A.wob / 2 + A.wob * rng());
    inc = Math.round(inc); p.cash += inc; a.made += inc;
    S.dossier = clamp((S.dossier || 0) + 4 + (A.bonus || 0) * 2, 0, 100); S.conduct = (S.conduct || 0) + 0.3;
    p.stats.repute = clamp(p.stats.repute + 1, 0, 100); p.stats.bonheur = clamp(p.stats.bonheur + 1, 0, 100);
    L("🏭 Ton " + A.l.toLowerCase() + " a rapporté " + fmt(inc) + " en argent propre.");
  }
  // l'organisation
  if (p.org && p.org.rank >= 2) {
    if (x.order === g.round) x.lt = clamp(x.lt + 2, 0, 100); else x.lt = clamp(x.lt - 7, 0, 100);
    if (x.lt < 30 && rng() < 0.35) {
      if (rng() < 0.5 && JU.dirty(p) > 2000) { const cut = Math.round(JU.dirty(p) * 0.25); JU.addDirty(p, -cut); L("🗡️ Ton lieutenant te trahit et disparaît avec " + fmt(cut) + " de ta caisse."); }
      else { p.org.rank = Math.max(1, p.org.rank - 1); L("🗡️ Ton lieutenant prend la place que tu laissais vide. Tu perds un grade."); }
      x.lt = 60; g.news(p, "🗡️ Un lieutenant de " + p.org.name + " renverse son chef pendant qu'il est en prison.", "crime");
    }
  }
  // le portable caché
  if ((S.phone || 0) > 0) {
    const prob = clamp(pr.search * 0.55 + (x.aff.portables ? 0.05 : 0), 0, 0.6) * (vip ? 0.5 : 1) * (x.perks.hack ? 0.5 : 1) * ((S.bribed || 0) > 0 ? 0.75 : 1) * guard;
    if (rng() < prob) {
      S.phone = 0; S.dossier = clamp((S.dossier || 0) - 10, 0, 100);
      L("📵 Une fouille trouve ton portable caché. Il est confisqué et ton dossier en prend un coup.");
      if (rng() < 0.3 && p.prison) { p.prison.left++; p.prison.total++; L("⚖️ L'administration ajoute une année à ta peine."); }
    }
  }
  // la vie de l'établissement
  if (x.iso === g.round) { p.stats.bonheur = clamp(p.stats.bonheur - 8, 0, 100); p.stats.sante = clamp(p.stats.sante - 3, 0, 100); L("🔇 Cette année, tu es à l'isolement. Rien ne sort de ta cellule."); }
  const dang = pr.dang * (vip ? 0.25 : 1);
  const r = rng();
  const pEmeute = 0.08 * dang, pFouille = 0.1, pTransfert = 0.06, pIso = (S.conduct || 0) < 0 || S.rep > 60 ? 0.08 * (vip ? 0.2 : 1) : 0.02, pMate = 0.2;
  let c = pEmeute;
  if (r < c) {
    const protect = (S.bribed || 0) > 0 || st >= 3;
    if (protect) { S.rep += 3; L("🔥 Une émeute éclate dans l'établissement. Tes hommes tiennent ton aile et ton nom gagne en poids."); }
    else { p.stats.sante = clamp(p.stats.sante - rint(rng, 6, 15), 0, 100); S.dossier = clamp((S.dossier || 0) - 5, 0, 100); L("🔥 Une émeute éclate dans l'établissement. Tu t'en sors avec des blessures et une note au dossier."); }
  } else if (r < (c += pFouille)) {
    if (JU.dirty(p) > 1000 && rng() < 0.5) { const cut = Math.round(JU.dirty(p) * 0.15); JU.addDirty(p, -cut); L("🔎 Une fouille générale met la main sur " + fmt(cut) + " d'argent caché dans ta cellule."); }
    else L("🔎 Une fouille générale retourne l'aile. Tu n'as rien à te reprocher cette fois.");
  } else if (r < (c += pTransfert)) {
    const other = PRISONS.filter((q) => q.id !== x.pid); const np = other[Math.floor(rng() * other.length)];
    x.pid = np.id; S.phone = 0;
    AFF_KEYS.forEach((k) => { if (x.aff[k] > 1) x.aff[k]--; });
    if (x.atl && x.atl.lvl > 1) x.atl.lvl--;
    S.rep = Math.max(0, S.rep - 8);
    L("🚐 Du jour au lendemain, tu es transféré(e) à " + np.n + ". Tes affaires y perdent du poids et ton portable reste derrière toi.");
  } else if (r < (c += pIso)) { x.iso = g.round + 1; L("🔇 Un rapport de trop, l'administration te promet l'isolement l'an prochain."); }
  else if (r < (c += pMate)) meet(g, p);
  // les années passent aussi pour la peine, mais une bonne conduite et un atelier comptent
  if (x.atl && S.dossier >= 40 && p.prison.left > 2 && rng() < 0.08) { p.prison.left--; L("📜 Ton travail à l'atelier pèse dans la balance. Ta peine est réduite d'un an."); }
}

// ---------- entrée et sortie ----------
function onSentence(g, p) { assign(g, p); }
function onRelease(g, p, rep) {
  const x = X(p), S = JU.pris(p), L = (t) => rep.lines.push(t);
  if (x.atl) {
    const a = x.atl, A = ATL[a.k];
    const value = Math.round(a.put + 14000 * a.lvl);
    p.assets.push({ id: "a" + (++p.assetSeq), kind: "entreprise", name: A.l + " (née en prison)", ic: A.ic, value, cost: a.put, upkeep: 0, income: Math.round(A.inc[a.lvl - 1] * 0.7) });
    p.stats.repute = clamp(p.stats.repute + 3 + a.lvl, 0, 100); p.flags.reinsertion = 1; p.flagTtl.reinsertion = 12;
    L("🏭 À ta sortie, ton atelier t'attend. C'est désormais une vraie entreprise valant " + fmt(value) + ", et on cite ton parcours en exemple.");
    p.journal.push({ age: p.age, text: "Tu sors de prison avec une entreprise née dans ta cellule.", ic: A.ic, tag: "travail" });
  }
  const lv = affLevels(p);
  if (lv > 0) {
    const gain = Math.round(lv * 3000 * (1 + statusIdx(p) * 0.4));
    JU.addDirty(p, gain);
    L("🕶️ Un homme de confiance reprend tes affaires dans la prison et te remet " + fmt(gain) + " en liquide pour solde de tout compte.");
  }
  if (statusIdx(p) >= 3) p.stats.repute = clamp(p.stats.repute, 0, 100);
}

// effets appelés par les options de la rubrique Mon métier
function fx(g, p, v) {
  if (!v || !p.prison) return;
  if (v.op === "mate") { if (!meet(g, p)) p.yearLog.push("🚶 Tu as déjà tout vu dans cette cour. Aucun nouveau visage ne t'apprend quelque chose."); }
  else if (v.op === "affInit") { const x = X(p); if (!(x.aff.cantine > 0)) x.aff.cantine = 1; }
}

// ---------- les robots ----------
function botPick(g, p) {
  if (!p.prison) return [];
  const offs = offer(g, p), rng = g.rng, out = [];
  const app = require("./cerveau").appetite(g, p);
  const ok = (s) => s.acts.filter((a) => a.can);
  offs.forEach((s) => {
    const list = ok(s); if (!list.length) return;
    let pick = null;
    if (s.slot === "parloir") {
      if (rng() < 0.7) { const w = list.map((a) => (a.id === "p_gere" ? 3 : a.id === "p_dette" ? 3.5 : a.id === "p_place" ? 1.5 : 0.8 + app * 0.3)); pick = weighted(rng, list, w); }
    } else if (s.slot === "affaires") {
      if (rng() < 0.35 + app * 0.25) { const cheap = list.filter((a) => a.id !== "a_garde" || rng() < 0.3); pick = cheap.length ? cheap[Math.floor(rng() * cheap.length)] : null; }
    } else if (s.slot === "atelier") {
      if (rng() < 0.75 - app * 0.2) pick = list.find((a) => a.id === "t_dev") || list.find((a) => a.id === "t_form") || list[Math.floor(rng() * list.length)];
    } else if (s.slot === "orga") {
      if (rng() < 0.6) pick = list[Math.floor(rng() * list.length)];
    }
    if (pick) out.push(pick.id);
  });
  return validate(g, p, out);
}
function weighted(rng, list, w) { const t = w.reduce((a, b) => a + b, 0); let r = rng() * t; for (let i = 0; i < list.length; i++) { r -= w[i]; if (r <= 0) return list[i]; } return list[list.length - 1]; }

module.exports = { PRISONS, AFF, ATL, SLOTS, offer, validate, exec, view, yearly, onSentence, onRelease, fx, botPick, manager, statusIdx, hasPhone: (p) => !!(p.pris && p.pris.phone > 0) };
