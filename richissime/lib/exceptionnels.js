// ============================================================
// RICHISSIME DESTINY — Les situations exceptionnelles
// Au plus une par joueur et par partie, environ une par partie en moyenne pour toute la table.
// Chaque situation demande un profil (âge, métier, fortune, relations, prison...), quelques unes
// n'ont presque aucune condition. Les vrais joueurs ont plus de chances que les robots.
// Deux familles. Les situations tombées du ciel (heureuses ou malheureuses) arrivent sans que le joueur puisse rien y faire.
// Les autres sont des occasions rares offertes dans le menu qui leur correspond (Ma vie, Mon métier, Relations, Argent).
// Si le joueur ne choisit pas l'occasion, il n'y a pas accès. Elle peut échouer, et dans ce cas elle ne compte pas comme sa situation exceptionnelle.
// Quand une situation tombe, toute la table la voit en grand pendant un an, en plus de la gazette.
// Les 74 situations d'un seul joueur sont dans exceptionnels_liste.js, les six situations entre joueurs sont ici.
// Tous les textes évitent les deux-points.
// ============================================================
const C = require("./core");
const SK = require("./socialkit");
const JU = require("./justice");
const { LIST: SOLO } = require("./exceptionnels_liste");
const REF = require("./exceptionnels_ref");

const clamp = C.clamp, fmt = C.fmt;
// chance de base par joueur éligible et par tour, réglée par simulation
const cfg = { Q: 0.00012, O: 0.0004 };
// l'écart entre vrais joueurs et robots ne change jamais, quel que soit le réglage de la partie
const HUMAN = 1.6;
// Réglage de la partie. La valeur est le nombre moyen d'exceptionnels vécus par un vrai joueur et par partie. Un robot en vit
// toujours 1,6 fois moins. MULT donne le coefficient appliqué aux chances de base (celles d'un robot à 0,25) pour chaque cran, mesuré par simulation.
const BASE = 0.4;
const MULT = { "0.2": 0.45, "0.3": 0.78, "0.4": 1.15, "0.6": 1.65, "0.8": 1.8, "1.2": 3.1, "1.6": 3.4, "2.4": 6.2, "3": 6.8 };
const level = (g) => { const v = Number(g && g.settings && g.settings.exc); return Number.isFinite(v) && v > 0 ? v : BASE; };
const mult = (g) => { const k = String(level(g)); return MULT[k] !== undefined ? MULT[k] : level(g) / BASE; };
// nombre maximal d'exceptionnels vécus par un même joueur dans une partie
const capOf = (g) => { const v = level(g); return v <= 0.6 ? 1 : Math.max(2, Math.ceil(v * 1.6)); };
const canExc = (g, p) => (p.excN || 0) < capOf(g);
const net = (p) => C.netWorth(p);
const bump = (p, k, d) => { if (k in p.stats) p.stats[k] = clamp(p.stats[k] + d, 0, 100); };
const fxApply = (g, p, o) => require("./fx").applyFx(g, p, o, { slots: {}, vals: {}, hard: true });
const ok = (g, q) => q && q.alive && !q.dying && canExc(g, q) && q.age >= 18;
const others = (g, p) => g.players.filter((q) => q !== p && ok(g, q));
const bd = (g, p, q) => SK.bond(g, p.seat, q.seat);
const pro = (g, p, o) => fxApply(g, p, { pro: o });
const asset = (p, name, ic, value, income) => { p.assets.push({ id: "a" + (++p.assetSeq), kind: "entreprise", name, ic, value: Math.round(value), cost: 0, upkeep: 0, income: Math.round(income || 0) }); };

// ---------- les six situations entre joueurs ----------
const MULTI = [
  { id: "sauvetage", grp: "joueurs", ic: "🛟", t: "Le sauvetage historique", w: 4,
    opt: { tab: "rel", l: (q) => "Voler au secours de " + q.name, d: "Il ou elle est au plus bas. Tu peux lui verser une part de ta fortune et lui payer un bon avocat.", cost: 0, win: 0.95, ko: "Il ou elle refuse ton aide par fierté." },
    find: (g, p) => net(p) >= 300000 && p.age >= 25 ? others(g, p).filter((q) => bd(g, p, q).aff >= 45 && (!!q.prison || q.debt > Math.max(0, q.cash) + 20000 || net(q) < 0)) : [],
    run: (g, p, q) => {
      const c = Math.min(Math.round(Math.max(0, p.cash) * 0.15), REF.sum(p, 0.08, 50000, 500000));
      p.cash -= c; bump(p, "repute", 8);
      let t = p.name + " tend la main à " + q.name + ", au plus bas, et lui verse " + fmt(c) + ".";
      if (q.prison) { try { fxApply(g, q, { shorten: Math.max(1, Math.floor(q.prison.left / 3)) }); t += " Un avocat de premier ordre réduit sa peine."; } catch (e) { /* déjà libre */ } }
      q.cash += c; if (q.debt > 0) { const r = Math.min(q.debt, c); q.cash -= r; q.debt -= r; }
      bump(q, "bonheur", 15); bump(q, "repute", 3);
      const b = bd(g, p, q); b.aff = 100; b.riv = 0;
      return { me: "Tu viens de sauver " + q.name + ". Un lien comme celui-là ne se défait plus.", you: p.name + " t'a sauvé(e) quand tu n'avais plus rien. Tu lui dois tout.", banner: t, mate: q };
    } },
  { id: "pacte", grp: "joueurs", ic: "🤝", t: "Le pacte du siècle", w: 3,
    opt: { tab: "rel", l: (q) => "Proposer un pacte à " + q.name, d: "Mettre vos moyens en commun pour bâtir un empire à deux. Tout dépend de la confiance qu'il ou elle te porte.", cost: 0, win: (g, p, q) => clamp(bd(g, p, q).aff / 100 + 0.1, 0.3, 0.9), ko: "Il ou elle préfère rester seul(e) aux commandes." },
    find: (g, p) => net(p) >= 100000 && p.age >= 22 ? others(g, p).filter((q) => net(q) >= 100000 && bd(g, p, q).aff >= 55 && bd(g, p, q).riv < 25) : [],
    run: (g, p, q) => {
      const v = REF.sum(p, 0.3, 200000, 3000000);
      asset(p, "Empire commun avec " + q.name, "🏛️", v, Math.round(v * 0.08)); asset(q, "Empire commun avec " + p.name, "🏛️", v, Math.round(v * 0.08));
      bump(p, "repute", 6); bump(q, "repute", 6); pro(g, p, { net: 10 }); pro(g, q, { net: 10 });
      const b = bd(g, p, q); b.aff = clamp(b.aff + 20, 0, 100);
      return { me: "Toi et " + q.name + " mettez tout en commun. Vous bâtissez un empire à deux.", you: p.name + " te propose de bâtir un empire à deux. Tu acceptes.", banner: p.name + " et " + q.name + " scellent un pacte. Leur empire commun vaut " + fmt(v) + " chacun.", mate: q };
    } },
  { id: "rivalite", grp: "joueurs", ic: "⚔️", t: "La rivalité légendaire", w: 4,
    opt: { tab: "rel", l: (q) => "Défier " + q.name + " en duel public", d: "Une confrontation devant toute la table. Le gagnant empoche une part de la fortune du perdant et la gloire.", cost: 0, win: 1, ko: "Le duel n'a pas lieu." },
    find: (g, p) => p.age >= 25 ? others(g, p).filter((q) => bd(g, p, q).riv >= 40) : [],
    run: (g, p, q) => {
      const score = (x) => x.stats.repute + x.stats.intel * 0.4 + x.stats.charme * 0.3 + Math.log10(Math.max(1000, net(x))) * 8 + g.rng() * 25;
      const sp = score(p), sq = score(q), w = sp >= sq ? p : q, l = w === p ? q : p;
      const prize = REF.sum(p, 0.04, 20000, 500000);
      const take = Math.min(prize, Math.max(0, l.cash));
      l.cash -= take; w.cash += take; bump(w, "repute", 10); bump(l, "repute", -2); bump(l, "bonheur", -4); bump(w, "bonheur", 6);
      const b = bd(g, p, q); b.riv = clamp(b.riv + 10, 0, 100);
      return { me: w === p ? "Tu remportes le duel public et " + fmt(take) + ". " + q.name + " ronge son frein." : q.name + " gagne le duel et t'enlève " + fmt(take) + ". Tu auras ta revanche.", you: w === q ? "Tu remportes le duel public et " + fmt(take) + ". " + p.name + " ronge son frein." : p.name + " gagne le duel et t'enlève " + fmt(take) + ". Tu auras ta revanche.", banner: "Duel au sommet entre " + p.name + " et " + q.name + ". " + w.name + " l'emporte devant toute la table et empoche " + fmt(take) + ".", mate: q };
    } },
  { id: "parrainage", grp: "joueurs", ic: "🧑‍🏫", t: "Le parrain d'un jeune", w: 3,
    opt: { tab: "rel", l: (q) => "Prendre " + q.name + " sous ton aile", d: "Un chèque, un carnet d'adresses et tes conseils pour lancer un jeune joueur.", cost: 0, win: 0.9, ko: "Il ou elle veut s'en sortir seul(e)." },
    find: (g, p) => net(p) >= 1000000 && p.age >= 40 ? others(g, p).filter((q) => q.age <= 30 && net(q) < 200000 && bd(g, p, q).aff >= 20 && bd(g, p, q).riv < 30) : [],
    run: (g, p, q) => {
      const c = Math.min(Math.round(Math.max(0, p.cash) * 0.06), REF.sum(p, 0.05, 25000, 250000));
      p.cash -= c; q.cash += c; bump(p, "repute", 8); bump(q, "repute", 4); bump(q, "intel", 3); pro(g, q, { skill: 8, net: 12 });
      const b = bd(g, p, q); b.aff = clamp(b.aff + 30, 0, 100);
      return { me: "Tu prends " + q.name + " sous ton aile. Il t'en sera reconnaissant longtemps.", you: p.name + " te prend sous son aile. Ses conseils, son carnet d'adresses et un chèque de " + fmt(c) + " changent tes perspectives.", banner: p.name + " devient le parrain de " + q.name + " et l'aide à lancer sa vie.", mate: q };
    } },
  { id: "reconciliation", grp: "joueurs", ic: "🕊️", t: "La réconciliation historique", w: 3,
    opt: { tab: "rel", l: (q) => "Tendre la main à " + q.name, d: "Faire la paix après tout ce qui vous sépare. Il ou elle peut refuser.", cost: 0, win: (g, p, q) => clamp(0.4 + bd(g, p, q).aff / 200 - bd(g, p, q).riv / 300, 0.25, 0.85), ko: "Il ou elle n'est pas prêt(e) à oublier.", kofx: (g, p) => bump(p, "bonheur", -3) },
    find: (g, p) => p.age >= 30 ? others(g, p).filter((q) => bd(g, p, q).riv >= 30 && bd(g, p, q).aff >= 10) : [],
    run: (g, p, q) => {
      const b = bd(g, p, q); b.riv = 0; b.aff = clamp(b.aff + 40, 0, 100);
      [p, q].forEach((x) => { bump(x, "repute", 5); bump(x, "bonheur", 10); });
      return { me: "Toi et " + q.name + " mettez fin à la guerre. Tu te sens plus léger.", you: p.name + " te tend la main. Vous enterrez la hache de guerre.", banner: p.name + " et " + q.name + ", ennemis de longue date, font la paix devant tout le monde.", mate: q };
    } },
  { id: "casse_groupe", grp: "joueurs", ic: "🎭", t: "Le casse à plusieurs", w: 3,
    opt: { tab: "rel", l: (q) => "Proposer un casse à " + q.name, d: "Un coup à plusieurs, du liquide à partager et de la prison en cas d'échec. Il ou elle peut refuser.", cost: 0, win: (g, p, q) => clamp(0.35 + (60 - q.traits.honnete) / 150, 0.25, 0.8), ko: "Il ou elle a trop à perdre pour te suivre." },
    find: (g, p) => (!p.prison && p.age >= 22 && p.age <= 60 && p.traits.honnete <= 55 && (p.flags.ex_detenu || p.record >= 1 || JU.dirty(p) >= 10000 || !!p.org))
      ? others(g, p).filter((q) => !q.prison && q.traits.honnete <= 60 && bd(g, p, q).aff >= 20) : [],
    multi: true,
    run: (g, p, q, team) => {
      const all = [p].concat(team);
      if (g.rng() < 0.55) {
        const c = REF.sum(p, 0.4 * all.length, 200000, 3000000 * all.length);
        const each = Math.round(c / all.length);
        all.forEach((x) => { JU.addDirty(x, each); bump(x, "repute", -2); });
        return { me: "Ton équipe réussit le coup. Chacun repart avec " + fmt(each) + " en liquide.", you: "Le casse de " + p.name + " réussit. Tu repars avec " + fmt(each) + " en liquide.", banner: all.map((x) => x.name).join(", ") + " réussissent un casse spectaculaire ensemble.", team };
      }
      all.forEach((x) => { try { fxApply(g, x, { prison: 1 + Math.floor(g.rng() * 2), repute: -6 }); } catch (e) { /* déjà en prison */ } });
      return { me: "Le casse tourne mal. Toute l'équipe tombe.", you: "Le casse de " + p.name + " tourne mal. Toute l'équipe tombe.", banner: all.map((x) => x.name).join(", ") + " sont arrêtés après un casse raté.", team };
    } },
];

const ALL = require("./exceptionnels_suites").attach(SOLO.map((x) => Object.assign({ multi: false }, x)).concat(MULTI));

// ---------- le déclenchement ----------
const BYID = {}; ALL.forEach((x) => { BYID[x.id] = x; });
function check(g, p, x) {
  if (g.excTaken && g.excTaken[x.id]) return null;
  if (x.find) { const c = x.find(g, p); return c.length ? c : null; }
  let okc = false; try { okc = !!x.cond(g, p); } catch (e) { okc = false; }
  return okc ? [] : null;
}
function eligible(g, p, withOpt) {
  REF.use(g);
  const out = [];
  ALL.forEach((x) => {
    if (!!x.opt !== !!withOpt) return;
    const c = check(g, p, x); if (!c) return;
    out.push({ x, fit: x.find ? c : undefined });
  });
  return out;
}
const humanMul = (p) => (p.bot ? 1 : HUMAN);

// photo avant et après, pour dire à toute la table ce que la situation a changé
const snapAll = (g) => g.players.map((q) => ({ q, net: net(q), cash: q.cash, sante: q.stats.sante, bonheur: q.stats.bonheur, repute: q.stats.repute, job: q.job ? q.job.title : null, prison: !!q.prison, partner: !!q.partner, alive: q.alive }));
function effectsText(before) {
  const out = [];
  before.forEach((b) => {
    const q = b.q, parts = [];
    const dn = Math.round(net(q) - b.net);
    if (Math.abs(dn) >= 1000) parts.push("fortune " + (dn > 0 ? "+" : "-") + fmt(Math.abs(dn)));
    const st = (label, k, a) => { const d = Math.round(q.stats[k] - a); if (Math.abs(d) >= 3) parts.push(label + " " + (d > 0 ? "+" : "") + d); };
    st("santé", "sante", b.sante); st("moral", "bonheur", b.bonheur); st("réputation", "repute", b.repute);
    if (b.job && !q.job) parts.push("perd son emploi");
    else if (!b.job && q.job) parts.push("décroche un emploi");
    else if (b.job && q.job && b.job !== q.job.title) parts.push("change de poste");
    if (!b.prison && q.prison) parts.push("part en prison");
    if (b.prison && !q.prison) parts.push("sort de prison");
    if (b.partner && !q.partner) parts.push("perd son conjoint");
    else if (!b.partner && q.partner) parts.push("trouve l'amour");
    if (b.alive && !q.alive) parts.push("meurt");
    if (parts.length) out.push({ name: q.name, seat: q.seat, parts });
  });
  return out;
}
const effectsLine = (list) => list.map((e) => "Bilan de " + e.name + ", " + e.parts.join(", ") + ".").join(" ");

function trigger(g, p, rep, e, forced) {
  REF.use(g);
  const x = e.x;
  const RCm = require("./recu"); const rs0 = RCm.open(p); const rprev = RCm.cause("exc");
  const before = snapAll(g);
  let res;
  if (x.find) {
    const cand = e.fit;
    const q = forced ? cand[0] : cand[Math.floor(g.rng() * cand.length)];
    const team = x.multi ? cand.slice(0, 2) : null;
    res = x.run(g, p, q, team);
    const mates = res.team || (res.mate ? [res.mate] : []);
    mates.forEach((m) => { m.exc = { id: x.id, age: m.age, round: g.round }; m.excN = (m.excN || 0) + 1; m.excYear = g.round; m.journal.push({ age: m.age, text: res.you, ic: x.ic, tag: "monde" }); m.yearLog.push("🌟 " + res.you); });
    res = { me: res.me, banner: res.banner };
  } else {
    const n0 = net(p);
    const r = x.run(g, p);
    res = { me: r[0], banner: r[1] };
    if (x.bad) { const over = (n0 - net(p)) - REF.negCap() * 1.25; if (over > 1000) p.cash += Math.round(over); }
    const dn = net(p) - n0;
    if (x.after) { p.exAfter = p.exAfter || []; p.exAfter.push({ id: x.id, k: 0, born: g.round, d: { lost: Math.max(0, -dn), gain: Math.max(0, dn) } }); }
  }
  p.exc = { id: x.id, age: p.age, round: g.round }; p.excN = (p.excN || 0) + 1; p.excYear = g.round;
  p.excOffer = [];
  g.excTaken = g.excTaken || {}; g.excTaken[x.id] = p.seat;
  const bad = !!x.bad;
  const eff = effectsText(before);
  const effTxt = effectsLine(eff);
  const mine = eff.find((z) => z.seat === p.seat);
  if (mine) res.me += " Bilan, " + mine.parts.join(", ") + ".";
  const line = (bad ? "💥 " : "🌟 ") + x.t + ". " + res.me;
  p.yearLog.push(line); if (rep && rep.lines) rep.lines.push(line);
  RCm.excCard(g, p, rs0, { t: x.t, ic: x.ic, bad, text: res.me }, rep); RCm.cause(rprev);
  p.journal.push({ age: p.age, text: x.t + ". " + res.me, ic: x.ic, tag: "monde" });
  g.exc = g.exc || [];
  g.exc.push({ round: g.round, seat: p.seat, name: p.name, ic: x.ic, title: x.t, text: res.banner, bad, fx: eff });
  g.news(p, x.ic + (bad ? " MALHEUR EXCEPTIONNEL, " : " SITUATION EXCEPTIONNELLE, ") + x.t + ". " + (res.banner + " " + effTxt).trim(), "exception");
}

// les suites des situations déjà vécues, un pas par année vécue
function suites(g, p, rep) {
  REF.use(g);
  if (!p.exAfter || !p.exAfter.length) return;
  const keep = [];
  p.exAfter.forEach((en) => {
    const x = BYID[en.id];
    if (!x || !x.after) return;
    if (en.born === g.round) { keep.push(en); return; }
    en.k += 1;
    en.left = x.after.y - en.k;
    let t = null;
    try { t = x.after.tick(g, p, en.d, en); } catch (er) { t = null; }
    if (t) {
      const line = "↪ " + x.t + ". " + t;
      p.yearLog.push(line); if (rep && rep.lines) rep.lines.push(line);
      p.journal.push({ age: p.age, text: x.t + ", la suite. " + t, ic: x.ic, tag: "monde" });
    }
    if (en.left > 0) keep.push(en);
  });
  p.exAfter = keep;
}

// les situations tombées du ciel, appelé une fois par joueur et par année vécue
function yearly(g, p, rep) {
  REF.use(g);
  if (p.alive) suites(g, p, rep);
  if (!p.alive || p.dying || !canExc(g, p) || p.excYear === g.round || p.age < 6) return;
  const el = eligible(g, p, false);
  if (!el.length) return;
  const k = cfg.Q * mult(g) * humanMul(p);
  const order = el.slice().sort(() => g.rng() - 0.5);
  for (const e of order) { if (g.rng() < k * e.x.w) { trigger(g, p, rep, e); return; } }
}

// au début de chaque année, quelques occasions rares sont offertes dans les menus
function rollOffers(g, p) {
  REF.use(g);
  p.excOffer = [];
  if (!p.alive || !canExc(g, p) || p.age < 6) return;
  const k = cfg.O * mult(g) * humanMul(p);
  eligible(g, p, true).sort(() => g.rng() - 0.5).forEach((e) => {
    if (p.excOffer.length >= 2) return;
    if (g.rng() < k * e.x.w) p.excOffer.push({ id: e.x.id, targets: e.fit ? e.fit.map((q) => q.seat) : null });
  });
}
const costOf = (x, p) => { const c = x.opt.cost; return Math.max(0, Math.round(typeof c === "function" ? c(p) : (c || 0))); };
const labelOf = (x, q) => (typeof x.opt.l === "function" ? x.opt.l(q) : x.opt.l);
const oddsWord = (w) => (w >= 0.75 ? "plutôt sûre" : w >= 0.4 ? "incertaine" : "très risquée");

function offerView(g, p) {
  REF.use(g);
  if (!p.excOffer || !p.excOffer.length || !canExc(g, p)) return [];
  const out = [];
  p.excOffer.forEach((o) => {
    const x = BYID[o.id]; if (!x) return;
    const c = check(g, p, x); if (!c) return;
    const base = { id: x.id, tab: x.opt.tab, ic: x.ic, d: x.opt.d, cost: costOf(x, p), can: p.cash >= costOf(x, p) };
    if (x.find) {
      const tg = c.slice(0, 6);
      out.push(Object.assign(base, { l: labelOf(x, tg[0]), targets: tg.map((q) => ({ seat: q.seat, name: q.name, l: labelOf(x, q) })), odds: oddsWord(typeof x.opt.win === "function" ? x.opt.win(g, p, tg[0]) : x.opt.win) }));
    } else out.push(Object.assign(base, { l: labelOf(x), odds: oddsWord(typeof x.opt.win === "function" ? x.opt.win(g, p) : x.opt.win) }));
  });
  return out;
}
function validate(g, p, sel) {
  REF.use(g);
  if (!sel || !sel.id || !canExc(g, p) || !p.alive) return null;
  const o = (p.excOffer || []).find((z) => z.id === sel.id); const x = BYID[sel.id];
  if (!o || !x) return null;
  const c = check(g, p, x); if (!c) return null;
  if (p.cash < costOf(x, p)) return null;
  if (x.find) { const t = c.find((q) => q.seat === Number(sel.target)); if (!t) return null; return { id: x.id, target: t.seat }; }
  return { id: x.id, target: null };
}
// exécution de l'occasion choisie, en fin d'agenda
function execPlan(g, p) {
  REF.use(g);
  const sel = p.plan && p.plan.exc; if (!sel || !p.alive || !canExc(g, p)) return;
  const v = validate(g, p, sel); if (!v) return;
  const x = BYID[v.id];
  const cand = x.find ? x.find(g, p) : null;
  const q = x.find ? cand.find((z) => z.seat === v.target) : null;
  p.cash -= costOf(x, p);
  const w = typeof x.opt.win === "function" ? x.opt.win(g, p, q) : x.opt.win;
  if (g.rng() < w) trigger(g, p, null, { x, fit: x.find ? [q].concat(cand.filter((z) => z !== q)) : undefined }, true);
  else {
    p.yearLog.push("✨ " + labelOf(x, q) + ". " + x.opt.ko);
    p.journal.push({ age: p.age, text: labelOf(x, q) + ". " + x.opt.ko, ic: x.ic, tag: "monde" });
    if (x.opt.kofx) x.opt.kofx(g, p);
  }
  p.excOffer = [];
}
// les robots saisissent parfois l'occasion
function botPick(g, p) {
  REF.use(g);
  if (!p.excOffer || !p.excOffer.length || !canExc(g, p) || g.rng() > 0.6) return null;
  const list = p.excOffer.filter((o) => BYID[o.id]);
  if (!list.length) return null;
  const o = list[Math.floor(g.rng() * list.length)]; const x = BYID[o.id];
  const sel = { id: o.id, target: o.targets ? o.targets[Math.floor(g.rng() * o.targets.length)] : null };
  const cost = costOf(x, p);
  if (cost > 0 && p.cash < cost * 2) return null;
  return validate(g, p, sel);
}

// la bannière que tout le monde voit pendant un an
function banner(g) {
  return (g.exc || []).filter((e) => g.round - e.round <= 1).map((e) => ({ ic: e.ic, title: e.title, name: e.name, text: e.text, seat: e.seat, bad: !!e.bad, fx: e.fx || [] }));
}

module.exports = { MULT, suites, level, mult, capOf, yearly, rollOffers, offerView, validate, execPlan, botPick, banner, ALL, cfg, eligible };
