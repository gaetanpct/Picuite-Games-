// ============================================================
// RICHISSIME DESTINY — La courbe de vie racontée
// La courbe de fortune du récap de fin est la lecture principale d'une vie. Elle doit raconter toute la vie.
// Ce module garde, pendant la partie, les grands choix, les grosses chutes et les coups de chance,
// puis fabrique à la fin la liste des repères posés sur la courbe et une phrase qui résume la forme de la vie.
// Aucun texte ne contient de deux-points.
// ============================================================
const C = require("./core");

const MAX_MARKS = 14;
const fem = (p, a, b) => (p.gender === "f" ? b : a);

// argent en forme courte, pour une phrase
function short(n) {
  const a = Math.abs(n), s = n < 0 ? "-" : "";
  if (a >= 1e9) return s + (a / 1e9).toFixed(a >= 1e10 ? 0 : 1).replace(".", ",") + " Md€";
  if (a >= 1e6) return s + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(".", ",") + " M€";
  if (a >= 1e4) return s + Math.round(a / 1e3) + " k€";
  if (a >= 1e3) return s + (a / 1e3).toFixed(1).replace(".", ",") + " k€";
  return s + Math.round(a) + " €";
}

function mem(p) {
  p.mem = p.mem || {};
  p.mem.hist = p.mem.hist || { swings: [], picks: [] };
  return p.mem.hist;
}

// un seuil de somme qui compte vraiment pour ce joueur, relatif à sa fortune du moment
const big = (net) => Math.max(25000, Math.abs(net || 0) * 0.2);

// la cause d'un gros mouvement, tirée des fiches de décision et du reçu de l'année
function causeOf(rep, sign) {
  const cands = [];
  (rep.cards || []).forEach((c) => {
    if (!c.d || Math.sign(c.d) !== sign) return;
    let t = String(c.t || "").replace(/\s+/g, " ").trim().replace(/…$/, "");
    if (!t) return;
    // un titre trop long est un bout de scène sans titre, on garde alors le choix qui a été fait
    if (t.length > 60) t = c.choice ? "choix « " + c.choice + " »" : t.slice(0, 60).replace(/[ ,.]+\S*$/, "");
    cands.push({ v: Math.abs(c.d), t: c.choice && t.indexOf("choix") !== 0 && t.length < 60 ? t + ", avec le choix « " + c.choice + " »" : t });
  });
  (rep.tk || []).forEach((g) => {
    if (g.c === "rev" || g.c === "dep") return;
    (g.lines || []).forEach((l) => { if (l.v && Math.sign(l.v) === sign && l.l) cands.push({ v: Math.abs(l.v), t: String(l.l) }); });
  });
  cands.sort((a, b) => b.v - a.v);
  return cands.length ? cands[0].t : "";
}

// fin d'année, appelé par le moteur juste après la fermeture du reçu. prev est la fortune de l'année d'avant.
function yearEnd(g, p, rep, prev) {
  try {
    const H = mem(p);
    const net = rep.netAfter, d = net - prev;
    const loss = prev >= 50000 && d <= -0.3 * prev && d <= -30000;
    const gain = d >= 100000 && d >= 0.5 * Math.max(prev, 100000);
    if (!loss && !gain) return;
    const cause = causeOf(rep, loss ? -1 : 1);
    H.swings.push({ age: p.age, d: Math.round(d), from: Math.round(prev), to: Math.round(net), loss, cause });
    if (H.swings.length > 40) H.swings = H.swings.slice(-40);
  } catch (e) { /* un repère manqué ne bloque jamais l'année */ }
}

// un choix de scène qui pèse dans la vie
function choice(g, p, sc, ch, dnet) {
  try {
    if (!sc || !ch || !ch.l) return;
    const tags = sc.tags || [];
    // les jalons de calendrier (rentrée, anniversaires) ne sont pas de grands choix, une saga, une vocation ou un choix d'orientation le sont
    const jalon = !!(tags.includes("saga") || tags.includes("vocation") || ["choix_voie", "choix_lycee", "choix_filiere", "retraite"].includes(sc.id));
    const n0 = C.netWorth(p) - (dnet || 0);
    const heavy = Math.abs(dnet || 0) >= big(n0) && Math.abs(dnet || 0) >= 20000;
    if (!jalon && !heavy) return;
    if (!sc.choices || sc.choices.length < 2) return;
    const title = String(sc.title || "").replace(/\s+/g, " ").trim();
    const w = (jalon ? 5 : 4.5) + (heavy ? Math.min(3, Math.log10(Math.max(1, Math.abs(dnet) / 20000))) : 0);
    mem(p).picks.push({ age: p.age, ic: sc.ic || "🎲", text: "Tu choisis « " + ch.l + " »" + (title ? " (" + title + ")" : ""), d: Math.round(dnet || 0), w });
    if (mem(p).picks.length > 80) mem(p).picks = mem(p).picks.sort((a, b) => b.w - a.w).slice(0, 50);
  } catch (e) { /* idem */ }
}

// un choix de vie annuel dont l'effet est énorme
function project(g, p, pr, card) {
  try {
    if (!pr || !card || !card.d) return;
    const n0 = C.netWorth(p) - card.d;
    if (Math.abs(card.d) < Math.max(30000, big(n0))) return;
    const w = 4.5 + Math.min(3, Math.log10(Math.max(1, Math.abs(card.d) / 30000)));
    mem(p).picks.push({ age: p.age, ic: pr.ic || "🎲", text: "Tu t'engages dans « " + (typeof pr.l === "function" ? pr.l(p, g) : pr.l) + " »", d: Math.round(card.d), w });
  } catch (e) { /* idem */ }
}

function curveKind(l) {
  if (l.kind === "argent") return /ruine|perds plus de la moitié/.test(l.text) ? "perte" : "seuil";
  if (l.kind === "prison" || l.kind === "deuil" || l.kind === "sante") return "epreuve";
  if (l.kind === "amour" || l.kind === "famille") return "vie";
  return "carriere";
}

// la valeur de la fortune à un âge donné, lue sur la courbe
function netAt(wh, age) {
  let v = wh.length ? wh[0].net : 0;
  for (let i = 0; i < wh.length; i++) { if (wh[i].age <= age) v = wh[i].net; else break; }
  return Math.round(v);
}

// repères posés sur la courbe, dans l'ordre des âges, et phrase de lecture
function build(p, wh, endAge) {
  const H = mem(p);
  const all = [];
  (p.ledger || []).forEach((l) => {
    if (l.w < 5 && l.kind !== "argent") return;
    all.push({ age: l.age, ic: l.ic, text: l.text, kind: curveKind(l), w: l.w + 1, from: "ledger", lk: l.kind });
  });
  // les grosses chutes et les gros gains, avec leur cause. Ils remplacent la ligne générique du registre au même âge
  H.swings.forEach((s) => {
    const t = s.loss
      ? "Chute brutale, " + short(-s.d) + " perdus en une année" + (s.cause ? " (" + s.cause + ")" : "")
      : "Coup de théâtre, " + short(s.d) + " gagnés en une année" + (s.cause ? " (" + s.cause + ")" : "");
    all.push({ age: s.age, ic: s.loss ? "💥" : "🚀", text: t, kind: s.loss ? "perte" : "gain", w: 6.5 + Math.min(3, Math.log10(Math.max(1, Math.abs(s.d) / 30000))), from: "swing", must: s.loss });
  });
  H.picks.forEach((k) => all.push({ age: k.age, ic: k.ic, text: k.text, kind: "choix", w: k.w, from: "pick" }));
  const swingAges = new Set(H.swings.map((s) => s.age));
  const list = all.filter((m) => !(m.from === "ledger" && m.kind === "perte" && /perds plus de la moitié/.test(m.text) && swingAges.has(m.age)));

  // les seuils de fortune franchis comptent tous, comme les grosses chutes
  list.forEach((m) => { if (m.from === "ledger" && m.kind === "seuil") m.must = true; });
  const chosen = list.filter((m) => m.must).sort((a, b) => b.w - a.w).slice(0, 9);
  const seen = new Set(chosen.map((m) => m.age + m.kind));
  const kindCount = {};
  const rest = list.filter((m) => !m.must).sort((a, b) => b.w - a.w);
  for (const m of rest) {
    if (chosen.length >= MAX_MARKS) break;
    const key = m.age + m.kind;
    if (seen.has(key)) continue;
    // pas deux repères à moins d'un an qui disent presque la même chose
    if (chosen.some((o) => o.age === m.age && o.text.slice(0, 18) === m.text.slice(0, 18))) continue;
    kindCount[m.kind] = kindCount[m.kind] || 0;
    if (kindCount[m.kind] >= 4 && m.w < 9) continue;
    kindCount[m.kind]++; seen.add(key); chosen.push(m);
  }
  const marks = chosen.sort((a, b) => a.age - b.age || b.w - a.w).map((m, i) => ({ n: i + 1, age: m.age, ic: m.ic, text: m.text, kind: m.kind, y: netAt(wh, m.age), big: m.w >= 8 }));

  // sommet, plus bas et fin
  const peak = wh.reduce((a, b) => (b.net > a.net ? b : a), wh[0]);
  const low = wh.reduce((a, b) => (b.net < a.net ? b : a), wh[0]);
  const last = wh[wh.length - 1];
  const thresholds = (p.ledger || []).filter((l) => l.kind === "argent" && !/ruine|perds plus de la moitié/.test(l.text)).map((l) => ({ age: l.age, text: l.text }));
  const bigLoss = H.swings.filter((s) => s.loss).sort((a, b) => a.d - b.d)[0] || null;
  const bigGain = H.swings.filter((s) => !s.loss).sort((a, b) => b.d - a.d)[0] || null;
  return { marks, story: tell(p, wh, { peak, low, last, thresholds, bigLoss, bigGain, swings: H.swings, endAge }) };
}

// une phrase pour lire la forme de la vie, sans deux-points
function tell(p, wh, o) {
  const cls = p.cfg && p.cfg.startClass;
  const parts = [];
  parts.push(cls === "aisee" ? "Départ dans une famille aisée" : cls === "modeste" ? "Départ dans une famille modeste" : "Départ dans une famille ordinaire");
  const firstAt = (rx) => { const t = o.thresholds.find((x) => rx.test(x.text)); return t ? t.age : null; };
  const a100 = firstAt(/100 000/), a1m = firstAt(/million/i), a10m = firstAt(/Dix millions/), a1b = firstAt(/milliard/i);
  const steps = [];
  if (a100 !== null) steps.push("100 k€ à " + a100 + " ans");
  if (a1m !== null) steps.push("le premier million à " + a1m + " ans");
  if (a10m !== null) steps.push("dix millions à " + a10m + " ans");
  if (a1b !== null) steps.push("le milliard à " + a1b + " ans");
  if (steps.length) parts.push(steps.join(", "));
  else parts.push("aucun cap de fortune franchi");
  const peakAtEnd = o.peak.age >= o.last.age - 1;
  if (o.peak.net > 100000 || peakAtEnd) parts.push(peakAtEnd ? "sommet de " + short(o.peak.net) + " atteint tout à la fin" : "sommet de " + short(o.peak.net) + " à " + o.peak.age + " ans");
  if (o.bigLoss) parts.push("pire chute à " + o.bigLoss.age + " ans, " + short(-o.bigLoss.d) + " perdus" + (o.bigLoss.cause ? " (" + o.bigLoss.cause + ")" : ""));
  else if (o.low.net < -5000) parts.push("point le plus bas à " + short(o.low.net) + " à " + o.low.age + " ans");
  parts.push("fortune finale de " + short(o.last.net) + " à " + o.endAge + " ans");
  let shape;
  if (o.peak.net <= 20000 && o.last.net <= 20000) shape = "Une vie sans fortune, où l'argent n'a jamais vraiment compté.";
  else if (o.last.net >= o.peak.net * 0.9) shape = "Une vie qui monte presque jusqu'au bout.";
  else if (o.last.net < o.peak.net * 0.35 && o.peak.net > 100000) shape = "Une grande fortune qui s'est défaite avant la fin.";
  else if (o.swings.filter((s) => s.loss).length >= 3) shape = "Des montagnes russes, avec plusieurs chutes.";
  else shape = "Un sommet, puis un repli plus calme.";
  return shape + " " + parts.join(", ") + ".";
}

module.exports = { yearEnd, choice, project, build, short };
