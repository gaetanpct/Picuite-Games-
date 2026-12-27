// ============================================================
// RICHISSIME DESTINY — Kit des options professionnelles
// P(id, contextes, icône, libellé, description, spec) déclare une option de l'onglet Professionnel.
// Chaque option a des issues tirées au sort. Les chances dépendent de la fiche de carrière (compétence, réseau,
// réputation, pression) et des qualités du joueur, et les issues modifient cette fiche. C'est ce qui rend les choix cohérents entre eux.
// ============================================================
const { reg, out, tier, net } = require("./lifekit");
const C = require("./core");
const PRO = require("./pro");

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const S = (p) => PRO.state(p);
const st = (p, k) => (k in p.stats ? p.stats[k] : p.traits[k]);

// salaire de référence pour dimensionner les gains
const salOf = (p) => (p.job ? p.job.salary : p.retired ? p.pension || 12000 : 15000);
const sal = (p, f) => Math.round(salOf(p) * f / 100) * 100;
// échelle de patrimoine pour les gains de patrons et de truands
const scale = (p, f, lo, hi) => Math.round(clamp(Math.max(0, net(p)) * f, lo, hi) / 100) * 100;

// chance de succès, qui monte avec une qualité, la compétence, le réseau et la réputation
// base  chance de départ, k  poids de la qualité, w  poids de la fiche
function chance(base, stat, w) {
  w = w || {};
  return (p) => {
    const pr = S(p);
    return clamp(base + (stat ? (st(p, stat) - 50) / 220 : 0) + pr.skill * (w.skill === undefined ? 0.0028 : w.skill) + pr.net * (w.net === undefined ? 0.0012 : w.net) + pr.rep * (w.rep === undefined ? 0.0012 : w.rep) - pr.heat * (w.heat || 0), 0.05, 0.93);
  };
}
const fail = (ch) => (p) => 1 - ch(p);

const DOM = { prison: ["prison"] };

// P déclare l'option
function P(id, ctx, ic, l, d, o) {
  o = o || {};
  const ctxs = Array.isArray(ctx) ? ctx : [ctx];
  const spec = Object.assign({ id, grp: "pro_" + ctxs[0], pro: true, ctx: ctxs, ic, l, d, cool: 3, w: 6 }, o);
  // résumé automatique de ce que l'option construit, pour l'écran
  const sums = {};
  (o.outs || []).forEach((x) => {
    const pr = x.fx && x.fx.pro;
    if (!pr || typeof pr !== "object") return;
    ["skill", "net", "rep", "heat"].forEach((k) => { if (pr[k] > 0) sums[k] = (sums[k] || 0) + pr[k]; });
  });
  if (o.fx && o.fx.pro) ["skill", "net", "rep", "heat"].forEach((k) => { if (o.fx.pro[k] > 0) sums[k] = (sums[k] || 0) + o.fx.pro[k]; });
  const NAMES = { skill: "Compétence", net: "Réseau", rep: "Réputation", heat: "Pression" };
  spec.build = o.build || Object.keys(sums).sort((a, b) => sums[b] - sums[a]).map((k) => NAMES[k]).join(", ");
  return reg(spec);
}

// ---------- les choix propres à un métier ----------
// M("foot") rend une fonction t(...) qui déclare un choix visible seulement pour ce métier.
//  t(id, icône, libellé, description, niveaux, chance, ok, moyen, raté, extra)
//  niveaux   un nombre (niveau minimum) ou [minimum, maximum], le niveau 0 est le premier échelon du métier
//  chance    [base, qualité] ou [base, qualité, poids de la fiche]
//  ok, moyen, raté   [texte, effets], le moyen peut valoir null pour n'avoir que deux issues
//  effets    $ argent (un nombre, "s0.3" pour 30 pour cent du salaire, "-s0.1" pour une perte, "w0.02" pour 2 pour cent du patrimoine)
//            P [compétence, réseau, réputation, pression], flag {nom: années}, et toutes les clés habituelles (repute, bonheur, sante...)
//  extra     req (drapeau exigé), nof (drapeau interdit), w, cool, once, fn (condition en plus)
function money(v) {
  if (typeof v === "number") return v;
  const m = /^(-?)([sw])([0-9.]+)$/.exec(String(v));
  if (!m) throw new Error("montant illisible " + v);
  const f = parseFloat(m[3]), neg = m[1] === "-";
  if (m[2] === "s") return neg ? (p) => -sal(p, f) : (p) => sal(p, f);
  return neg ? (p) => -scale(p, f, 200, 50000000) : (p) => scale(p, f, 200, 50000000);
}
function fxOf(o) {
  const r = {};
  Object.keys(o || {}).forEach((key) => {
    const v = o[key];
    if (key === "$") r.argent = money(v);
    else if (key === "P") r.pro = { skill: v[0] || 0, net: v[1] || 0, rep: v[2] || 0, heat: v[3] || 0 };
    else r[key] = v;
  });
  return r;
}
function M(track) {
  const levelsOf = () => { const T = require("./rules").TRACKS[track]; return T ? T.levels.length : 5; };
  return function t(id, ic, l, d, lv, ch, ok, mid, ko, extra) {
    if (ko !== undefined && !Array.isArray(ko)) { extra = ko; ko = undefined; }
    if (!ko && mid) { ko = mid; mid = null; }
    extra = extra || {};
    const lo = Array.isArray(lv) ? lv[0] : lv || 0;
    const hi = Array.isArray(lv) ? lv[1] : 9;
    const cf = chance(ch[0], ch[1], ch[2] || {});
    const nd = Object.assign({ job: true, noprison: true, nostudy: true }, extra.req ? { flag: extra.req } : {}, extra.nof ? { noflag: extra.nof } : {});
    const fullId = "m_" + track + "_" + id;
    nd.fn = (p, g, x) => !!p.job && p.job.track === track && p.job.level >= lo && p.job.level <= hi && (!extra.once || !(p.lifeDone && p.lifeDone[fullId] !== undefined)) && (!extra.fn || extra.fn(p, g, x));
    const outs = [out(cf, ok[0], fxOf(ok[1]), true)];
    if (mid) { outs.push(out((p) => (1 - cf(p)) * 0.55, mid[0], fxOf(mid[1]))); outs.push(out((p) => (1 - cf(p)) * 0.45, ko[0], fxOf(ko[1]), true)); }
    else outs.push(out((p) => 1 - cf(p), ko[0], fxOf(ko[1]), true));
    const spec = { need: nd, cool: extra.cool || 4, w: extra.w || 6, grp: "pro_" + track, outs };
    if (extra.tag) spec.tag = extra.tag;
    return P(fullId, "t:" + track, ic, l, d, spec);
  };
}

const adult = { nostudy: true, noprison: true };
const job = (extra) => Object.assign({ job: true }, adult, extra || {});

module.exports = { M, P, out, chance, fail, S, st, sal, salOf, scale, clamp, adult, job, tier, net, C, DOM };
