"use strict";
// Le cerveau des joueurs automatiques.
// Chaque personnalité a des envies précises (argent, réputation, bonheur, santé, amour, honnêteté, goût du danger, soif de pouvoir).
// Le réglage de caractère des IA (sages, piquants, sans pitié) change leur goût du risque, leur dureté
// et surtout leur netteté, c'est à dire à quel point elles vont jusqu'au bout de ce qu'elles veulent.
// Aucun texte ici n'est affiché aux joueurs.
const PERSO = require("./persona");
const C = require("./core");

const PSY = {
  requin: { money: 1.6, repute: 0.9, joy: 0.4, health: 0.4, honest: -0.3, love: 0.2, danger: 1.3, power: 1.6 },
  comptable: { money: 1.3, repute: 0.4, joy: 0.5, health: 0.9, honest: 0.5, love: 0.3, danger: 0.3, power: 0.2 },
  bagarreur: { money: 0.6, repute: 0.8, joy: 0.6, health: 0.2, honest: -0.1, love: 0.3, danger: 1.6, power: 1.1 },
  seductrice: { money: 0.8, repute: 0.8, joy: 1, health: 0.5, honest: -0.1, love: 1.6, danger: 0.9, power: 0.6 },
  parrain: { money: 1.5, repute: 0.5, joy: 0.3, health: 0.4, honest: -0.8, love: 0.2, danger: 1.4, power: 2 },
  reveur: { money: 0.3, repute: 0.3, joy: 1.5, health: 0.7, honest: 0.3, love: 1, danger: 0.5, power: 0.1 },
  loyale: { money: 0.5, repute: 0.7, joy: 1.1, health: 0.8, honest: 0.8, love: 1.5, danger: 0.3, power: 0.1 },
  flambeur: { money: 1.1, repute: 0.6, joy: 1.2, health: 0.3, honest: -0.1, love: 0.7, danger: 2.2, power: 0.5 },
  vengeur: { money: 0.6, repute: 0.8, joy: 0.3, health: 0.3, honest: -0.3, love: 0.3, danger: 1.2, power: 1.4 },
  opportuniste: { money: 1.4, repute: 0.7, joy: 0.5, health: 0.5, honest: -0.5, love: 0.4, danger: 1.1, power: 1 },
  sage: { money: 0.5, repute: 0.6, joy: 1.2, health: 1.3, honest: 1, love: 0.8, danger: 0.2, power: 0.1 },
  chaos: { money: 1, repute: 0.7, joy: 0.9, health: 0.7, honest: 0, love: 0.8, danger: 1.2, power: 0.8 },
};
// ce que chaque personnalité aime comme domaine de vie, 1 par défaut
const DOMS = {
  requin: { business: 2.2, social: 1.2, intel: 1.2, order: 1.2 },
  comptable: { business: 2, intel: 1.6, order: 1.2 },
  bagarreur: { sport: 2.4, order: 1.8, crime: 1.4 },
  seductrice: { screen: 1.8, music: 2, arts: 1.6, social: 1.8, cuisine: 1.3 },
  parrain: { crime: 2.8, business: 1.6, jeu: 1.6, order: 1.2 },
  reveur: { arts: 2.4, music: 2, nature: 1.6, screen: 1.2, hands: 1.2 },
  loyale: { care: 2.2, social: 1.6, cuisine: 1.4, hands: 1.2 },
  flambeur: { jeu: 2.6, music: 1.4, sport: 1.4, screen: 1.3, crime: 1.2 },
  vengeur: { order: 1.8, crime: 1.6, intel: 1.3, sport: 1.2 },
  opportuniste: { business: 1.8, social: 1.6, crime: 1.3, tech: 1.3 },
  sage: { intel: 2, care: 1.8, nature: 1.6, arts: 1.2 },
  chaos: {},
};
// les actes qui changent le monde, goût de chaque personnalité, 1 sans avis
const POWER = {
  arm_op: { requin: 1.5, bagarreur: 2, parrain: 1.5, vengeur: 1.5, sage: 0.3, loyale: 0.4, reveur: 0.3, comptable: 0.6 },
  arm_guerre: { requin: 2.4, bagarreur: 3, parrain: 2, vengeur: 2.6, opportuniste: 1.6, flambeur: 1.5, sage: 0, loyale: 0.1, reveur: 0.05, comptable: 0.2, seductrice: 0.3 },
  arm_paix: { sage: 3, loyale: 3, reveur: 2.5, comptable: 2, seductrice: 1.5, requin: 0.3, bagarreur: 0.15, parrain: 0.2, vengeur: 0.1 },
  arm_coup: { parrain: 3, requin: 2.4, vengeur: 2, bagarreur: 1.8, opportuniste: 2, flambeur: 1.4, sage: 0, loyale: 0, reveur: 0.05, comptable: 0.2 },
  pol_loi: { vengeur: 1.6, loyale: 1.4, sage: 1.3, reveur: 1.3, requin: 0.2, parrain: 0.1, comptable: 0.5 },
  pol_relance: { loyale: 2, sage: 1.6, seductrice: 1.6, reveur: 1.4, requin: 0.8 },
  pol_impot: { vengeur: 2, bagarreur: 1.4, loyale: 0.8, requin: 0.4, parrain: 0.2, comptable: 0.5 },
  pol_grace: { loyale: 2, parrain: 2.4, reveur: 1.6, sage: 1.4, vengeur: 0.3 },
  ban_taux: { flambeur: 2, requin: 1.5, opportuniste: 1.6, comptable: 0.6, sage: 0.8 },
  ban_krach: { requin: 2.6, parrain: 2.2, opportuniste: 2.4, vengeur: 1.6, flambeur: 1.6, comptable: 0.2, sage: 0, loyale: 0, reveur: 0.05 },
  ban_renflouer: { loyale: 2, sage: 2, comptable: 2, requin: 0.6, parrain: 0.4 },
  med_scoop: { vengeur: 2, opportuniste: 1.8, requin: 1.4, bagarreur: 1.2, loyale: 0.6, sage: 0.6 },
  med_campagne: { requin: 1.8, opportuniste: 1.6, parrain: 1.8, vengeur: 1.6, seductrice: 1.4 },
  tec_ia: { requin: 1.6, comptable: 1.4, reveur: 1.2, sage: 1.2, opportuniste: 1.4 },
  tec_fuite: { parrain: 2.6, opportuniste: 2.4, vengeur: 2, requin: 1.4, sage: 0, loyale: 0, comptable: 0.1 },
  spo_jeux: { seductrice: 1.6, flambeur: 1.6, bagarreur: 1.4, loyale: 1.4, requin: 1.2 },
  sci_monde: { sage: 2.4, reveur: 1.8, comptable: 1.6, loyale: 1.4, requin: 0.8 },
};

// amb, l'ambition professionnelle. Elle pèse sur les étapes de carrière et sur la vitesse des promotions
const STYLE = {
  sage: { risk: 0.45, sharp: 1.1, ruth: 0.1, amb: 0.4 },
  piquant: { risk: 1, sharp: 1.8, ruth: 0.6, amb: 1 },
  enfer: { risk: 1.55, sharp: 4.2, ruth: 1.5, amb: 1.75 },
};
// Le réglage du salon donne la tendance, chaque robot tire son propre caractère autour d'elle. Une table n'est donc jamais faite de robots tous pareils.
const MIX = { sage: [["sage", 0.74], ["piquant", 0.21], ["enfer", 0.05]], piquant: [["sage", 0.33], ["piquant", 0.4], ["enfer", 0.27]], enfer: [["enfer", 0.72], ["piquant", 0.21], ["sage", 0.07]] };
function rollStyle(g) { const m = MIX[(g.settings && g.settings.aiStyle) || "piquant"] || MIX.piquant; let r = g.rng(); for (const [id, w] of m) { r -= w; if (r <= 0) return id; } return m[0][0]; }
const sid = (g, p) => (p && p.aiStyle) || (g.settings && g.settings.aiStyle) || "piquant";
const styleOf = (g, p) => STYLE[sid(g, p)] || STYLE.piquant;
const isHell = (g, p) => sid(g, p) === "enfer";
// Tout le monde ne vise pas le sommet. Un robot peut être content de son poste, le palier dépend de son caractère
const CONTENT = { sage: 0.8, piquant: 0.3, enfer: 0.04 };
const settled = (g, p) => { if (!p || !p.bot || !p.plaf || !p.job) return false; const T = require("./rules").TRACKS[p.job.track]; return !!T && (p.job.level + 1) / T.levels.length >= p.plaf; };
// ambition d'un robot, de 0,25 à 2,4. Un vrai joueur reste à 1
const ambition = (g, p) => (p && p.bot && p.persona ? clamp(styleOf(g, p).amb * (0.72 + psy(p).power * 0.3) * (p.ambK || 1) * (settled(g, p) ? 0.08 : 1), 0.02, 2.4) : 1);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// le profil d'un joueur, avec un peu de hasard stable pour l'électron libre
function psy(p) {
  const id = p && p.persona && p.persona.id;
  const base = PSY[id] || PSY.chaos;
  if (id !== "chaos") return base;
  const s = (p.persona.seed || 1);
  const j = (k) => 0.5 + (((s * (k + 3) * 7919) % 100) / 100) * 1.3;
  return { money: j(1), repute: j(2), joy: j(3), health: j(4), honest: j(5) - 0.9, love: j(6), danger: j(7) * 1.4, power: j(8) };
}
// le goût du danger, multiplié par le caractère général des IA
const appetite = (g, p) => psy(p).danger * styleOf(g, p).risk;
const ruthless = (g, p) => clamp((psy(p).power * 0.5 + (1 - psy(p).honest) * 0.4 + psy(p).danger * 0.3) * styleOf(g, p).ruth, 0, 3);

// Tirage pondéré. La netteté élève les poids à une puissance, ce qui rend l'IA décidée, voire sans demi-mesure.
function sample(g, items, wf, sharp, p) {
  if (!items.length) return null;
  const k = sharp === undefined ? styleOf(g, p).sharp : sharp;
  const ws = items.map((x) => Math.pow(Math.max(1e-6, Number(wf(x)) || 0), k));
  const tot = ws.reduce((a, b) => a + b, 0);
  let r = g.rng() * tot;
  for (let i = 0; i < items.length; i++) { r -= ws[i]; if (r <= 0) return items[i]; }
  return items[items.length - 1];
}

function num(v, p, g) { try { v = typeof v === "function" ? v(p, g) : v; } catch (e) { return 0; } return typeof v === "number" && isFinite(v) ? v : 0; }

// un ambitieux vise les métiers qui mènent très haut, un gentil préfère souvent une vie simple
const PRESTIGE = { politique: 3.4, droit: 2.8, sante: 2.6, science: 2.6, militaire: 2 };
function glam(track) { if (PRESTIGE[track]) return PRESTIGE[track]; const T = require("./rules").TRACKS[track]; return T ? clamp(Math.log2(T.levels[T.levels.length - 1][1] / 90000), -1.2, 4) : 0; }
// de -0,5 pour qui se contente de peu à 1,3 pour qui veut tout
const drive = (g, p) => (p && p.bot && p.persona ? clamp(styleOf(g, p).amb * (0.6 + psy(p).power * 0.3) * (p.ambK || 1) - 0.8, -0.5, 1.3) : 0);
function jobScore(g, p, v) {
  try { v = typeof v === "function" ? v(p, g) : v; } catch (e) { return 0; }
  const tr = typeof v === "string" ? v.split(":")[0] : v && v.track; const T = require("./rules").TRACKS[tr]; if (!T) return 0;
  const d = drive(g, p), gap = glam(tr) - (p.job ? glam(p.job.track) : 0);
  let s = 0.6 + (d < 0 && p.job ? -0.4 * Math.abs(gap) : gap * d * 1.8);
  if (T.illicit && sid(g, p) === "sage") s -= 2.5;
  return s;
}

// valeur d'un effet pour cette personnalité
function fxScore(g, p, fx) {
  if (!fx) return 0;
  const ps = psy(p);
  const scale = Math.max(8000, Math.abs(C.netWorth(p)) * 0.03);
  let s = 0;
  for (const k of Object.keys(fx)) {
    if (k === "item" || k === "pub" || k === "next") continue;
    if (k === "job") { s += jobScore(g, p, fx.job); continue; }
    // la fiche de carrière, compétence, réseau et réputation pèsent selon l'ambition, la pression se paie
    if (k === "pro") {
      const d = fx.pro; if (d && typeof d === "object") s += ps.power * 0.45 * ((d.skill || 0) + (d.net || 0) + (d.rep || 0)) / 10 - 0.25 * Math.max(0, d.heat || 0) / 10;
      continue;
    }
    // un effet écrit en code peut annoncer ce qu'il fait avec run.hint, la popularité et le bilan d'un mandat, le poids des combines, la trace d'une faute
    if (k === "run") {
      const h = fx.run && fx.run.hint;
      if (h) {
        const r = ruthless(g, p);
        s += ps.power * (0.12 * (h.legacy || 0) + 0.05 * (h.pop || 0));
        s -= 0.12 * (h.sleaze || 0) * (2 - Math.min(2, r));
        s -= 0.35 * (h.dark || 0) * (1.6 - clamp(r, 0, 1.5));
        if (h.affaire) s -= 0.3 * h.affaire;
      }
      continue;
    }
    const v = num(fx[k], p, g);
    if (!v) continue;
    switch (k) {
      case "argent": case "sale": s += ps.money * clamp(v / scale, -3, 3); break;
      case "dette": s -= ps.money * clamp(v / scale, -3, 3) * 0.8; break;
      case "bonheur": s += ps.joy * v / 8; break;
      case "sante": s += ps.health * v / 8; break;
      case "repute": s += ps.repute * v / 8; break;
      case "honnete": s += ps.honest * v / 8; break;
      case "promote": s += settled(g, p) ? -2.5 : 1.6 * ambition(g, p); break;
      case "charme": case "amour": s += ps.love * v / 8; break;
      case "prison": s -= (2.4 - ps.danger * 0.5) * Math.min(v, 12) / 4; break;
      case "bonte": s += (ps.honest * 0.5 - 0.1) * v / 8; break;
      default: if ((p.traits && k in p.traits) || (p.stats && k in p.stats)) s += 0.08 * v / 3;
    }
  }
  return s;
}
// valeur attendue d'une liste d'issues, avec un goût pour la dispersion selon le goût du danger
function outsScore(g, p, outs) {
  if (!outs || !outs.length) return 0;
  const ws = outs.map((o) => Math.max(0, num(o.w, p, g)));
  const tot = ws.reduce((a, b) => a + b, 0) || 1;
  const sc = outs.map((o) => fxScore(g, p, o.fx));
  let mean = 0; sc.forEach((v, i) => { mean += v * ws[i] / tot; });
  let varr = 0; sc.forEach((v, i) => { varr += (v - mean) * (v - mean) * ws[i] / tot; });
  return mean + (appetite(g, p) - 1) * 0.45 * Math.sqrt(varr);
}

// ---- scènes de la vie ----
function pickScene(g, p, pool) {
  const ps = psy(p);
  const scale = Math.max(8000, Math.abs(C.netWorth(p)) * 0.03);
  const app = appetite(g, p);
  const sc = p.scene && p.scene.id;
  const score = (c) => {
    let s = outsScore(g, p, c.def && c.def.o);
    if (c.cost) s -= ps.money * clamp(c.cost / scale, 0, 3) * 0.7;
    s += (app - 1) * 0.35 * Math.max(0, c.risk || 0);
    if (sc === "choix_voie") s += voieTaste(p, c);
    return s;
  };
  const sc2 = pool.map(score);
  const mn = Math.min.apply(null, sc2);
  const items = pool.map((c, i) => ({ c, w: Math.exp((sc2[i] - mn) * 0.9) }));
  return sample(g, items, (x) => x.w, Math.min(styleOf(g, p).sharp, 3)).c;
}
function voieTaste(p, c) {
  const o = c.def && c.def.o && c.def.o[0]; const id = o && o.fx && o.fx.voie;
  if (!id) return 0;
  const V = require("./voies"); const v = V.byId[id]; if (!v) return 0;
  const pref = DOMS[p.persona && p.persona.id] || {};
  let m = 0; v.dom.forEach((d) => { m += Math.log(pref[d] || 1); });
  return (m / Math.max(1, v.dom.length)) * 1.4;
}

// ---- choix de vie et options professionnelles ----
function specOf(id) { try { return require("./life").byId[id] || null; } catch (e) { return null; } }
function optionScore(g, p, x) {
  const sp = specOf(x.id);
  let s = sp && sp.outs ? outsScore(g, p, sp.outs) : 0;
  if (x.cost) s -= psy(p).money * clamp(x.cost / Math.max(8000, Math.abs(C.netWorth(p)) * 0.03), 0, 3) * 0.6;
  if (x.risk > 0) s += (appetite(g, p) - 1) * 0.35 * x.risk;
  const pw = POWER[x.id];
  if (pw) {
    const m = pw[p.persona && p.persona.id];
    const f = m === undefined ? 0.6 : m;
    s += Math.log(Math.max(0.02, f)) * 1.4;
    if (isHell(g, p) && f >= 1.5) s += 2.5; // sans pitié, aucune demi-mesure, on va au bout
  }
  if (x.ill) s += ((ruthless(g, p) - 0.6) * 1.2 + (psy(p).honest < 0 ? 0.5 : -0.8)) * (p.voie && p.voie !== "ombre" ? 0.4 : 1);
  if (x.ill && isHell(g, p) && p.job && !((require("./rules").TRACKS[p.job.track] || {}).illicit)) s -= 1.1; // un ambitieux avec une vraie carrière risque moins bêtement la prison
  if (x.ill && sid(g, p) === "sage") s -= 2.2; // un gentil évite franchement l'illégal
  if (x.step && settled(g, p)) s -= 3;
  else if (x.step) s += (1.3 + psy(p).power * 0.9) * (0.35 + 0.75 * ambition(g, p));
  return s;
}
function pickPro(g, p, opts) {
  const sc = opts.map((x) => optionScore(g, p, x));
  const mn = Math.min.apply(null, sc);
  const items = opts.map((x, i) => ({ x, w: Math.exp((sc[i] - mn) * 0.8) }));
  return sample(g, items, (y) => y.w, undefined, p).x;
}
// poids multiplicatif d'un projet de vie
function projectWeight(g, p, x) {
  const sp = specOf(x.id);
  if (!sp || !sp.outs) return 1;
  let s = outsScore(g, p, sp.outs);
  const pw = POWER[x.id];
  if (pw) { const m = pw[p.persona && p.persona.id]; s += Math.log(Math.max(0.02, m === undefined ? 0.6 : m)) * 1.4; }
  return Math.exp(clamp(s, -3, 3) * 0.55);
}

// ---- placements, finance ----
const FIN = {
  requin: ["actions", "startup", "levier", "actions", "etf"],
  comptable: ["obligations", "etf", "livret", "etf", "pierre"],
  bagarreur: ["actions", "matieres", "crypto", "livret"],
  seductrice: ["actions", "or", "etf", "pierre"],
  parrain: ["pierre", "or", "actions", "startup", "matieres"],
  reveur: ["livret", "or", "crypto", "etf"],
  loyale: ["livret", "obligations", "pierre", "etf"],
  flambeur: ["crypto", "levier", "startup", "actions", "matieres"],
  vengeur: ["actions", "or", "matieres", "livret"],
  opportuniste: ["actions", "crypto", "startup", "matieres", "etf"],
  sage: ["livret", "etf", "obligations", "or", "pierre"],
  chaos: ["livret", "actions", "crypto", "etf", "or", "pierre", "matieres", "obligations", "startup"],
};
function financeKind(g, p) {
  const l = FIN[p.persona && p.persona.id] || FIN.chaos;
  const r = g.rng();
  return l[Math.floor(Math.pow(r, 1 / Math.max(0.6, appetite(g, p) * 0.7)) * l.length) % l.length];
}
function financeShare(g, p) { return clamp(0.25 + 0.2 * appetite(g, p), 0.2, 0.9); }
// la fréquence d'achat de biens à gérer et le goût pour chaque catégorie
function placeRate(g, p) { return clamp(0.11 * (PERSO.f(p, "invest", 1)) * (0.7 + psy(p).money * 0.5) * (1 + 0.3 * (appetite(g, p) - 1)), 0.04, 0.5); }
const CATP = {
  requin: { ressource: 1.6, club: 1.3, collection: 0.8 }, comptable: { collection: 1.2, club: 0.8, ressource: 0.7 },
  bagarreur: { club: 2.2, ressource: 1.1, collection: 0.5 }, seductrice: { collection: 1.8, club: 1.2, ressource: 0.6 },
  parrain: { ressource: 1.8, club: 1.4, collection: 1 }, reveur: { collection: 2, club: 0.7, ressource: 0.5 },
  loyale: { club: 1.8, collection: 1.1, ressource: 0.5 }, flambeur: { ressource: 2.2, collection: 1.2, club: 1 },
  vengeur: { ressource: 1.2, club: 1.2, collection: 0.8 }, opportuniste: { ressource: 1.5, collection: 1.3, club: 1 },
  sage: { collection: 1.6, club: 0.9, ressource: 0.5 }, chaos: {},
};
const catWeight = (p, cat) => (CATP[p.persona && p.persona.id] || {})[cat] || 1;

// ---- empreinte de personnalité sur les qualités, pour que tout le code qui lit les traits les suive ----
const IMPRINT = {
  requin: { ambition: 18, courage: 8, bonte: -12, prudent: -4 }, comptable: { prudent: 18, ambition: 5, honnete: 8 },
  bagarreur: { courage: 24, prudent: -16, bonte: -10 }, seductrice: { sociable: 18, creatif: 6, courage: 4 },
  parrain: { ambition: 16, honnete: -25, bonte: -18, courage: 8 }, reveur: { creatif: 22, ambition: -8 },
  loyale: { bonte: 20, honnete: 12, sociable: 8 }, flambeur: { courage: 24, prudent: -24, creatif: 4 },
  vengeur: { bonte: -20, honnete: -6, courage: 8 }, opportuniste: { honnete: -16, ambition: 10, bonte: -6 },
  sage: { prudent: 20, bonte: 10, honnete: 8 }, chaos: {},
};
function imprint(g, p) {
  if (!p || !p.bot || p._imprint || !p.persona) return;
  p._imprint = 1; p.aiStyle = rollStyle(g); p.ambK = 0.75 + g.rng() * 0.55;
  p.plaf = g.rng() < CONTENT[p.aiStyle] ? 0.4 + g.rng() * 0.38 : 0;
  const d = IMPRINT[p.persona.id] || {};
  const hell = isHell(g, p), sage = sid(g, p) === "sage";
  const extra = hell && (psy(p).power >= 1 || psy(p).danger >= 1.2) ? { bonte: -14, honnete: -10, courage: 12, prudent: -12, ambition: 14 } : sage ? { bonte: 9, honnete: 9, prudent: 8, ambition: -12 } : {};
  const all = Object.assign({}, d);
  Object.keys(extra).forEach((k) => { all[k] = (all[k] || 0) + extra[k]; });
  Object.keys(all).forEach((k) => { if (p.traits && k in p.traits) p.traits[k] = clamp(p.traits[k] + all[k], 3, 97); });
}

// ---- sociétés, proches, social, procès ----
const SOCW = {
  requin: { dividende: 2.5, capital: 2, second_site: 2.5, racheter_parts: 2, encheres_parts: 1.5, restructurer: 2, dissoudre: 0.3 },
  comptable: { dividende: 2, produit: 2, contrat: 2, capital: 1.2, dissoudre: 0.05 },
  parrain: { dividende: 3, racheter_parts: 2.4, restructurer: 2, encheres_parts: 1.6, contrat: 2 },
  loyale: { recruter: 3, produit: 2, capital: 1.5, vendre_parts: 0.1, dissoudre: 0.02 },
  flambeur: { second_site: 3, produit: 2, capital: 2, dividende: 1.4 },
  opportuniste: { vendre_parts: 1.6, encheres_parts: 2, racheter_parts: 1.6, contrat: 2 },
};
const socWeight = (p, id) => (SOCW[p.persona && p.persona.id] || {})[id] || 1;
const socRate = (g, p) => clamp(0.22 * (0.6 + psy(p).money * 0.5 + psy(p).power * 0.2) * (isHell(g, p) ? 1.4 : 1), 0.1, 0.7);

const PROCHEW = {
  seductrice: { seduire: 3, passion: 3, geste: 2, liaison: 1.5, reconquerir: 2 },
  loyale: { geste: 3, excuses: 2.5, paix: 2.5, passion: 1.5 },
  vengeur: { vengeance: 3.5, coup_bas: 2.5, ecraser: 1.5 },
  parrain: { coup_bas: 2.4, ecraser: 3, vengeance: 2, liaison: 1.5 },
  bagarreur: { coup_bas: 1.8, vengeance: 2, ecraser: 1.6 },
  requin: { ecraser: 2.4, coup_bas: 1.6, liaison: 1.4 },
  sage: { paix: 3, excuses: 3, geste: 1.6, vengeance: 0.05, coup_bas: 0.05 },
  reveur: { geste: 2, passion: 2, paix: 1.8, vengeance: 0.1 },
  opportuniste: { liaison: 2, seduire: 1.6, coup_bas: 1.4 },
  flambeur: { passion: 2, seduire: 1.6, geste: 1.4 },
  comptable: { geste: 1.2, paix: 1.5, vengeance: 0.4 },
};
const procheWeight = (p, id) => (PROCHEW[p.persona && p.persona.id] || {})[id] || 1;

// un juré tient compte de sa personnalité et du caractère des IA
function jurorHarshness(g, p) { return (ruthless(g, p) - 0.6) * 0.25 + (psy(p).honest < 0 ? 0.04 : 0) - (PERSO.f(p, "forgive", 0)) * 0.3; }

module.exports = { sid, ambition, drive, glam, PSY, POWER, STYLE, styleOf, isHell, psy, appetite, ruthless, sample, fxScore, outsScore, pickScene, optionScore, pickPro, projectWeight, financeKind, financeShare, placeRate, catWeight, imprint, socWeight, socRate, procheWeight, jurorHarshness, clamp };
