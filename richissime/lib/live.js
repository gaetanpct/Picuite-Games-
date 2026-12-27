// ============================================================
// RICHISSIME DESTINY — Moments en direct pour toute la table
// 1) Enchères en direct. Le prix monte à l'écran, chacun surenchérit quand il veut.
//    La valeur vraie n'est jamais montrée, seulement une fourchette, parfois précise, parfois très large.
//    Les robots ne connaissent pas la valeur vraie. Ils se font leur idée dans la fourchette et selon leurs moyens.
// 2) Procès entre joueurs. Les autres joueurs font office de jury et votent la sentence.
// ============================================================
const C = require("./core");
const STK = require("./stake");
const SK = require("./socialkit");

const pick = (rng, a) => a[Math.floor(rng() * a.length)];
const FIRST_MS = 25000, BID_MS = 8000, HOLD_MS = 7000, VOTE_MS = 35000;
const MIN_LOT = 50000; // aucune enchère sous ce montant

const TABLE_LOTS = [
  { name: "Un domaine viticole", ic: "🍇", kind: "immo", f: [0.8, 2.2] },
  { name: "Une villa en bord de mer", ic: "🏖️", kind: "immo", f: [0.9, 2.4] },
  { name: "Un immeuble de rapport", ic: "🏢", kind: "immo", f: [1.0, 2.6] },
  { name: "Une petite île privée", ic: "🏝️", kind: "immo", f: [0.7, 3.0] },
  { name: "Un tableau de maître retrouvé", ic: "🖼️", kind: "art", f: [0.3, 3.0] },
  { name: "Une collection de montres anciennes", ic: "⌚", kind: "art", f: [0.2, 1.6] },
  { name: "Une voiture de collection", ic: "🚗", kind: "art", f: [0.2, 1.4] },
  { name: "Une entreprise en faillite à reprendre", ic: "🏭", kind: "entreprise", f: [0.2, 2.4] },
  { name: "Une licence de taxi très convoitée", ic: "🚕", kind: "entreprise", f: [0.2, 1.1] },
  { name: "Un coffre sans clé", ic: "🧰", kind: "loufoque", f: [0.05, 2.5] },
  { name: "Un trésor de pirate présumé", ic: "🦜", kind: "loufoque", f: [0.05, 3.0] },
];
const KIND_IC = { immo: "🏠", art: "🖼️", entreprise: "🏭", loufoque: "🦄" };

const nice = (v) => STK.nice(Math.max(10, v));
// chance qu'un robot monte plus fort que d'habitude sur une mise. Elle dépend de la personnalité, du courage, de l'ambition et de la prudence.
const BOLD = { chaos: 0.2, flambeur: 0.2, requin: 0.15, parrain: 0.14, bagarreur: 0.14, vengeur: 0.12, opportuniste: 0.1, seductrice: 0.1, reveur: 0.08, loyale: 0.06, comptable: 0.04, sage: 0.04 };
function boldChance(p) {
  const base = BOLD[p.persona && p.persona.id] !== undefined ? BOLD[p.persona.id] : 0.09;
  const t = p.traits || {};
  return Math.max(0.02, Math.min(0.35, base + ((t.courage || 50) - 50) / 700 + ((t.ambition || 50) - 50) / 800 - ((t.prudent || 50) - 50) / 900));
}
// fourchette publique autour de la valeur vraie. Les bornes sont tirées chacune de leur côté, jamais centrées.
// Le nom de l'estimation vient de la largeur réelle, bas contre haut.
function fourchette(rng, value) {
  const r = rng(); let lo, hi;
  if (r < 0.2) { lo = value * (0.82 + rng() * 0.13); hi = value * (1.08 + rng() * 0.14); }
  else if (r < 0.55) { lo = value * (0.55 + rng() * 0.25); hi = value * (1.3 + rng() * 0.6); }
  else { lo = value * (0.2 + rng() * 0.3); hi = value * (2 + rng() * 2.8); }
  lo = nice(lo); hi = Math.max(nice(hi), lo + 10);
  return { lo, hi, label: labelOf(lo, hi) };
}
function labelOf(lo, hi) {
  const k = hi / Math.max(1, lo);
  return k <= 1.4 ? "Estimation précise" : k <= 2.2 ? "Estimation moyenne" : k <= 4 ? "Estimation large" : "Estimation très large";
}

const queue = (g) => (g.liveQueue = g.liveQueue || []);
const lives = (g) => (g.lives = g.lives || []);
const nextId = (g) => (g.liveSeq = (g.liveSeq || 0) + 1);

// ---------- ce qui peut être mis aux enchères ----------
// la part mise aux enchères est tirée au hasard entre 1 et 99 pour cent de la fortune finale, et la fortune est affichée
function queueEstate(g, p, net) {
  const fortune = Math.floor(Math.max(0, net));
  let pct = 1 + Math.floor(g.rng() * 99);
  let share = Math.floor(fortune * pct / 100);
  if (share < MIN_LOT) {
    // une enchère commence à 50 000. Si la part tirée est trop mince, on prend la plus petite part qui atteint ce seuil.
    if (Math.floor(fortune * 0.99) < MIN_LOT) return;
    pct = Math.min(99, Math.ceil(MIN_LOT * 100 / fortune));
    share = Math.floor(fortune * pct / 100);
    if (share < MIN_LOT) return;
  }
  queue(g).push({ type: "estate", name: pct + " % de l'héritage de " + p.name, ic: "🪦", desc: "Fortune finale de " + p.name + ", " + C.fmt(fortune) + ". Le lot est de " + pct + " % de cette fortune, soit " + C.fmt(share) + ". La somme que tu mises est perdue pour tout le monde, seul l'héritage compte.", value: share, deceased: p.seat, exact: true, fortune, pct });
}
function queueAsset(g, p, asset) {
  if (asset.value < MIN_LOT) return false;
  queue(g).push({ type: "asset", name: asset.name, ic: KIND_IC[asset.kind] || "🏷️", desc: p.name + " met ce bien en vente. Le prix final lui revient, moins 5 % de frais.", value: asset.value, seller: p.seat, assetId: asset.id });
  asset.onAuction = true;
  return true;
}
function queueShare(g, co, p) {
  const SOC = require("./societes");
  queue(g).push({ type: "share", name: "50 % de " + co.name, ic: "🏢", desc: "La moitié de la société " + co.name + ". Le gagnant devient l'associé de " + (co.a === p.seat ? g.players[co.b].name : g.players[co.a].name) + ".", value: SOC.share(co), seller: p.seat, co: co.id });
}
function rollTable(g) {
  const elig = g.alivePlayers().filter((p) => p.age >= 16 && !p.prison);
  if (elig.length < 2) return;
  if (g.lastTableLot !== undefined && g.round - g.lastTableLot < 8) return;
  if (g.rng() > 0.06) return;
  g.lastTableLot = g.round;
  const nets = elig.map((p) => Math.max(1000, C.netWorth(p))).sort((a, b) => a - b);
  const ref = Math.max(90000, nets[Math.floor(nets.length / 2)] * 0.5);
  const lot = pick(g.rng, TABLE_LOTS);
  const f = lot.f[0] * Math.pow(lot.f[1] / lot.f[0], g.rng());
  queue(g).push({ type: "table", name: lot.name, ic: lot.ic, desc: "Une vente aux enchères publique, ouverte à toute la table.", value: Math.max(MIN_LOT, nice(ref * f)), kind: lot.kind });
}

// ---------- ouverture ----------
function bidders(g, lot) {
  return g.alivePlayers().filter((p) => p.seat !== lot.seller && !p.prison);
}
function build(g, q) {
  // une enchère n'a de sens que s'il y a au moins un acheteur possible
  const value = Math.max(MIN_LOT, q.value);
  // pour un héritage, la fortune et la part sont affichées, la valeur est donc connue de tous
  const fr = q.exact ? { lo: value, hi: value, label: "Valeur connue" } : fourchette(g.rng, value);
  const start = nice(fr.lo * 0.4);
  const a = { id: nextId(g), kind: "auction", state: "live", type: q.type, name: q.name, ic: q.ic, desc: q.desc, value, lo: fr.lo, hi: fr.hi, label: fr.label, exact: !!q.exact, start, price: 0, leader: null, history: [],
    seller: q.seller === undefined ? null : q.seller, deceased: q.deceased === undefined ? null : q.deceased, assetId: q.assetId, co: q.co, akind: q.kind, bots: {}, result: null };
  const bs = bidders(g, a);
  if (!bs.length || !bs.some((p) => STK.liquidity(p) >= start)) return null;
  // les robots ne connaissent que la fourchette. Chacun s'en fait son idée, entre les bornes, sans viser le milieu.
  a.folded = {}; a.log = [];
  bs.forEach((p) => {
    if (!g.controlled(p)) return;
    if (g.rng() < 0.15) return; // certains ne s'intéressent pas à ce lot
    const u = 0.1 + 0.8 * g.rng();
    const est = fr.lo * Math.pow(fr.hi / Math.max(1, fr.lo), u);
    const greed = 0.8 + g.rng() * 0.4 + (p.traits.ambition - 50) / 350 + (p.traits.courage - 50) / 500;
    const budget = STK.liquidity(p) * (0.3 + g.rng() * 0.4);
    const max = Math.min(est * greed, budget);
    const tempo = Math.max(0.6, 1.1 - (p.traits.courage - 50) / 160 + (g.rng() - 0.5) * 0.5);
    if (max >= start * 1.1) a.bots[p.seat] = { max: Math.floor(max), tempo, out: false, next: 0 };
  });
  const now = g.now(), ts = g.timeScale;
  Object.keys(a.bots).forEach((k) => { const b = a.bots[k]; b.next = now + (2500 + g.rng() * 6500) * b.tempo * ts; });
  a.endAt = now + FIRST_MS * ts;
  a.at = now;
  return a;
}
function pending(g) { return queue(g).length > 0 || lives(g).some((x) => x.state !== "done") || (!!g.liveHold && g.now() < g.liveHold); }
function open(g) {
  g.phase = "live"; g.deadline = 0;
  const q = queue(g).splice(0, queue(g).length);
  q.forEach((it) => {
    if (it.type === "trial") { const t = buildTrial(g, it); if (t) lives(g).push(t); return; }
    const a = build(g, it);
    if (a) lives(g).push(a); else if (it.type === "estate") g.news(null, "🪦 Personne n'a pu enchérir sur " + (it.pct ? it.pct + " % de l'héritage" : "l'héritage") + ", cette part de la fortune se perd.", "money");
  });
}

// ---------- enchères ----------
const minStep = (a) => Math.max(10, nice(a.price * 0.03));
const minNext = (a) => (a.price > 0 ? a.price + minStep(a) : a.start);
const speedOf = (g, a) => (g.alivePlayers().some((p) => !g.controlled(p) && !a.folded[p.seat] && a.seller !== p.seat) || !g.alivePlayers().some((p) => !g.controlled(p)) ? 1 : 0.3);
function humansIn(g, a) { return bidders(g, a).filter((p) => !g.controlled(p) && !a.folded[p.seat]); }
function placeBid(g, a, seat, amount, at) {
  const prev = a.leader;
  a.price = amount; a.leader = seat;
  a.history.push({ seat, amount });
  a.log.push({ seat, amount });
  const now = at === undefined ? g.now() : at, ts = g.timeScale, sp = speedOf(g, a);
  a.endAt = Math.max(a.endAt, now + BID_MS * ts * (sp < 1 ? 0.6 : 1));
  // les robots réagissent chacun à leur rythme, jamais tous d'un coup
  Object.keys(a.bots).forEach((k) => {
    const b = a.bots[k]; if (b.out || Number(k) === seat) return;
    const react = (Number(k) === prev ? 1500 + g.rng() * 3300 : 1000 + g.rng() * 3600) * b.tempo * ts * sp;
    b.next = now + react;
  });
}
function act(g, seat, id, action, arg) {
  if (g.phase !== "live") return { ok: false, error: "Pas d'enchère en cours." };
  const it = lives(g).find((x) => x.id === Number(id));
  if (!it) return { ok: false, error: "Cette vente n'existe pas." };
  if (it.kind === "trial") return voteTrial(g, it, seat, arg);
  const a = it; const p = g.players[seat];
  if (a.state !== "live") return { ok: false, error: "La vente est terminée." };
  if (!p || !p.alive || p.prison || a.seller === seat) return { ok: false, error: "Tu ne peux pas enchérir ici." };
  if (action === "fold") {
    if (a.folded[seat]) return { ok: true };
    if (a.leader === seat) return { ok: false, error: "Tu es en tête, tu ne peux pas te coucher." };
    a.folded[seat] = true; a.log.push({ seat, fold: true });
    // s'il n'y a plus d'humain en jeu, les robots accélèrent
    const now = g.now(), sp = speedOf(g, a);
    if (sp < 1) Object.keys(a.bots).forEach((k) => { const b = a.bots[k]; if (b.next > now) b.next = now + (b.next - now) * sp; });
    return { ok: true };
  }
  if (action !== "bid") return { ok: false, error: "Action inconnue." };
  if (a.folded[seat]) return { ok: false, error: "Tu t'es couché, tu ne peux plus miser sur ce lot." };
  if (a.leader === seat) return { ok: false, error: "Tu es déjà en tête." };
  const amount = Math.floor(Number(arg));
  if (!(amount >= minNext(a))) return { ok: false, error: "Il faut miser au moins " + C.fmt(minNext(a)) + "." };
  if (amount > STK.liquidity(p)) return { ok: false, error: "Tu n'as que " + C.fmt(STK.liquidity(p)) + " de disponible, placements compris." };
  placeBid(g, a, seat, amount);
  return { ok: true };
}
// fait avancer les robots jusqu'à l'instant t. Un robot dont le plafond est dépassé se couche.
function stepBots(g, a, t, force) {
  let guard = 0, changed = false;
  while (a.state === "live" && guard++ < 600) {
    let best = null;
    Object.keys(a.bots).forEach((k) => { const b = a.bots[k]; if (b.out || Number(k) === a.leader || !g.players[k].alive) return; if (!best || b.next < best.b.next) best = { seat: Number(k), b }; });
    if (!best) break;
    const at = best.b.next;
    if ((!force && at > t) || (at >= a.endAt && !force)) break;
    const need = minNext(a);
    if (need > best.b.max) { best.b.out = true; a.log.push({ seat: best.seat, fold: true }); changed = true; if (force && !Object.values(a.bots).some((b) => !b.out)) break; continue; }
    if (g.rng() < 0.1) { best.b.next = at + (1500 + g.rng() * 3500) * best.b.tempo * g.timeScale; continue; }
    // de temps en temps, selon son caractère, le robot monte plus fort que les 4 à 15 % habituels. Il reste dans son plafond.
    const bold = g.rng() < boldChance(g.players[best.seat]);
    const step = Math.max(minStep(a), nice(Math.max(a.price, a.start) * (bold ? 0.18 + g.rng() * 0.22 : 0.04 + g.rng() * 0.11)));
    const amt = Math.min(best.b.max, a.price > 0 ? a.price + step : a.start + Math.round(step * g.rng()));
    placeBid(g, a, best.seat, Math.max(amt, need), at);
    best.b.next = Infinity; changed = true;
  }
  return changed;
}
function finishAuction(g, a) {
  a.state = "done";
  const winner = a.leader === null ? null : g.players[a.leader];
  const seller = a.seller === null ? null : g.players[a.seller];
  const res = { winner: winner ? winner.seat : null, price: 0, value: a.value, text: "" };
  g.liveHold = g.now() + HOLD_MS * g.timeScale;
  if (!winner) {
    res.text = "Personne n'a enchéri. La vente est annulée.";
    if (a.type === "asset" && seller) { const as = seller.assets.find((x) => x.id === a.assetId); if (as) as.onAuction = false; }
    a.result = res; return;
  }
  const paid = STK.take(winner, a.price);
  res.price = paid;
  const verdict = a.value > paid * 1.4 ? "une affaire en or" : a.value < paid * 0.6 ? "une très mauvaise affaire" : "un prix correct";
  if (a.type === "estate") {
    winner.cash += a.value;
    winner.yearLog.push("🔨 Tu remportes " + a.name.toLowerCase() + " pour " + C.fmt(paid) + ". Sa vraie valeur était " + C.fmt(a.value) + ", " + verdict + ".");
  } else if (a.type === "share") {
    const SOC = require("./societes");
    const co = (g.companies || []).find((c) => c.id === a.co);
    if (!co || co.dead || !seller || (co.a !== seller.seat && co.b !== seller.seat)) { winner.cash += paid; res.text = "La société n'existe plus, la vente est annulée et tu es remboursé."; res.price = 0; a.result = res; return; }
    const other = g.players[co.a === seller.seat ? co.b : co.a];
    seller.cash += Math.round(paid * 0.95);
    if (winner.seat === other.seat) SOC.soloOwner(g, co, other);
    else {
      seller.assets = seller.assets.filter((s) => s.partnerCompany !== co.id);
      if (co.a === seller.seat) co.a = winner.seat; else co.b = winner.seat;
      winner.assets.push({ id: "a" + (++winner.assetSeq), kind: "entreprise", name: co.name + " (société commune)", value: SOC.share(co), cost: paid, upkeep: 0, income: 0, partnerCompany: co.id });
    }
    seller.yearLog.push("🔨 Tes parts de " + co.name + " partent à " + C.fmt(paid) + ", tu touches " + C.fmt(Math.round(paid * 0.95)) + ".");
    winner.yearLog.push("🔨 Tu remportes 50 % de " + co.name + " pour " + C.fmt(paid) + ". Valeur réelle environ " + C.fmt(a.value) + ", " + verdict + ".");
    if (other.alive && other.seat !== winner.seat) other.yearLog.push("🔨 " + winner.name + " devient ton nouvel associé dans " + co.name + ".");
  } else if (a.type === "asset") {
    const as = seller.assets.find((x) => x.id === a.assetId);
    if (!as) { winner.cash += paid; res.text = "Le bien a disparu, tu es remboursé."; res.price = 0; a.result = res; return; }
    seller.assets = seller.assets.filter((x) => x !== as);
    seller.cash += Math.round(paid * 0.95);
    as.id = "a" + (++winner.assetSeq); as.cost = paid; as.onAuction = false; winner.assets.push(as);
    seller.yearLog.push("🔨 " + as.name + " part à " + C.fmt(paid) + ", tu touches " + C.fmt(Math.round(paid * 0.95)) + ".");
    winner.yearLog.push("🔨 Tu remportes " + as.name + " pour " + C.fmt(paid) + ". Sa vraie valeur était " + C.fmt(a.value) + ", " + verdict + ".");
  } else {
    winner.assets.push({ id: "a" + (++winner.assetSeq), kind: a.akind || "loufoque", name: a.name, value: a.value, cost: paid, upkeep: 0, income: 0 });
    winner.yearLog.push("🔨 Tu remportes " + a.name.toLowerCase() + " pour " + C.fmt(paid) + ". Sa vraie valeur était " + C.fmt(a.value) + ", " + verdict + ".");
  }
  winner.stats.bonheur = C.clamp(winner.stats.bonheur + (a.value > paid ? 5 : -3), 0, 100);
  const rivals = a.history.map((h) => h.seat).filter((s, i, arr) => s !== winner.seat && arr.indexOf(s) === i);
  rivals.forEach((s) => { const q = g.players[s]; if (q && q.alive) { q.yearLog.push("🔨 Tu as enchéri sur " + a.name.toLowerCase() + ", mais " + winner.name + " l'emporte à " + C.fmt(paid) + "."); SK.touch(g, winner.seat, s, { riv: 3, aff: -1 }); } });
  res.text = winner.name + " remporte la vente pour " + C.fmt(paid) + ". La vraie valeur était " + C.fmt(a.value) + ", " + verdict + ".";
  g.news(winner, "🔨 " + winner.name + " remporte " + a.name.toLowerCase() + " aux enchères" + (g.settings.wealthView === "exact" ? " pour " + C.fmt(paid) : "") + ".", "money");
  a.result = res;
}

// ---------- procès ----------
const KIND_FACT = { steal: "a volé de l'argent à", rumor: "a répandu des rumeurs sur", arnaque: "a arnaqué", chantage: "a fait chanter", sabotage: "a saboté le travail de", denounce: "a dénoncé", saccager_biens: "a saccagé les biens de", ruiner_affaires: "a cherché à ruiner les affaires de", faire_licencier: "a fait licencier", fouiller_passe: "a fouillé dans le passé de", tendre_piege: "a tendu un piège à" };
function canTrial(g, A, B) { return g.alivePlayers().some((p) => p !== A && p !== B && !p.prison); }
function queueTrial(g, A, B, gr) {
  queue(g).push({ type: "trial", plaintiff: A.seat, accused: B.seat, gkind: gr ? gr.kind : null, loot: gr ? gr.loot || 0 : 0 });
}
function buildTrial(g, q) {
  const A = g.players[q.plaintiff], B = g.players[q.accused];
  if (!A.alive || !B.alive) return null;
  const jurors = g.alivePlayers().filter((p) => p !== A && p !== B && !p.prison).map((p) => p.seat);
  if (!jurors.length) { settleTrial(g, { plaintiff: q.plaintiff, accused: q.accused, gkind: q.gkind, loot: q.loot }, "acquit", 0, true); return null; }
  const facts = [A.name + " accuse " + B.name + " de lui avoir fait du tort. " + B.name + " " + (KIND_FACT[q.gkind] || "a causé du tort à") + " " + A.name + " l'an dernier."];
  if (q.loot > 0) facts.push("La somme en jeu est de " + C.fmt(q.loot) + ".");
  const bd = SK.bond(g, A.seat, B.seat);
  facts.push(bd.riv >= 25 ? "Leur rivalité est connue de tous." : bd.aff >= 20 ? "Ils étaient plutôt proches avant cette affaire." : "Ils se connaissent peu.");
  const opts = [
    { id: "acquit", l: "Acquitter", d: "Les faits ne tiennent pas. " + A.name + " perd la face." },
    { id: "mediation", l: "Imposer une médiation", d: "Pas d'argent, mais ils doivent faire la paix." },
    { id: "amende", l: "Amende et excuses publiques", d: B.name + " paie une amende à " + A.name + " et perd en réputation." },
    { id: "dommages", l: "Lourds dommages et intérêts", d: B.name + " rembourse " + A.name + " et paie davantage." },
  ];
  if (g.settings.mature && ["steal", "arnaque", "chantage", "sabotage", "saccager_biens"].includes(q.gkind)) opts.push({ id: "prison", l: "Peine de prison", d: B.name + " part en prison pour un à trois ans." });
  const now = g.now();
  const t = { id: nextId(g), kind: "trial", state: "vote", plaintiff: A.seat, accused: B.seat, gkind: q.gkind, loot: q.loot || 0, facts, opts, jurors, votes: {}, result: null, deadline: now + VOTE_MS * g.timeScale, botAt: now + (2000 + Math.floor(g.rng() * 3000)) * g.timeScale };
  return t;
}
function voteTrial(g, t, seat, arg) {
  if (t.state !== "vote") return { ok: false, error: "Le vote est terminé." };
  if (!t.jurors.includes(seat)) return { ok: false, error: "Tu n'es pas juré dans cette affaire." };
  if (!t.opts.some((o) => o.id === arg)) return { ok: false, error: "Choix inconnu." };
  t.votes[seat] = arg; t.botAt = Math.min(t.botAt, g.now() + 600 * g.timeScale);
  return { ok: true };
}
function botVote(g, t, seat) {
  const p = g.players[seat]; const A = g.players[t.plaintiff], B = g.players[t.accused];
  const bA = SK.bond(g, seat, A.seat), bB = SK.bond(g, seat, B.seat);
  const lean = (bA.aff - bB.aff) / 100 + (bB.riv - bA.riv) / 120 + ((p.traits.honnete || 50) - 50) / 400 + (g.rng() - 0.5) * 0.7 + (p.bot ? require("./cerveau").jurorHarshness(g, p) * 2 : 0);
  const has = (id) => t.opts.some((o) => o.id === id);
  if (lean > 0.55 && has("prison") && g.rng() < 0.45) return "prison";
  if (lean > 0.35) return "dommages";
  if (lean > 0.1) return "amende";
  if (lean > -0.15) return "mediation";
  return "acquit";
}
const SOFT = ["acquit", "mediation", "amende", "dommages", "prison"];
function closeTrial(g, t) {
  const tally = {}; t.opts.forEach((o) => { tally[o.id] = 0; });
  Object.keys(t.votes).forEach((s) => { tally[t.votes[s]]++; });
  const max = Math.max.apply(null, Object.values(tally));
  const top = SOFT.filter((id) => tally[id] === max);
  const verdict = max === 0 ? "mediation" : top[0];
  t.state = "done"; g.liveHold = g.now() + HOLD_MS * g.timeScale;
  settleTrial(g, t, verdict, max);
  t.tally = tally;
}
function settleTrial(g, t, verdict, votes, noJury) {
  const A = g.players[t.plaintiff], B = g.players[t.accused];
  const FX = require("./fx");
  const nm = { acquit: "acquitté", mediation: "renvoyés à une médiation", amende: "condamné à une amende", dommages: "condamné à de lourds dommages et intérêts", prison: "condamné à de la prison" }[verdict];
  let line = "";
  const give = (amt) => (amt > 0 ? STK.settle(B, A, amt) : 0);
  switch (verdict) {
    case "acquit": A.stats.bonheur = C.clamp(A.stats.bonheur - 5, 0, 100); A.stats.repute = C.clamp(A.stats.repute - 2, 0, 100); B.stats.repute = C.clamp(B.stats.repute + 4, 0, 100); SK.touch(g, A.seat, B.seat, { riv: 6 }); line = B.name + " est acquitté(e). " + A.name + " en sort humilié(e)."; break;
    case "mediation": SK.touch(g, A.seat, B.seat, { aff: 8, riv: -18 }); [A, B].forEach((x) => { x.stats.bonheur = C.clamp(x.stats.bonheur + 2, 0, 100); }); line = "Le jury impose une médiation. Les deux joueurs se serrent la main, du bout des doigts."; break;
    case "amende": { const m = give(Math.min(20000, Math.round(STK.liquidity(B) * 0.05))); B.stats.repute = C.clamp(B.stats.repute - 6, 0, 100); A.stats.bonheur = C.clamp(A.stats.bonheur + 4, 0, 100); SK.touch(g, A.seat, B.seat, { riv: 6 }); line = B.name + " paie " + C.fmt(m) + " à " + A.name + " et présente ses excuses."; break; }
    case "dommages": { const m = give(Math.round((t.loot || 0) + Math.min(80000, STK.liquidity(B) * 0.12))); B.stats.repute = C.clamp(B.stats.repute - 10, 0, 100); A.stats.repute = C.clamp(A.stats.repute + 2, 0, 100); A.stats.bonheur = C.clamp(A.stats.bonheur + 6, 0, 100); SK.touch(g, A.seat, B.seat, { riv: 10 }); line = B.name + " doit " + C.fmt(m) + " à " + A.name + "."; break; }
    case "prison": FX.applyFx(g, B, { prison: C.rint(g.rng, 1, 3) }, null); B.stats.repute = C.clamp(B.stats.repute - 12, 0, 100); A.stats.bonheur = C.clamp(A.stats.bonheur + 6, 0, 100); SK.touch(g, A.seat, B.seat, { riv: 14 }); line = B.name + " part en prison."; break;
  }
  const how = noJury ? "Faute de jurés, le juge tranche. " : "Le jury vote (" + votes + " voix). ";
  A.yearLog.push("⚖️ Procès contre " + B.name + ". " + how + line);
  B.yearLog.push("⚖️ Procès de " + A.name + ". " + how + line);
  g.alivePlayers().forEach((p) => { if (p !== A && p !== B) p.yearLog.push("⚖️ Tu as jugé " + B.name + " dans l'affaire de " + A.name + ". Verdict " + nm + "."); });
  g.news(A, "⚖️ Procès entre " + A.name + " et " + B.name + ". " + B.name + " est " + nm + ".", "justice");
  t.result = { verdict, text: line, label: nm };
}

// ---------- boucle ----------
function tick(g, t) {
  let changed = false;
  for (const it of lives(g)) {
    if (it.state === "done") continue;
    if (it.kind === "trial") {
      const A = g.players[it.plaintiff], B = g.players[it.accused];
      if (!A.alive || !B.alive) { it.state = "done"; it.result = { verdict: "acquit", text: "L'affaire est abandonnée.", label: "abandonnée" }; changed = true; break; }
      if (t >= it.botAt) {
        it.jurors.forEach((s) => { const p = g.players[s]; if (it.votes[s] === undefined && g.controlled(p) && p.alive) { it.votes[s] = botVote(g, it, s); changed = true; } });
        it.botAt = t + 1500 * g.timeScale;
      }
      it.jurors = it.jurors.filter((s) => g.players[s].alive);
      const all = it.jurors.every((s) => it.votes[s] !== undefined);
      if (all || t >= it.deadline) { closeTrial(g, it); changed = true; }
      break;
    }
    // enchère, les robots enchérissent à leur rythme, même si l'horloge a sauté de plusieurs secondes
    if (it.state === "live") {
      const noHuman = !g.alivePlayers().some((p) => !g.controlled(p));
      if (noHuman) { stepBots(g, it, t, true); finishAuction(g, it); changed = true; break; }
      if (stepBots(g, it, t, false)) changed = true;
      // quand tous les autres se sont couchés, le tour se termine plus vite
      const others = bidders(g, it).filter((p) => p.seat !== it.leader && ((g.controlled(p) && it.bots[p.seat] && !it.bots[p.seat].out) || (!g.controlled(p) && !it.folded[p.seat])));
      if (it.leader !== null && !others.length && it.endAt > t + 2500 * g.timeScale) { it.endAt = t + 2500 * g.timeScale; changed = true; }
      if (t >= it.endAt) { finishAuction(g, it); changed = true; }
    }
    break;
  }
  return changed;
}

// ---------- vue ----------
function viewFor(g, seat) {
  const cur = lives(g).find((x) => x.state !== "done") || lives(g).slice().reverse().find((x) => x.state === "done");
  const done = lives(g).filter((x) => x.state === "done" && x !== cur).map((x) => (x.kind === "trial" ? { name: "Procès", ic: "⚖️", text: x.result ? x.result.text : "" } : { name: x.name, ic: x.ic, text: x.result ? x.result.text : "" }));
  if (!cur) return { cur: null, done };
  const p = g.players[seat];
  if (cur.kind === "trial") {
    const A = g.players[cur.plaintiff], B = g.players[cur.accused];
    return { done, cur: { kind: "trial", id: cur.id, state: cur.state, ic: "⚖️", facts: cur.facts, opts: cur.opts, plaintiff: { seat: A.seat, name: A.name }, accused: { seat: B.seat, name: B.name }, role: seat === A.seat ? "plaignant" : seat === B.seat ? "accusé" : cur.jurors.includes(seat) ? "juré" : "spectateur",
      myVote: cur.votes[seat] || null, voted: Object.keys(cur.votes).length, jurors: cur.jurors.map((s) => g.players[s].name), deadline: cur.deadline, result: cur.result, tally: cur.tally || null } };
  }
  const nm = (s) => (s === null || s === undefined ? null : { seat: s, name: g.players[s].name });
  const liq = p && p.alive ? STK.liquidity(p) : 0;
  return { done, cur: { kind: "auction", id: cur.id, state: cur.state, ic: cur.ic, name: cur.name, desc: cur.desc, lo: cur.lo, hi: cur.hi, label: cur.label, exact: !!cur.exact, start: cur.start, price: cur.price, leader: nm(cur.leader), seller: nm(cur.seller),
    history: cur.log.slice(-8).map((h) => ({ name: g.players[h.seat].name, amount: h.amount || 0, fold: !!h.fold, you: h.seat === seat })).reverse(), endAt: cur.endAt, minNext: minNext(cur), minStep: minStep(cur), liquidity: liq,
    canBid: cur.state === "live" && !!p && p.alive && !p.prison && cur.seller !== seat && cur.leader !== seat && !cur.folded[seat], iLead: cur.leader === seat, folded: !!cur.folded[seat], canFold: cur.state === "live" && !!p && p.alive && !p.prison && cur.seller !== seat && cur.leader !== seat && !cur.folded[seat], result: cur.result, span: FIRST_MS * g.timeScale,
    bidders: bidders(g, cur).map((q) => ({ name: q.name, you: q.seat === seat, out: !!cur.folded[q.seat] || !!(cur.bots[q.seat] && cur.bots[q.seat].out) })) } };
}
module.exports = { queueEstate, queueAsset, queueShare, queueTrial, canTrial, rollTable, pending, open, act, tick, viewFor, fourchette, lives, minNext };
