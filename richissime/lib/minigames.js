// ============================================================
// RICHISSIME DESTINY — Mini-jeux de cartes joués pour de vrai
// Blackjack à deux (chacun contre l'autre, avec le même paquet) et une mise.
// Tout est calculé sur le serveur, la main de l'adversaire n'est jamais envoyée avant la fin.
// ============================================================
const C = require("./core");
const STK = require("./stake");

const SUITS = ["♠", "♥", "♦", "♣"];
const RANKS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
const MINI_GAMES = { blackjack: { l: "Blackjack", ic: "🂡" }, pfc: { l: "Pierre, feuille, ciseaux", ic: "✊" }, chiffre: { l: "Le bon chiffre", ic: "🔢" },
  poker: { l: "Poker à deux", ic: "🃏" }, menteur: { l: "Dés du menteur", ic: "🎲" }, portefeuille: { l: "Duel de portefeuille", ic: "📈" }, quete: { l: "Quête à deux", ic: "🗺️" } };
// jeux à tours simultanés, au meilleur des trois manches
const SIM = { pfc: 1, chiffre: 1 };
const PFC = ["pierre", "feuille", "ciseaux"];
const PFC_L = { pierre: "la pierre", feuille: "la feuille", ciseaux: "les ciseaux" };

function newDeck(rng) {
  const d = [];
  SUITS.forEach((s) => RANKS.forEach((r) => d.push({ r, s })));
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

// ---------- blackjack ----------
function bjTotal(cards) {
  let t = 0, aces = 0;
  cards.forEach((c) => { if (c.r === 14) { aces++; t += 11; } else t += c.r >= 10 ? 10 : c.r; });
  while (t > 21 && aces > 0) { t -= 10; aces--; }
  return t;
}
const bjNatural = (cards) => cards.length === 2 && bjTotal(cards) === 21;
// force d'une main de blackjack, du pire au meilleur
function bjScore(cards) {
  const t = bjTotal(cards);
  if (t > 21) return -1;
  return t * 10 + (bjNatural(cards) ? 5 : 0);
}

const cardName = (c) => ({ 11: "Valet", 12: "Dame", 13: "Roi", 14: "As" }[c.r] || String(c.r)) + c.s;
const showHand = (cards) => cards.map(cardName).join(" ");

// ---------- cycle de vie ----------
function enabled(g) { return true; }
function wants(g, f, t, game) { return enabled(g) && !!MINI_GAMES[game] && f.alive && t.alive; }

function stageDeadline(g, m) {
  const ms = g.timerMs(0.8);
  m.deadline = ms ? g.now() + ms : 0;
  m.botAt = g.now() + 500 + Math.floor(g.rng() * 700) * g.timeScale;
}

function queue(g, f, t, game, amount) {
  g.minis = g.minis || [];
  const amt = Math.max(0, Math.min(Math.floor(amount || 0), STK.liquidity(f), STK.liquidity(t)));
  const m = { id: g.minis.length + 1, kind: game, a: f.seat, b: t.seat, amount: amt, state: "play", deck: newDeck(g.rng), hands: {}, log: [], result: null, round: g.round };
  m.hands[f.seat] = []; m.hands[t.seat] = [];
  if (SIM[game]) { m.moves = {}; m.rounds = []; m.score = {}; m.score[f.seat] = 0; m.score[t.seat] = 0; m.stage = "jeu"; m.stood = {}; }
  if (game === "blackjack") {
    m.stood = {}; m.stood[f.seat] = false; m.stood[t.seat] = false;
    for (let i = 0; i < 2; i++) { m.hands[f.seat].push(m.deck.pop()); m.hands[t.seat].push(m.deck.pop()); }
    [f.seat, t.seat].forEach((s) => { if (bjTotal(m.hands[s]) >= 21) m.stood[s] = true; });
    m.stage = "jeu";
  }
  if (K[game]) K[game].init(g, m);
  stageDeadline(g, m);
  g.minis.push(m);
  return m;
}

const pending = (g) => (g.minis || []).some((m) => m.state === "play") || (!!g.miniHold && g.now() < g.miniHold);
function open(g) {
  g.phase = "mini";
  (g.minis || []).forEach((m) => { if (m.state === "play") stageDeadline(g, m); });
  g.deadline = 0;
}

function other(m, seat) { return seat === m.a ? m.b : m.a; }

// ---------- actions des joueurs ----------
function act(g, seat, id, action, arg) {
  if (g.phase !== "mini") return { ok: false, error: "Pas de partie en cours." };
  const m = (g.minis || []).find((x) => x.id === Number(id));
  if (!m || m.state !== "play" || (seat !== m.a && seat !== m.b)) return { ok: false, error: "Cette partie n'existe pas." };
  if (K[m.kind]) return m.kind === "menteur" ? K.menteur.act(g, m, seat, action, arg) : K[m.kind].act(g, m, seat, arg);
  if (SIM[m.kind]) return simAct(g, m, seat, arg);
  return bjAct(g, m, seat, action);
}

// ---------- jeux à tours simultanés ----------
function simAct(g, m, seat, arg) {
  if (m.moves[seat] !== undefined) return { ok: false, error: "Tu as déjà joué cette manche." };
  let mv;
  if (m.kind === "pfc") { if (!PFC.includes(arg)) return { ok: false, error: "Coup inconnu." }; mv = arg; }
  else { mv = Math.floor(Number(arg)); if (!(mv >= 1 && mv <= 9)) return { ok: false, error: "Choisis un chiffre de 1 à 9." }; }
  m.moves[seat] = mv;
  m.botAt = g.now() + 400 * g.timeScale;
  if (m.moves[m.a] !== undefined && m.moves[m.b] !== undefined) simRound(g, m);
  return { ok: true };
}
function simRound(g, m) {
  const ma = m.moves[m.a], mb = m.moves[m.b];
  let winner = null, target = null;
  if (m.kind === "pfc") {
    if (ma !== mb) winner = (PFC.indexOf(ma) + 1) % 3 === PFC.indexOf(mb) ? m.b : m.a;
  } else {
    target = 1 + Math.floor(g.rng() * 9);
    const da = Math.abs(ma - target), db = Math.abs(mb - target);
    if (da !== db) winner = da < db ? m.a : m.b;
  }
  m.rounds.push({ a: ma, b: mb, target, winner });
  if (winner !== null) m.score[winner]++;
  m.moves = {};
  const end = m.score[m.a] >= 2 || m.score[m.b] >= 2 || m.rounds.length >= 5;
  if (end) {
    const w = m.score[m.a] > m.score[m.b] ? m.a : m.score[m.b] > m.score[m.a] ? m.b : null;
    const L = w === null ? null : other(m, w);
    finish(g, m, w, m.amount, { text: w === null ? "" : g.players[w].name + " gagne " + m.score[w] + " manche" + (m.score[w] > 1 ? "s" : "") + " à " + m.score[L] + ".", score: w === null ? "" : " (" + m.score[w] + " à " + m.score[L] + ")" });
  } else stageDeadline(g, m);
}

function bjAct(g, m, seat, action) {
  if (m.stood[seat]) return { ok: false, error: "Tu as déjà fini ta main." };
  if (action === "hit") {
    m.hands[seat].push(m.deck.pop());
    const t = bjTotal(m.hands[seat]);
    if (t >= 21) m.stood[seat] = true;
  } else if (action === "stand") m.stood[seat] = true;
  else return { ok: false, error: "Action inconnue." };
  m.botAt = g.now() + 400 * g.timeScale;
  if (m.stood[m.a] && m.stood[m.b]) bjFinish(g, m);
  return { ok: true };
}

function bjFinish(g, m) {
  const sa = bjScore(m.hands[m.a]), sb = bjScore(m.hands[m.b]);
  let winner = null;
  if (sa > sb) winner = m.a; else if (sb > sa) winner = m.b;
  if (sa === -1 && sb === -1) winner = null;
  finish(g, m, winner, m.amount, {
    a: bjTotal(m.hands[m.a]), b: bjTotal(m.hands[m.b]),
    detail: (s) => showHand(m.hands[s]) + " (" + (bjTotal(m.hands[s]) > 21 ? "trop de points" : bjTotal(m.hands[s])) + ")",
  });
}

// ---------- fin de partie ----------
function finish(g, m, winnerSeat, stake, info) {
  const social = require("./social");
  const SK = require("./socialkit");
  m.state = "done"; m.deadline = 0;
  m.stage = "fin";
  const A = g.players[m.a], B = g.players[m.b];
  const ic = MINI_GAMES[m.kind].ic;
  const lines = { a: "", b: "" };
  let pubText;
  if (winnerSeat === null) {
    lines.a = lines.b = ic + " Égalité parfaite, personne ne perd rien.";
    pubText = A.name + " et " + B.name + " font match nul.";
    m.result = { winner: null, text: lines.a, pub: pubText, stake: 0 };
    A.stats.bonheur = C.clamp(A.stats.bonheur + 1, 0, 100); B.stats.bonheur = C.clamp(B.stats.bonheur + 1, 0, 100);
    A.yearLog.push(ic + " " + MINI_GAMES[m.kind].l + " contre " + B.name + ", égalité."); B.yearLog.push(ic + " " + MINI_GAMES[m.kind].l + " contre " + A.name + ", égalité.");
  } else {
    const W = g.players[winnerSeat], L = g.players[other(m, winnerSeat)];
    const amt = stake > 0 ? STK.settle(L, W, stake) : 0;
    W.stats.bonheur = C.clamp(W.stats.bonheur + 5, 0, 100); L.stats.bonheur = C.clamp(L.stats.bonheur - 4, 0, 100);
    W.stats.repute = C.clamp(W.stats.repute + 2, 0, 100);
    let how;
    if (info && info.text) how = info.text;
    else if (info && info.folded !== undefined) how = L.name + " s'est couché(e).";
    else how = W.name + " " + bjTotal(m.hands[W.seat]) + " contre " + (bjTotal(m.hands[L.seat]) > 21 ? "une main qui a sauté" : L.name + " " + bjTotal(m.hands[L.seat])) + ".";
    m.result = { winner: winnerSeat, text: how, pub: W.name + " bat " + L.name + (amt ? " et empoche " + C.fmt(amt) : "") + ".", stake: amt };
    const score = info && info.text ? (info.score || "") : info && info.folded !== undefined ? " (" + L.name + " s'est couché)" : " (" + bjTotal(m.hands[W.seat]) + " contre " + (bjTotal(m.hands[L.seat]) > 21 ? "main sautée" : bjTotal(m.hands[L.seat])) + ")";
    W.yearLog.push(ic + " " + MINI_GAMES[m.kind].l + " contre " + L.name + ", gagné" + (amt ? " " + C.fmt(amt) : "") + score + ".");
    L.yearLog.push(ic + " " + MINI_GAMES[m.kind].l + " contre " + W.name + ", perdu" + (amt ? " " + C.fmt(amt) : "") + score + ".");
    social.recordLoss(g, L, W, m.kind, amt);
    SK.touch(g, W.seat, L.seat, { riv: amt > 0 ? 3 : 1, aff: 1 });
  }
  g.news(winnerSeat === null ? null : g.players[winnerSeat], ic + " " + m.result.pub, "duel");
  g.miniHold = g.now() + 8000 * g.timeScale;
}

// ---------- IA des robots et des absents ----------
function autoMove(g, m, seat) {
  const p = g.players[seat];
  const rng = g.rng;
  if (m.kind === "pfc") return { action: "play", arg: PFC[Math.floor(rng() * 3)] };
  if (m.kind === "chiffre") return { action: "play", arg: Math.max(1, Math.min(9, Math.round(5 + (rng() + rng() - 1) * 4))) };
  {
    const mine = bjTotal(m.hands[seat]);
    const oppUp = m.hands[other(m, seat)][0];
    const up = oppUp.r === 14 ? 11 : Math.min(10, oppUp.r);
    const bold = (p.traits.courage - 50) / 100;
    let hit;
    if (mine <= 11) hit = true;
    else if (mine >= 18) hit = false;
    else if (mine === 17) hit = rng() < 0.05 + Math.max(0, bold) * 0.1;
    else hit = up >= 7 ? rng() < 0.7 + bold * 0.2 : rng() < 0.3 + bold * 0.2;
    return { action: hit ? "hit" : "stand" };
  }
  return { action: "stand" };
}

// ---------- autres jeux (poker, menteur, portefeuille, quête) ----------
const K = require("./minigames2")({ finish: (...a) => finish(...a), stageDeadline: (...a) => stageDeadline(...a), other: (...a) => other(...a), C });
function waitingSeats(m) {
  if (m.kind === "menteur") return [m.turn];
  const src = m.kind === "poker" ? m.moves : m.picks;
  return [m.a, m.b].filter((s) => src[s] === undefined);
}
function kTick(g, m, t) {
  let changed = false;
  const late = m.deadline && t >= m.deadline;
  for (const s of waitingSeats(m)) {
    if (m.state !== "play") break;
    const p = g.players[s];
    if (!p.alive) { finish(g, m, other(m, s), m.amount, {}); return true; }
    const bot = g.controlled(p);
    if ((bot && t >= m.botAt) || late) {
      const mv = K[m.kind].auto(g, m, s);
      act(g, s, m.id, mv.action, mv.arg);
      changed = true;
      if (late && !bot) p.missed = (p.missed || 0) + 1;
      if (m.state === "play") { m.botAt = g.now() + 300; if (late) stageDeadline(g, m); }
    }
  }
  return changed;
}
function tick(g, t) {
  let changed = false;
  for (const m of (g.minis || [])) {
    if (m.state !== "play") continue;
    if (K[m.kind]) { if (kTick(g, m, t)) changed = true; continue; }
    if (SIM[m.kind]) {
      const waiting = [m.a, m.b].filter((s) => m.moves[s] === undefined);
      const late = m.deadline && t >= m.deadline;
      for (const s of waiting) {
        if (m.state !== "play") break;
        const p = g.players[s];
        if (!p.alive) { finish(g, m, other(m, s), m.amount, {}); changed = true; break; }
        const bot = g.controlled(p);
        if ((bot && t >= m.botAt) || late) {
          const mv = autoMove(g, m, s);
          act(g, s, m.id, mv.action, mv.arg);
          changed = true;
          if (late && !bot) p.missed = (p.missed || 0) + 1;
          if (m.state === "play") m.botAt = g.now() + 300;
        }
      }
      if (m.state === "play" && m.deadline && t >= m.deadline + 6000 * g.timeScale) { const w = m.score[m.a] > m.score[m.b] ? m.a : m.score[m.b] > m.score[m.a] ? m.b : null; finish(g, m, w, m.amount, { text: w === null ? "" : g.players[w].name + " mène à la fin du temps.", score: "" }); changed = true; }
      continue;
    }
    // deux mains déjà terminées (par exemple deux blackjacks à la distribution), personne n'agira, on conclut tout de suite
    if (m.stood[m.a] && m.stood[m.b]) { bjFinish(g, m); changed = true; continue; }
    const seats = [m.a, m.b].filter((s) => !m.stood[s]);
    const late = m.deadline && t >= m.deadline;
    for (const s of seats) {
      if (m.state !== "play") break;
      const p = g.players[s];
      if (!p.alive) { finish(g, m, other(m, s), m.amount, {}); changed = true; break; }
      const bot = g.controlled(p);
      if ((bot && t >= m.botAt) || late) {
        const mv = autoMove(g, m, s);
        const before = m.state + m.stage;
        act(g, s, m.id, mv.action, mv.arg);
        changed = true;
        if (late && !bot) { p.missed = (p.missed || 0) + 1; }
        if (m.state === "play" && before === m.state + m.stage) m.botAt = g.now() + 300;
      }
    }
    // une partie coincée trop longtemps est terminée d'office
    if (m.state === "play" && m.deadline && t >= m.deadline + 4000 * g.timeScale) { m.stood[m.a] = m.stood[m.b] = true; bjFinish(g, m); changed = true; }
  }
  return changed;
}

// ---------- vue envoyée aux joueurs ----------
function cardView(c) { return { r: c.r, s: c.s, n: cardName(c) }; }
function viewFor(g, seat) {
  const out = [];
  (g.minis || []).forEach((m) => {
    const done = m.state === "done";
    const involved = seat === m.a || seat === m.b;
    const A = g.players[m.a], B = g.players[m.b];
    const base = { id: m.id, kind: m.kind, ic: MINI_GAMES[m.kind].ic, label: MINI_GAMES[m.kind].l, amount: m.amount, state: m.state, stage: m.stage, a: { seat: m.a, name: A.name, avatar: A.avatar }, b: { seat: m.b, name: B.name, avatar: B.avatar }, deadline: m.deadline || 0, involved };
    if (done) base.result = m.result;
    if (!involved) { out.push(base); return; }
    const op = other(m, seat);
    const mine = m.hands[seat], theirs = m.hands[op];
    base.you = seat;
    if (K[m.kind]) { base.theirs = { name: g.players[op].name, count: 0, cards: [] }; base.mine = { cards: [] }; base.actions = []; K[m.kind].view(g, m, seat, base, done); out.push(base); return; }
    if (SIM[m.kind]) {
      base.sim = { score: { you: m.score[seat], them: m.score[op] }, need: 2, rounds: m.rounds.map((r) => ({ you: seat === m.a ? r.a : r.b, them: seat === m.a ? r.b : r.a, target: r.target, res: r.winner === null ? "draw" : r.winner === seat ? "win" : "lose" })), picked: m.moves[seat] !== undefined, theirPicked: m.moves[op] !== undefined };
      base.theirs = { name: g.players[op].name, count: 0, cards: [] }; base.mine = { cards: [] };
      base.canAct = !done && m.moves[seat] === undefined; base.actions = base.canAct ? ["play"] : [];
      out.push(base); return;
    }
    base.mine = { cards: mine.map(cardView) };
    const reveal = done;
    base.theirs = { name: g.players[op].name, count: theirs.length, cards: theirs.map((c, i) => (reveal || i === 0 ? cardView(c) : null)) };
    base.mine.total = bjTotal(mine); base.mine.stood = !!m.stood[seat]; base.mine.bust = bjTotal(mine) > 21; base.mine.natural = bjNatural(mine);
    base.theirs.stood = !!m.stood[op];
    if (reveal) { base.theirs.total = bjTotal(theirs); base.theirs.bust = bjTotal(theirs) > 21; }
    base.canAct = !done && !m.stood[seat];
    base.actions = base.canAct ? ["hit", "stand"] : [];
    out.push(base);
  });
  return out;
}

module.exports = { MINI_GAMES, newDeck, bjTotal, bjNatural, enabled, wants, queue, pending, open, act, tick, viewFor, autoMove };
