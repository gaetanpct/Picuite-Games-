"use strict";
// ============================================================
// PARTS DE DESTIN
// Une autre façon de placer son argent. Au lieu des marchés, on mise sur une personne,
// un autre joueur ou un proche. La personne reçoit l'argent tout de suite, et l'on touche
// ensuite une part de ce que sa vie rapporte, année après année.
// Ces parts ne suivent pas les krachs. Elles suivent la vie des gens, leurs succès,
// leurs chutes, la prison, la mort, et la qualité du lien que l'on garde avec eux.
// ============================================================
const C = require("./core");

const YEARS = 12; // durée d'un contrat de parts
const MIN = 1000; // mise minimale
const MAX_ON_ONE = 0.5; // un joueur ne peut céder plus de la moitié de ses revenus
const SELL = 0.75; // revente avant terme, à 75 % de la valeur
const BUYBACK = 1.2; // rachat de ses propres parts, à 120 % de la valeur

// projets que peuvent lancer les proches avec ton argent. q est la qualité moyenne, v la volatilité
const PROJ = [
  { id: "boulangerie", l: "une boulangerie de quartier", ic: "🥖", q: 0.15, v: 0.12, min: 22 },
  { id: "foodtruck", l: "un food truck", ic: "🚚", q: 0.05, v: 0.2, min: 20 },
  { id: "groupe", l: "son groupe de musique", ic: "🎸", q: -0.25, v: 0.45, min: 16 },
  { id: "appli", l: "une appli pour téléphone", ic: "📱", q: -0.1, v: 0.5, min: 18 },
  { id: "garage", l: "un garage de réparation", ic: "🔧", q: 0.2, v: 0.1, min: 22 },
  { id: "ferme", l: "une petite ferme bio", ic: "🥕", q: 0.05, v: 0.15, min: 24 },
  { id: "roman", l: "l'écriture de son roman", ic: "📚", q: -0.3, v: 0.6, min: 18 },
  { id: "salon", l: "un salon de coiffure", ic: "💇", q: 0.12, v: 0.12, min: 20 },
  { id: "bar", l: "un bar à jeux de société", ic: "🎲", q: 0.0, v: 0.22, min: 22 },
  { id: "marque", l: "sa marque de vêtements", ic: "👕", q: -0.05, v: 0.35, min: 18 },
  { id: "chambres", l: "des chambres d'hôtes", ic: "🏡", q: 0.1, v: 0.14, min: 30 },
  { id: "chaine", l: "sa chaîne de vidéos", ic: "🎬", q: -0.15, v: 0.55, min: 16 },
  { id: "etudes", l: "la reprise de ses études", ic: "🎓", q: 0.18, v: 0.08, min: 16, max: 45 },
];
const STAKE_KINDS = ["sibling", "child", "friend", "bestfriend", "partner", "spouse", "ex", "mere", "pere", "crush", "colleague", "neighbor"];

function gauss(rng) { let u = 0, v = 0; while (u === 0) u = rng(); while (v === 0) v = rng(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
const pctTxt = (x) => { const v = Math.round(x * 1000) / 10; return String(v).replace(".", ",") + " %"; };
const G = (p, m, f) => (p.gender === "f" ? f : m);

// « son groupe » devient « le groupe » quand on ajoute le prénom derrière
const theOf = (pl) => String(pl).replace(/^(son|sa|ses) /, (m) => ({ "son ": "le ", "sa ": "la ", "ses ": "les " })[m]);
const capOf = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function stakes(p) { return (p.assets || []).filter((a) => a.destin && !a.destin.end); }
// tout ce que les autres joueurs détiennent sur p
function holdersOf(g, p) {
  const out = [];
  g.players.forEach((q) => { if (q === p || !q.alive) return; stakes(q).forEach((a) => { if (a.destin.type === "player" && a.destin.seat === p.seat) out.push({ q, a }); }); });
  return out;
}
function soldPct(g, p) { return holdersOf(g, p).reduce((s, h) => s + h.a.destin.pct, 0); }
// revenu de référence d'un joueur, lissé pour ne pas dépendre d'une seule année
function incomeOf(t) { return Math.max(0, Math.round(t.incomeAvg !== undefined ? t.incomeAvg : (t.lastIncome || t.lastNetSalary || 0))); }
function priceOf(t) { return Math.max(30000, incomeOf(t) * 10); }
function playerValue(g, a) {
  const t = g.players[a.destin.seat];
  if (!t || !t.alive) return 0;
  const inc = t.prison ? incomeOf(t) * 0.3 : incomeOf(t);
  return Math.round(a.destin.pct * inc * a.destin.left * 10 / 12);
}
function okNpc(n) { return n && n.alive && !n.out && STAKE_KINDS.includes(n.kind) && n.age >= 16; }
function npcOf(p, a) { return p.npcs.find((n) => n.id === a.destin.npc); }

function finish(p, a, why) { a.destin.end = why || "fin"; if (module.exports.onFinish) module.exports.onFinish(p, a, why); a.value = 0; p.assets = p.assets.filter((x) => x !== a); }

// ---------- miser ----------
function stake(g, p, target, amount) {
  amount = Math.min(Math.floor(Number(amount) || 0), Math.floor(p.cash));
  if (p.age < 16) return { ok: false, error: "Il faut avoir seize ans pour miser sur quelqu'un." };
  if (amount < MIN) return { ok: false, error: "Mise minimale " + C.fmt(MIN) + "." };
  const tg = String(target || "");
  if (tg.indexOf("p:") === 0) {
    const t = g.players[Number(tg.slice(2))];
    if (!t || t === p || !t.alive) return { ok: false, error: "Ce joueur n'est plus là." };
    if (t.age < 16) return { ok: false, error: "On ne mise pas sur un enfant." };
    const pct = amount / priceOf(t);
    const free = MAX_ON_ONE - soldPct(g, t);
    if (pct > free + 1e-9) return { ok: false, error: free < 0.01 ? t.name + " a déjà cédé la moitié de ses revenus." : "Mise trop forte, il ne reste que " + pctTxt(free) + " des revenus " + C.de(t.name) + " à acheter, soit " + C.fmt(Math.floor(free * priceOf(t))) + " au plus." };
    let a = stakes(p).find((x) => x.destin.type === "player" && x.destin.seat === t.seat);
    if (!a) { a = { id: "a" + (++p.assetSeq), kind: "destin", name: "Parts sur " + t.name, value: 0, cost: 0, upkeep: 0, income: 0, destin: { type: "player", seat: t.seat, who: t.name, pct: 0, left: YEARS, put: 0, got: 0, since: p.age } }; p.assets.push(a); }
    a.destin.pct += pct; a.destin.left = YEARS; a.destin.put += amount; a.cost += amount;
    p.cash -= amount; t.cash += amount;
    a.value = playerValue(g, a); a.dv = a.value;
    t.yearLog.push("🎯 " + p.name + " a misé " + C.fmt(amount) + " sur ton destin. Tu reçois l'argent tout de suite, et pendant " + YEARS + " ans " + G(p, "il", "elle") + " touchera " + pctTxt(pct) + " de tes revenus.");
    p.yearLog.push("🎯 Tu as misé " + C.fmt(amount) + " sur " + t.name + ". Tu toucheras " + pctTxt(a.destin.pct) + " de ses revenus pendant " + YEARS + " ans.");
    g.news(p, "🎯 " + p.name + " mise " + C.fmt(amount) + " sur l'avenir " + C.de(t.name) + ".", "money");
    p.mem.destinBets = (p.mem.destinBets || 0) + 1;
    return { ok: true };
  }
  if (tg.indexOf("n:") === 0) {
    const n = p.npcs.find((x) => x.id === tg.slice(2));
    if (!okNpc(n)) return { ok: false, error: "Ce proche ne peut pas recevoir ta mise." };
    if (n.close < 20) return { ok: false, error: n.name + " ne veut pas de ton argent, votre lien est trop faible." };
    let a = stakes(p).find((x) => x.destin.type === "npc" && x.destin.npc === n.id);
    if (!a) {
      const list = PROJ.filter((x) => n.age >= x.min && (!x.max || n.age <= x.max));
      const pr = list[Math.floor(g.rng() * list.length)] || PROJ[0];
      a = { id: "a" + (++p.assetSeq), kind: "destin", name: "Le projet " + C.de(n.name), value: 0, cost: 0, upkeep: 0, income: 0,
        destin: { type: "npc", npc: n.id, who: n.name, proj: pr.id, pl: pr.l, pic: pr.ic, q: pr.q + gauss(g.rng) * 0.18 + (n.close - 50) / 400, v: pr.v, yr: 0, left: YEARS, put: 0, got: 0, since: p.age } };
      p.assets.push(a);
      // une suite arrive quelques années plus tard
      p.queue.push({ id: "destin_proche_nouvelles", at: p.age + 2 + Math.floor(g.rng() * 3), slots: { proche: n.id }, because: { t: "de miser sur " + theOf(pr.l) + " " + C.de(n.name), age: p.age } });
    }
    a.destin.put += amount; a.cost += amount; a.value += amount; a.dv = a.value;
    p.cash -= amount;
    n.close = C.clamp(n.close + Math.min(18, 6 + amount / 2000), 0, 100);
    p.yearLog.push("🎯 Tu as misé " + C.fmt(amount) + " sur " + theOf(a.destin.pl) + " " + C.de(n.name) + ". " + G(n, "Il", "Elle") + " te reversera une part des bénéfices pendant " + YEARS + " ans.");
    p.journal.push({ age: p.age, text: "Tu mises sur " + theOf(a.destin.pl) + " " + C.de(n.name) + ".", ic: a.destin.pic, tag: "argent" });
    p.mem.destinBets = (p.mem.destinBets || 0) + 1;
    return { ok: true };
  }
  return { ok: false, error: "Choisis sur qui miser." };
}

// revendre ses parts avant terme
function sell(g, p, id) {
  const a = stakes(p).find((x) => x.id === id);
  if (!a) return { ok: false, error: "Parts introuvables." };
  const v = Math.round(a.value * SELL);
  p.cash += v;
  if (a.destin.type === "player") { const t = g.players[a.destin.seat]; if (t && t.alive) t.yearLog.push("🎯 " + p.name + " a revendu ses parts sur ton destin. Tu ne lui dois plus rien."); }
  else { const n = npcOf(p, a); if (n) n.close = C.clamp(n.close - 6, 0, 100); }
  p.yearLog.push("🎯 Tu as revendu " + a.name.toLowerCase() + " pour " + C.fmt(v) + ".");
  finish(p, a, "vendu");
  return { ok: true };
}

// racheter les parts qu'un autre joueur possède sur soi
function buyback(g, p, holderSeat, id) {
  const q = g.players[Number(holderSeat)];
  if (!q || !q.alive) return { ok: false, error: "Ce joueur n'est plus là." };
  const a = stakes(q).find((x) => x.id === id && x.destin.type === "player" && x.destin.seat === p.seat);
  if (!a) return { ok: false, error: "Ces parts n'existent plus." };
  const price = Math.max(MIN, Math.round(playerValue(g, a) * BUYBACK));
  if (p.cash < price) return { ok: false, error: "Il te faut " + C.fmt(price) + " pour racheter ces parts." };
  p.cash -= price; q.cash += price;
  q.yearLog.push("🎯 " + p.name + " a racheté tes parts sur son destin pour " + C.fmt(price) + ".");
  p.yearLog.push("🎯 Tu as racheté à " + q.name + " les parts de ton destin, pour " + C.fmt(price) + ". Tes revenus sont de nouveau à toi.");
  finish(q, a, "rachat");
  return { ok: true };
}

// ---------- chaque année ----------
// appelé dans le calcul d'argent de chaque joueur, avant le tri des biens
function yearly(g, p, rep) {
  const rng = g.rng;
  // revenu de l'année, sans compter les parts touchées sur les autres
  p.lastIncome = Math.max(0, Math.round(rep.income || 0));
  p.incomeAvg = p.incomeAvg === undefined ? p.lastIncome : Math.round(p.incomeAvg * 0.6 + p.lastIncome * 0.4);
  // ce que l'on a reversé à ceux qui ont misé sur soi
  if (p.destinPaid) { rep.expenses += p.destinPaid; rep.lines.push("🎯 Tu as reversé " + C.fmt(p.destinPaid) + " à ceux qui ont misé sur ton destin."); p.destinPaid = 0; }
  let gain = 0;
  stakes(p).slice().forEach((a) => {
    const D = a.destin;
    // une saisie ou un vol a rogné la valeur, la part réelle diminue d'autant
    if (a.dv && a.value < a.dv - 1) { const r = Math.max(0, a.value / a.dv); if (D.type === "player") D.pct *= r; else D.put *= r; }
    if (D.type === "player") {
      const t = g.players[D.seat];
      if (!t || !t.alive) { rep.lines.push("🎯 Tes parts sur " + D.who + " s'éteignent."); finish(p, a, "mort"); return; }
      let pay = t.prison ? 0 : Math.round(D.pct * incomeOf(t));
      pay = Math.min(pay, Math.max(0, Math.floor(t.cash + incomeOf(t) * 0.2)));
      if (pay > 0) { t.cash -= pay; t.destinPaid = (t.destinPaid || 0) + pay; p.cash += pay; rep.income += pay; D.got += pay; gain += pay; rep.lines.push("🎯 " + D.who + " t'a reversé " + C.fmt(pay) + " grâce à tes parts sur son destin."); }
      else if (t.prison) rep.lines.push("🎯 " + D.who + " est en prison. Tes parts ne rapportent rien cette année.");
      D.left--;
      if (D.left <= 0) { rep.lines.push("🎯 Ton contrat avec " + D.who + " arrive à son terme. Au total, il t'a rapporté " + C.fmt(D.got) + " pour " + C.fmt(D.put) + " misés."); t.yearLog.push("🎯 Le contrat de " + p.name + " sur ton destin est terminé."); finish(p, a, "terme"); return; }
      a.value = playerValue(g, a); a.dv = a.value;
      return;
    }
    // projet d'un proche
    const n = npcOf(p, a);
    if (!n || !n.alive) {
      const back = Math.round(a.value * 0.3); p.cash += back; rep.income += back;
      rep.lines.push("🕯️ " + D.who + " n'est plus là. Son projet s'arrête, la succession te rend " + C.fmt(back) + "."); finish(p, a, "mort"); return;
    }
    D.yr++;
    if (n.out || n.close < 12) {
      if (!D.froze) { D.froze = 1; a.value = Math.round(a.value * 0.6); rep.lines.push("🎯 " + n.name + " a coupé les ponts. " + G(n, "Il", "Elle") + " ne te verse plus rien, et tes parts perdent de leur valeur."); }
      a.dv = a.value; D.left--; if (D.left <= 0) finish(p, a, "terme");
      return;
    }
    if (D.froze) { D.froze = 0; rep.lines.push("🎯 " + n.name + " recommence à te verser ta part."); }
    const crash = g.bigCrash ? -0.15 : 0;
    // faillite, surtout les premières années
    const failP = (D.yr <= 3 ? 0.07 : 0.035) + Math.max(0, -D.q) * 0.1;
    if (rng() < failP) {
      n.close = C.clamp(n.close - 8, 0, 100);
      rep.lines.push("💥 " + capOf(theOf(D.pl)) + " " + C.de(n.name) + " fait faillite. Ta mise est perdue." + (D.got ? " Tu en avais déjà récupéré " + C.fmt(D.got) + "." : ""));
      p.journal.push({ age: p.age, text: "Faillite du projet " + C.de(n.name) + ".", ic: "💥", tag: "argent" });
      finish(p, a, "faillite"); return;
    }
    // la pépite
    if (D.yr >= 2 && rng() < 0.025 + Math.max(0, D.q) * 0.05) {
      const m = 3 + Math.floor(rng() * 4);
      a.value = Math.round(a.value * m); n.close = C.clamp(n.close + 8, 0, 100);
      rep.lines.push("🚀 " + capOf(theOf(D.pl)) + " " + C.de(n.name) + " explose. Tes parts valent " + m + " fois plus.");
      g.news(p, "🚀 " + p.name + " avait misé sur " + n.name + ", et c'est un succès éclatant.", "money");
    } else {
      const rate = (D.yr <= 2 ? 0 : D.q * 0.1) + D.v * gauss(rng) * 0.5 + crash + (n.close - 50) / 900;
      a.value = Math.max(0, Math.round(a.value * (1 + Math.max(-0.5, rate))));
    }
    // la part des bénéfices, à partir de la troisième année, d'autant plus volontiers que le lien est fort
    if (D.yr >= 3) {
      const share = a.value * (0.05 + Math.max(0, D.q) * 0.06) * (n.close >= 35 ? 1 : 0.5);
      const pay = Math.round(share);
      if (pay > 0) { p.cash += pay; rep.income += pay; D.got += pay; gain += pay; rep.lines.push(D.pic + " " + capOf(theOf(D.pl)) + " " + C.de(n.name) + " t'a rapporté " + C.fmt(pay) + "."); }
      if (n.close < 35 && pay > 0) rep.lines.push("🎯 " + n.name + " traîne des pieds pour te payer, votre lien s'est refroidi.");
    }
    if (D.yr >= 3 && a.value > D.put) n.close = C.clamp(n.close + 1, 0, 100);
    D.left--;
    if (D.left <= 0) {
      const back = Math.round(a.value); p.cash += back; rep.income += back;
      rep.lines.push("🎯 " + n.name + " te rachète tes parts pour " + C.fmt(back) + ". Le contrat est terminé.");
      finish(p, a, "terme"); return;
    }
    a.dv = a.value;
  });
  if (gain > 0) p.mem.destinGain = (p.mem.destinGain || 0) + gain;
}

// quand un joueur meurt, ceux qui avaient des parts sur lui touchent une part de sa succession
function onDeath(g, p, net) {
  holdersOf(g, p).forEach(({ q, a }) => {
    const part = Math.max(0, Math.round(Math.max(0, net) * a.destin.pct * 0.5));
    if (part) q.cash += part;
    q.yearLog.push("🕯️ " + p.name + " est mort" + G(p, "", "e") + ". Tes parts sur son destin s'éteignent" + (part ? ", la succession te verse " + C.fmt(part) + "." : "."));
    finish(q, a, "mort");
  });
}

// sortir un proche de sa vie, ses parts se règlent à moitié
function onOut(g, p, n) {
  stakes(p).filter((a) => a.destin.type === "npc" && a.destin.npc === n.id).forEach((a) => {
    const back = Math.round(a.value * 0.5); p.cash += back;
    p.yearLog.push("🎯 En partant, " + n.name + " te rend " + C.fmt(back) + " pour solde de tout compte.");
    finish(p, a, "rupture");
  });
}

// ---------- pour l'écran ----------
function info(g, p) {
  if (p.age < 16 && !holdersOf(g, p).length) return null;
  const players = g.players.filter((t) => t !== p && t.alive && t.age >= 16).map((t) => {
    const free = Math.max(0, MAX_ON_ONE - soldPct(g, t));
    return { id: "p:" + t.seat, name: t.name, kind: "joueur", income: incomeOf(t), price: priceOf(t), free, max: Math.floor(free * priceOf(t)), prison: !!t.prison };
  });
  const proches = p.npcs.filter((n) => okNpc(n) && n.close >= 20).map((n) => {
    const has = stakes(p).find((a) => a.destin.type === "npc" && a.destin.npc === n.id);
    return { id: "n:" + n.id, name: n.name, kind: n.kind, close: Math.round(n.close), proj: has ? theOf(has.destin.pl) : null };
  }).slice(0, 12);
  const mine = stakes(p).map((a) => {
    const D = a.destin;
    return { id: a.id, type: D.type, who: D.who, name: a.name, ic: D.type === "npc" ? D.pic : "🎯", proj: D.pl ? theOf(D.pl) : null, pct: D.pct || 0, left: D.left, put: Math.round(D.put), got: Math.round(D.got), value: Math.round(a.value), sell: Math.round(a.value * SELL), froze: !!D.froze };
  });
  const onMe = holdersOf(g, p).map(({ q, a }) => ({ id: a.id, seat: q.seat, who: q.name, pct: a.destin.pct, left: a.destin.left, price: Math.max(MIN, Math.round(playerValue(g, a) * BUYBACK)) }));
  return { years: YEARS, min: MIN, players, proches, mine, onMe, sold: soldPct(g, p) };
}

// ---------- robots ----------
function bot(g, p, careful) {
  const rng = g.rng;
  if (p.age < 16 || p.cash < 12000 || rng() > (careful ? 0.12 : 0.06)) return;
  const amt = Math.floor(Math.min(p.cash * 0.2, 40000));
  if (amt < MIN) return;
  const I = info(g, p);
  const cands = I.proches.filter((x) => !x.proj && x.close >= 45).map((x) => ({ id: x.id, w: x.close / 40 }))
    .concat(I.players.filter((x) => x.max >= amt && !x.prison).map((x) => ({ id: x.id, w: 0.6 + Math.min(2, x.income / 40000) })));
  if (!cands.length) return;
  let r = rng() * cands.reduce((s, c) => s + c.w, 0);
  let c = cands[cands.length - 1];
  for (const x of cands) { r -= x.w; if (r <= 0) { c = x; break; } }
  stake(g, p, c.id, amt);
}

module.exports = { stake, sell, buyback, yearly, onDeath, onOut, info, bot, stakes, holdersOf, YEARS, PROJ, okNpc };
