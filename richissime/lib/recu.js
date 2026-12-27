"use strict";
// ============================================================
// RICHISSIME DESTINY — Le reçu de l'année et les fiches de décision
// Chaque année, tout ce qui touche l'argent est noté ligne par ligne, avec un nom précis, comme sur un ticket de caisse.
// Chaque décision (choix de vie, option professionnelle, choix d'une scène, situation exceptionnelle) devient une fiche
// avec ce que le joueur a choisi, ce qui s'est passé et ce que ça a changé, en chiffres.
// Les lignes de texte de l'année sont rangées par cause, pour qu'on comprenne ce qui est dû à quoi.
// Les textes évitent les deux-points.
// ============================================================
const C = require("./core");
const R = require("./rules");

// Les causes, dans l'ordre d'affichage
const CAUSES = [
  { k: "vie", ic: "🎲", l: "Tes choix de vie" },
  { k: "pro", ic: "💼", l: "Ta vie professionnelle" },
  { k: "rel", ic: "💞", l: "Tes relations" },
  { k: "joueurs", ic: "👥", l: "Entre joueurs" },
  { k: "evt", ic: "🎭", l: "Ce qui t'est arrivé" },
  { k: "exc", ic: "🌟", l: "Situations exceptionnelles" },
  { k: "monde", ic: "🌍", l: "Le monde et l'économie" },
];
const CAUSE_KEYS = CAUSES.map((c) => c.k);

// La cause en cours. Chaque ligne ajoutée au journal de l'année reçoit la cause active à ce moment.
let CUR = "auto";
function cause(k) { const old = CUR; if (k) CUR = k; return old; }

// Un journal d'année qui retient la cause de chaque ligne (tableau normal, avec une liste parallèle cachée)
function lines(src) {
  const a = [];
  const cs = [];
  Object.defineProperty(a, "_c", { value: cs, enumerable: false, writable: true });
  Object.defineProperty(a, "push", {
    value: function () { for (let i = 0; i < arguments.length; i++) cs.push(CUR); return Array.prototype.push.apply(this, arguments); },
    enumerable: false, writable: true,
  });
  if (src) src.forEach((t, i) => { Array.prototype.push.call(a, t); cs.push((src._c && src._c[i]) || "auto"); });
  return a;
}

// ---------- état avant et après une décision ----------
let ENG = null; // snapshot et diffChips du moteur, pour garder les mêmes puces que les scènes
function use(engine) { ENG = engine; }

function proState(p) { const s = p.pro || {}; return { skill: s.skill || 0, net: s.net || 0, rep: s.rep || 0, heat: s.heat || 0 }; }
function open(p) {
  return {
    e: ENG ? ENG.snapshot(p) : null, net: C.netWorth(p), pro: proState(p),
    sal: p.job ? p.job.salary : 0, jobKey: p.job ? p.job.track + ":" + p.job.title : null,
  };
}

const PRO_NAMES = { skill: ["🧠", "Compétence"], net: ["🤝", "Réseau"], rep: ["📣", "Réputation pro"], heat: ["🔥", "Pression"] };
function chipsBetween(p, s0) {
  const s1 = open(p);
  let chips = ENG && s0.e ? ENG.diffChips(s0.e, s1.e, p) : [];
  // la réputation s'affiche une seule fois, on ne garde que les puces utiles
  Object.keys(PRO_NAMES).forEach((k) => {
    const d = Math.round(s1.pro[k]) - Math.round(s0.pro[k]);
    if (d) chips.push({ k: "pro", id: k, ic: PRO_NAMES[k][0], l: PRO_NAMES[k][1], d, bad: k === "heat" });
  });
  if (s0.jobKey && s1.jobKey && s0.jobKey.split(":")[0] === s1.jobKey.split(":")[0] && s1.sal !== s0.sal) {
    chips = chips.filter((c) => !(c.k === "job" && /Salaire modifié/.test(c.t || "")));
    chips.push({ k: "sal", ic: "💼", l: "Salaire par an", d: s1.sal - s0.sal, money: true });
  }
  return { chips, dnet: s1.net - s0.net };
}

// ---------- le ticket ----------
function tk(p, c, l, v) {
  v = Math.round(v);
  if (!v || !l) return;
  l = String(l); l = l.charAt(0).toUpperCase() + l.slice(1);
  p.tk = p.tk || [];
  const e = p.tk.find((x) => x.c === c && x.l === l);
  if (e) e.v += v; else p.tk.push({ c, l, v });
}

// ---------- les phases entre joueurs ----------
// Les duels, les enchères, les procès et les scènes collectives déplacent de l'argent hors de toute fiche de décision.
// Une fenêtre mesure ce que chaque joueur a gagné ou perdu pendant la phase, moins ce qui est déjà au ticket, et le range sous un nom précis.
const tkSum = (p) => (p.tk || []).reduce((s, e) => s + e.v, 0);
function winOpen(g, label) {
  winClose(g);
  g._win = { label, st: (g.alivePlayers ? g.alivePlayers() : []).map((p) => ({ p, n: C.netWorth(p), t: tkSum(p) })) };
}
function winClose(g) {
  const w = g._win; if (!w) return;
  g._win = null;
  w.st.forEach(({ p, n, t }) => {
    const d = (C.netWorth(p) - n) - (tkSum(p) - t);
    if (Math.abs(d) >= 1) tk(p, "dec", w.label, d);
  });
}

// Une section de fin d'année qui bouge de l'argent sans le dire. Ce que le ticket n'a pas vu est rangé sous le nom de la section.
function sec(p, label) {
  const n = C.netWorth(p), t = tkSum(p);
  return function done() {
    const d = (C.netWorth(p) - n) - (tkSum(p) - t);
    if (Math.abs(d) >= 1) tk(p, "dec", label, d);
  };
}

// Au début du bilan, ce qui a bougé depuis le début de l'année sans passer par le ticket (valeur de parts, ventes, achats) est rangé à part
function settle(p) {
  if (p.net0 === undefined) return;
  const d = (C.netWorth(p) - p.net0) - tkSum(p);
  if (Math.abs(d) >= 1) tk(p, "dec", "Valeur de tes parts, ventes et achats en cours d'année", d);
}

// ---------- les fiches de décision ----------
// meta  cat (cause), t (ce que le joueur a choisi), ic, kind (texte d'introduction)
function card(g, p, rep, s0, l0, meta) {
  const r = chipsBetween(p, s0);
  const txt = rep.lines.slice(l0);
  // les lignes qui vont dans la fiche ne sont plus rangées dans les sections de cause
  if (rep.lines._c) for (let i = l0; i < rep.lines.length; i++) rep.lines._c[i] = "~";
  if (!txt.length && !r.chips.length && !r.dnet) return null;
  p.cards = p.cards || [];
  const c = { k: meta.cat, kind: "choix", ic: meta.ic || "🎲", t: meta.t, x: txt, chips: r.chips, d: r.dnet };
  p.cards.push(c);
  if (r.dnet) tk(p, "dec", meta.t, r.dnet);
  return c;
}

// pour les scènes, le texte et les puces existent déjà
function sceneCat(sc) {
  const tags = (sc && sc.tags) || [];
  if (tags.includes("amour") || tags.includes("famille") || tags.includes("amis") || tags.includes("amitie") || tags.includes("voisinage")) return "rel";
  if (tags.includes("travail") || tags.includes("vocation")) return "pro";
  if (tags.includes("monde") || tags.includes("exception")) return "monde";
  return "evt";
}
function shorten(t, n) {
  t = String(t || "").replace(/\s+/g, " ").trim();
  if (t.length <= n) return t;
  const cut = t.slice(0, n);
  const i = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(", "), cut.lastIndexOf(" "));
  return (i > n * 0.5 ? cut.slice(0, i) : cut).replace(/[ ,.]+$/, "") + "…";
}
function sceneCard(g, p, sc, text, chips, dnet) {
  p.cards = p.cards || [];
  const ch = (sc.result && sc.result.choiceLabel) || "";
  const t = sc.title || shorten(sc.text, 96) || ch || "Un événement";
  const c = { k: sceneCat(sc), kind: "scene", ic: sc.ic || "🎲", t, choice: ch, x: [text], chips: chips.slice(), d: dnet || 0 };
  p.cards.push(c);
  if (dnet) tk(p, "dec", sc.title || ch || shorten(sc.text, 48), dnet);
  return c;
}
function consume(arr) { if (arr && arr._c && arr.length) arr._c[arr.length - 1] = "~"; }

// une situation exceptionnelle
function excCard(g, p, s0, meta, rep) {
  const r = chipsBetween(p, s0);
  p.cards = p.cards || [];
  p.cards.push({ k: "exc", kind: "exc", ic: meta.ic, t: meta.t, bad: !!meta.bad, x: [meta.text], chips: r.chips, d: r.dnet });
  if (r.dnet) tk(p, "dec", meta.t, r.dnet);
  consume(p.yearLog); if (rep && rep.lines) consume(rep.lines);
}

// ce qui se joue entre les joueurs, rangé dans une fiche par joueur
function socialWindow(g, fn) {
  const al = g.alivePlayers ? g.alivePlayers() : [];
  const st = al.map((p) => ({ p, s: open(p), l: (p.yearLog || []).length }));
  const old = cause("joueurs");
  try { return fn(); } finally {
    cause(old);
    st.forEach(({ p, s, l }) => {
      const lg = p.yearLog || [];
      const txt = lg.slice(l);
      if (lg._c) for (let i = l; i < lg.length; i++) lg._c[i] = "~";
      const r = chipsBetween(p, s);
      if (!txt.length && !r.chips.length && !r.dnet) return;
      (p.cards = p.cards || []).push({ k: "joueurs", kind: "choix", ic: "👥", t: "Ce qui s'est joué entre joueurs", x: txt, chips: r.chips, d: r.dnet });
      if (r.dnet) tk(p, "dec", "Échanges avec les autres joueurs", r.dnet);
    });
  }
}

// Dans quelle cause rangent-on un choix de vie
const REL_GRP = new Set(["amour", "famille", "social"]);
function causeOfProject(pr, second) {
  if (second || (pr.grp && /^pro_|^emploi|^travail|^carriere|^parcours$/.test(pr.grp) && pr.pro)) return "pro";
  if (pr.pro) return "pro";
  if (REL_GRP.has(pr.grp)) return "rel";
  if (pr.grp === "emploi" || pr.grp === "travail" || pr.grp === "carriere") return "pro";
  return "vie";
}

// début d'année
function newYear(p) {
  p.yearLog = lines();
  p.tk = [];
  p.cards = [];
  p.net0 = C.netWorth(p);
}

// fin d'année, on ferme le reçu
const TK_ORDER = ["rev", "plac", "dec", "dep", "aut"];
const TK_NAMES = { rev: "Revenus", plac: "Placements et biens", dec: "Décisions et événements", dep: "Dépenses de vie", aut: "Autres mouvements" };
function finish(p, rep) {
  const net0 = p.net0 !== undefined ? p.net0 : rep.netBefore;
  rep.net0 = net0;
  const list = (p.tk || []).filter((e) => e.v).map((e) => ({ c: e.c, l: e.l, v: e.v }));
  const total = rep.netAfter - net0;
  const sum = list.reduce((s, e) => s + e.v, 0);
  const rest = total - sum;
  if (Math.abs(rest) >= 1) list.push({ c: "aut", l: "Autres mouvements de l'année", v: Math.round(rest) });
  rep.tk = TK_ORDER.map((c) => {
    const ls = list.filter((e) => e.c === c).sort((a, b) => Math.abs(b.v) - Math.abs(a.v));
    return ls.length ? { c, l: TK_NAMES[c], v: ls.reduce((s, e) => s + e.v, 0), lines: ls.map((e) => ({ l: e.l, v: e.v })) } : null;
  }).filter(Boolean);
  rep.total = Math.round(total);
  rep.cards = (p.cards || []).slice();
  rep.lineCauses = rep.lines && rep.lines._c ? rep.lines._c.slice() : null;
}

module.exports = { settle, sec, winOpen, winClose, CAUSES, CAUSE_KEYS, cause, lines, use, open, chipsBetween, tk, card, sceneCard, sceneCat, excCard, consume, socialWindow, causeOfProject, newYear, finish, TK_NAMES };
