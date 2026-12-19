// ============================================================
// RICHISSIME DESTINY — Autres jeux à deux avec mise
// Poker avec relances, dés du menteur, duel de portefeuille, quête secondaire.
// Même principe que le blackjack, tout est calculé sur le serveur.
// ============================================================
const R = require("./rules");

const CAT = ["une carte haute", "une paire", "deux paires", "un brelan", "une suite", "une couleur", "un full", "un carré", "une quinte flush"];
function rank5(cards) {
  const rs = cards.map((c) => c.r).sort((a, b) => b - a);
  const flush = cards.every((c) => c.s === cards[0].s);
  let sh = 0;
  if (new Set(rs).size === 5) { if (rs[0] - rs[4] === 4) sh = rs[0]; else if (rs[0] === 14 && rs[1] === 5 && rs[4] === 2) sh = 5; }
  const cnt = {}; rs.forEach((r) => { cnt[r] = (cnt[r] || 0) + 1; });
  const groups = Object.keys(cnt).map(Number).sort((a, b) => cnt[b] - cnt[a] || b - a);
  const k = groups.map((r) => cnt[r]);
  let cat;
  if (sh && flush) cat = 8; else if (k[0] === 4) cat = 7; else if (k[0] === 3 && k[1] === 2) cat = 6; else if (flush) cat = 5; else if (sh) cat = 4;
  else if (k[0] === 3) cat = 3; else if (k[0] === 2 && k[1] === 2) cat = 2; else if (k[0] === 2) cat = 1; else cat = 0;
  const tb = sh ? [sh] : groups;
  let v = cat; tb.forEach((x) => { v = v * 15 + x; }); for (let i = tb.length; i < 5; i++) v *= 15;
  return v;
}
function best(cards) {
  const n = cards.length; let top = -1;
  if (n <= 5) return rank5(cards);
  for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
    const rest = cards.filter((_, i) => i !== a && i !== b);
    top = Math.max(top, rank5(rest));
  }
  return top;
}
const catOf = (v) => { let c = 0; let x = v; for (let i = 0; i < 5; i++) x = Math.floor(x / 15); return Math.min(8, x); };
// la catégorie vient du plus gros chiffre, on la retrouve en divisant par 15 cinq fois
const catName = (cards) => CAT[catOf(best(cards))];

module.exports = function make(H) {
  const { finish, stageDeadline, other, C } = H;
  const K = {};

  // ---------- poker ----------
  K.poker = {
    init(g, m) {
      m.hands = {}; m.hands[m.a] = [m.deck.pop(), m.deck.pop()]; m.hands[m.b] = [m.deck.pop(), m.deck.pop()];
      m.board = []; m.pstage = 0; m.moves = {}; m.hist = [];
      m.unit = Math.max(10, Math.round(m.amount * 0.25)); m.level = m.unit; m.stage = "jeu";
    },
    strength(m, seat, rng, p) {
      const cards = m.hands[seat].concat(m.board);
      let s;
      if (m.board.length === 0) {
        const [x, y] = m.hands[seat].map((c) => c.r).sort((a, b) => b - a);
        s = x === y ? 0.7 + x / 60 : 0.3 + (x + y) / 80 + (m.hands[seat][0].s === m.hands[seat][1].s ? 0.06 : 0);
      } else {
        const c = catOf(best(cards));
        s = [0.28, 0.5, 0.74, 0.86, 0.9, 0.93, 0.97, 0.99, 1][c];
        if (c === 0) { const hi = Math.max.apply(null, m.hands[seat].map((x) => x.r)); s += hi / 100; }
      }
      return s + (rng() - 0.5) * 0.2;
    },
    auto(g, m, seat) {
      const p = g.players[seat]; const rng = g.rng;
      const bold = (p.traits.courage - 50) / 100;
      const s = this.strength(m, seat, rng, p);
      if (s < 0.3 && m.pstage >= 1 && rng() < 0.55 - bold * 0.3) return { action: "play", arg: "fold" };
      if ((s > 0.7 || rng() < 0.1 + Math.max(0, bold) * 0.15) && m.level < m.amount) return { action: "play", arg: "raise" };
      return { action: "play", arg: "call" };
    },
    act(g, m, seat, arg) {
      if (!["fold", "call", "raise"].includes(arg)) return { ok: false, error: "Choisis une action." };
      if (m.moves[seat] !== undefined) return { ok: false, error: "Tu as déjà choisi." };
      if (arg === "raise" && m.level >= m.amount) arg = "call";
      m.moves[seat] = arg; m.botAt = g.now() + 400 * g.timeScale;
      if (m.moves[m.a] !== undefined && m.moves[m.b] !== undefined) this.resolve(g, m);
      return { ok: true };
    },
    resolve(g, m) {
      const ma = m.moves[m.a], mb = m.moves[m.b];
      m.hist.push({ stage: m.pstage, a: ma, b: mb, level: m.level });
      m.moves = {};
      if (ma === "fold" || mb === "fold") {
        if (ma === "fold" && mb === "fold") return finish(g, m, null, 0, {});
        const w = ma === "fold" ? m.b : m.a, L = other(m, w);
        return finish(g, m, w, Math.min(m.amount, m.level), { text: g.players[L].name + " s'est couché(e) avant la fin, la mise est de " + C.fmt(Math.min(m.amount, m.level)) + "." });
      }
      const up = (ma === "raise" ? 1 : 0) + (mb === "raise" ? 1 : 0);
      m.level = Math.min(m.amount, m.level + up * m.unit);
      if (m.pstage >= 3) {
        const sa = best(m.hands[m.a].concat(m.board)), sb = best(m.hands[m.b].concat(m.board));
        const w = sa > sb ? m.a : sb > sa ? m.b : null;
        const wh = w === null ? "" : g.players[w].name + " gagne avec " + catName(m.hands[w].concat(m.board)) + " contre " + catName(m.hands[other(m, w)].concat(m.board)) + ".";
        return finish(g, m, w, m.level, { text: wh });
      }
      m.pstage++;
      if (m.pstage === 1) { m.board.push(m.deck.pop(), m.deck.pop(), m.deck.pop()); } else m.board.push(m.deck.pop());
      stageDeadline(g, m);
    },
    view(g, m, seat, base, done) {
      const op = other(m, seat);
      base.poker = { mine: m.hands[seat], theirs: done ? m.hands[op] : [null, null], board: m.board, stage: m.pstage, level: m.level, cap: m.amount, unit: m.unit,
        hist: m.hist.map((h) => ({ stage: h.stage, you: seat === m.a ? h.a : h.b, them: seat === m.a ? h.b : h.a })), picked: m.moves[seat] !== undefined, theirPicked: m.moves[op] !== undefined,
        cat: m.board.length ? catName(m.hands[seat].concat(m.board)) : "" };
      base.canAct = !done && m.moves[seat] === undefined;
    },
    desc: "Poker à deux",
  };

  // ---------- dés du menteur ----------
  const NDICE = 4;
  const bidOk = (m, q, f) => { if (!(q >= 1 && q <= NDICE * 2 && f >= 1 && f <= 6)) return false; if (!m.bid) return true; return q > m.bid.q || (q === m.bid.q && f > m.bid.f); };
  const countFace = (m, f) => m.dice[m.a].concat(m.dice[m.b]).filter((d) => d === f).length;
  K.menteur = {
    init(g, m) {
      m.dice = {}; [m.a, m.b].forEach((s) => { m.dice[s] = Array.from({ length: NDICE }, () => 1 + Math.floor(g.rng() * 6)); });
      m.bid = null; m.turn = m.a; m.bids = []; m.stage = "jeu";
    },
    auto(g, m, seat) {
      const p = g.players[seat]; const rng = g.rng; const bold = (p.traits.courage - 50) / 100;
      const mine = m.dice[seat];
      const own = (f) => mine.filter((d) => d === f).length;
      const tail = (need) => { // chance qu'il y ait au moins "need" dés de la face parmi les dés cachés
        if (need <= 0) return 1; let pr = 0; const n = NDICE;
        const binom = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
        for (let k = need; k <= n; k++) pr += binom(n, k) * Math.pow(1 / 6, k) * Math.pow(5 / 6, n - k);
        return pr;
      };
      if (m.bid) {
        const pr = tail(m.bid.q - own(m.bid.f));
        if (pr < 0.22 + bold * 0.1 + (rng() - 0.5) * 0.1) return { action: "liar" };
      }
      // meilleure annonce possible juste au dessus
      let bestBid = null, bestP = -1;
      for (let q = 1; q <= NDICE * 2; q++) for (let f = 1; f <= 6; f++) {
        if (!bidOk(m, q, f)) continue;
        const pr = tail(q - own(f)) + (rng() - 0.5) * 0.08;
        const step = m.bid ? (q - m.bid.q) * 6 + (f - m.bid.f) : 0;
        const score = pr - step * 0.015;
        if (score > bestP) { bestP = score; bestBid = { q, f }; }
      }
      if (!bestBid) return { action: "liar" };
      if (m.bid && bestP < 0.2 - bold * 0.1) return { action: "liar" };
      return { action: "bid", arg: bestBid };
    },
    act(g, m, seat, action, arg) {
      if (m.turn !== seat) return { ok: false, error: "Ce n'est pas ton tour." };
      if (action === "bid") {
        const q = Math.floor(Number(arg && arg.q)), f = Math.floor(Number(arg && arg.f));
        if (!bidOk(m, q, f)) return { ok: false, error: "Il faut annoncer plus que " + (m.bid ? m.bid.q + " dé" + (m.bid.q > 1 ? "s" : "") + " de " + m.bid.f : "rien") + "." };
        m.bid = { q, f, by: seat }; m.bids.push({ q, f, by: seat }); m.turn = other(m, seat);
        m.botAt = g.now() + 600 * g.timeScale; stageDeadline(g, m);
        return { ok: true };
      }
      if (action === "liar") {
        if (!m.bid) return { ok: false, error: "Personne n'a rien annoncé." };
        const n = countFace(m, m.bid.f); const truth = n >= m.bid.q;
        const bidder = m.bid.by, caller = seat;
        const w = truth ? bidder : caller;
        m.reveal = true;
        return finish(g, m, w, m.amount, { text: g.players[caller].name + " dit « menteur ». Il y avait " + n + " dé" + (n > 1 ? "s" : "") + " de " + m.bid.f + " pour " + m.bid.q + " annoncé" + (m.bid.q > 1 ? "s" : "") + ", " + (truth ? "l'annonce était vraie." : "c'était un bluff.") }) || { ok: true };
      }
      return { ok: false, error: "Action inconnue." };
    },
    view(g, m, seat, base, done) {
      const op = other(m, seat);
      base.menteur = { mine: m.dice[seat], theirs: done ? m.dice[op] : m.dice[op].map(() => null), bid: m.bid ? { q: m.bid.q, f: m.bid.f, you: m.bid.by === seat } : null,
        bids: m.bids.map((b) => ({ q: b.q, f: b.f, you: b.by === seat })), myTurn: m.turn === seat, max: NDICE * 2 };
      base.canAct = !done && m.turn === seat;
    },
    desc: "Dés du menteur",
  };

  // ---------- duel de portefeuille ----------
  const PK = [["livret", "Livret"], ["etf", "Indice mondial"], ["actions", "Actions"], ["crypto", "Cryptos"]];
  const gauss = (rng) => (rng() + rng() + rng() + rng() - 2) * 1.7;
  K.portefeuille = {
    init(g, m) { m.picks = {}; m.stage = "jeu"; },
    auto(g, m, seat) {
      const p = g.players[seat]; const r = g.rng() + (p.traits.courage - 50) / 160 - (p.traits.prudent - 50) / 220;
      return { action: "play", arg: r < 0.2 ? "livret" : r < 0.55 ? "etf" : r < 0.85 ? "actions" : "crypto" };
    },
    act(g, m, seat, arg) {
      if (!PK.some((x) => x[0] === arg)) return { ok: false, error: "Choisis un placement." };
      if (m.picks[seat] !== undefined) return { ok: false, error: "Tu as déjà choisi." };
      m.picks[seat] = arg; m.botAt = g.now() + 400 * g.timeScale;
      if (m.picks[m.a] !== undefined && m.picks[m.b] !== undefined) {
        const ret = (k) => { const a = R.ASSET_KINDS[k] || { g: 0.03, v: 0.1 }; return a.g + a.v * gauss(g.rng); };
        const ra = ret(m.picks[m.a]), rb = ret(m.picks[m.b]);
        const pc = (x) => (x >= 0 ? "+" : "−") + Math.abs(Math.round(x * 100)) + " %";
        const nm = (k) => (PK.find((x) => x[0] === k) || [0, k])[1].toLowerCase();
        const diff = Math.abs(ra - rb);
        const pay = Math.max(Math.round(m.amount * 0.08), Math.min(m.amount, Math.round(m.amount * diff * 2.5)));
        m.rets = { [m.a]: ra, [m.b]: rb };
        const w = Math.abs(ra - rb) < 0.002 ? null : ra > rb ? m.a : m.b;
        const L = w === null ? null : other(m, w);
        return finish(g, m, w, pay, w === null ? {} : { text: g.players[w].name + " (" + nm(m.picks[w]) + ", " + pc(m.rets[w]) + ") devance " + g.players[L].name + " (" + nm(m.picks[L]) + ", " + pc(m.rets[L]) + ") sur l'année." }) || { ok: true };
      }
      return { ok: true };
    },
    view(g, m, seat, base, done) {
      const op = other(m, seat);
      base.portefeuille = { options: PK.map((x) => ({ id: x[0], l: x[1], ic: (R.ASSET_KINDS[x[0]] || {}).ic || "📈", d: (R.ASSET_KINDS[x[0]] || {}).d || "" })), mine: m.picks[seat] || null, theirs: done ? m.picks[op] : null, theirPicked: m.picks[op] !== undefined,
        rets: done && m.rets ? { you: m.rets[seat], them: m.rets[op] } : null };
      base.canAct = !done && m.picks[seat] === undefined;
    },
    desc: "Duel de portefeuille",
  };

  // ---------- quête secondaire à deux ----------
  const QUESTS = [
    { t: "L'expédition du grenier", ic: "🗝️", steps: [
      { t: "Un vieux coffre scellé dans le grenier d'un notaire. Il faut l'ouvrir avant la fermeture.", o: [["Forcer la serrure à la hache", "sport", 0.3], ["Chercher la clé dans le bureau", "intel", 0.1], ["Séduire la secrétaire pour qu'elle l'ouvre", "charme", 0.2]] },
      { t: "Dans le coffre, une carte vers une cave à vin cachée. La nuit tombe.", o: [["Partir tout de suite en voiture", "courage", 0.25], ["Étudier la carte avant de bouger", "intel", 0.1], ["Demander son chemin au village", "charme", 0.15]] },
      { t: "La cave est gardée par un chien énorme et un voisin curieux.", o: [["Distraire le voisin avec une histoire", "charme", 0.2], ["Passer par la fenêtre arrière", "sport", 0.3], ["Négocier calmement avec le propriétaire", "intel", 0.1]] }] },
    { t: "Le tournoi des quartiers", ic: "🏆", steps: [
      { t: "Un tournoi amateur offre un prix surprenant. Il faut d'abord se faire inscrire.", o: [["Payer un pot de vin à l'organisateur", "courage", 0.3], ["Remplir le dossier parfaitement", "intel", 0.1], ["Faire du charme au comité", "charme", 0.2]] },
      { t: "Première épreuve, une course d'obstacles sous la pluie.", o: [["Foncer sans réfléchir", "sport", 0.3], ["Choisir le bon trajet", "intel", 0.15], ["Encourager la foule pour avoir son soutien", "charme", 0.2]] },
      { t: "La finale se joue sur un coup de dés truqué par un rival.", o: [["Dénoncer la triche publiquement", "courage", 0.25], ["Remplacer discrètement les dés", "intel", 0.2], ["Gagner quand même à la régulière", "sport", 0.15]] }] },
    { t: "Le dossier volé", ic: "🕵️", steps: [
      { t: "Un dossier compromettant a disparu d'un bureau. On soupçonne un employé du troisième.", o: [["Fouiller son casier la nuit", "courage", 0.3], ["Recouper les horaires de badge", "intel", 0.1], ["Le faire parler autour d'un café", "charme", 0.15]] },
      { t: "Une piste mène à un entrepôt désaffecté.", o: [["Entrer par le toit", "sport", 0.3], ["Surveiller de loin avec des jumelles", "intel", 0.1], ["Frapper à la porte avec un faux prétexte", "charme", 0.2]] },
      { t: "Le coupable tente de fuir avec le dossier.", o: [["Le poursuivre à pied", "sport", 0.25], ["Lui barrer la route avec un bluff", "courage", 0.2], ["Appeler quelqu'un qui le connaît", "charme", 0.1]] }] },
    { t: "La croisière imprévue", ic: "⛵", steps: [
      { t: "Un voilier est à vendre à bas prix mais sans équipage. Une tempête est annoncée.", o: [["Partir avant l'orage", "courage", 0.35], ["Attendre et lire la météo", "intel", 0.1], ["Recruter un équipage au bar du port", "charme", 0.2]] },
      { t: "En mer, la voile se déchire.", o: [["Grimper pour la réparer", "sport", 0.3], ["Improviser une voile avec une bâche", "intel", 0.15], ["Appeler les secours avec calme", "charme", 0.1]] },
      { t: "Une île apparaît avec un petit trésor de contrebandier.", o: [["Creuser sans attendre", "sport", 0.2], ["Interpréter les marques sur les rochers", "intel", 0.1], ["Marchander avec un pêcheur qui connaît l'endroit", "charme", 0.15]] }] },
    { t: "Le grand marché de l'ancien", ic: "🏺", steps: [
      { t: "Une brocante géante, et un vendeur qui ignore la vraie valeur de son stock.", o: [["Acheter en lot avec audace", "courage", 0.3], ["Repérer les pièces rares", "intel", 0.1], ["Faire parler le vendeur", "charme", 0.15]] },
      { t: "Un collectionneur rival veut la même pièce.", o: [["Surenchérir sans limite", "courage", 0.35], ["Lui proposer un échange malin", "intel", 0.15], ["Lui faire croire qu'elle est fausse", "charme", 0.25]] },
      { t: "Revente express avant la fin du marché.", o: [["Crier l'affaire sur la place", "charme", 0.2], ["Viser un expert en annonce", "intel", 0.1], ["Courir jusqu'au bon acheteur", "sport", 0.2]] }] },
  ];
  K.quete = {
    init(g, m) {
      m.q = QUESTS[Math.floor(g.rng() * QUESTS.length)]; m.step = 0; m.picks = {}; m.pts = {}; m.pts[m.a] = 0; m.pts[m.b] = 0; m.qlog = []; m.stage = "jeu";
    },
    auto(g, m, seat) {
      const p = g.players[seat]; const opts = m.q.steps[m.step].o;
      const sc = opts.map((o, i) => ({ i, v: (statOf(p, o[1]) / 100) - o[2] * 0.4 + g.rng() * 0.35 }));
      sc.sort((x, y) => y.v - x.v);
      return { action: "play", arg: sc[0].i };
    },
    act(g, m, seat, arg) {
      const i = Math.floor(Number(arg));
      if (!(i >= 0 && i < 3)) return { ok: false, error: "Choisis une option." };
      if (m.picks[seat] !== undefined) return { ok: false, error: "Tu as déjà choisi." };
      m.picks[seat] = i; m.botAt = g.now() + 400 * g.timeScale;
      if (m.picks[m.a] !== undefined && m.picks[m.b] !== undefined) this.resolve(g, m);
      return { ok: true };
    },
    resolve(g, m) {
      const st = m.q.steps[m.step]; const row = {};
      [m.a, m.b].forEach((s) => {
        const o = st.o[m.picks[s]]; const p = g.players[s];
        const skill = statOf(p, o[1]) / 100; const roll = g.rng();
        let pts = Math.round(1 + skill * 3 + roll * 3 - o[2] * 2);
        let fate = "ok";
        if (roll < o[2] * 0.7) { pts = Math.max(0, pts - 4); fate = "bad"; } else if (roll > 1 - o[2] * 0.7) { pts += 3; fate = "great"; }
        pts = Math.max(0, pts); m.pts[s] += pts;
        const line = fate === "bad" ? "Ça tourne mal." : fate === "great" ? "Coup de maître." : skill > 0.6 ? "Bien joué." : "Ça passe de justesse.";
        row[s] = { choice: o[0], pts, line };
      });
      m.qlog.push({ row }); m.picks = {}; m.step++;
      if (m.step >= m.q.steps.length) {
        const w = m.pts[m.a] > m.pts[m.b] ? m.a : m.pts[m.b] > m.pts[m.a] ? m.b : null;
        return finish(g, m, w, m.amount, w === null ? {} : { text: g.players[w].name + " mène la quête à bien avec " + m.pts[w] + " points contre " + m.pts[other(m, w)] + "." });
      }
      stageDeadline(g, m);
    },
    view(g, m, seat, base, done) {
      const op = other(m, seat);
      const sIdx = done ? m.q.steps.length - 1 : m.step;
      base.quete = { title: m.q.t, ic: m.q.ic, step: Math.min(m.step, m.q.steps.length - 1), total: m.q.steps.length,
        text: m.q.steps[Math.min(m.step, m.q.steps.length - 1)].t, options: done ? [] : m.q.steps[m.step].o.map((o) => ({ l: o[0], stat: o[1], risk: o[2] })), picked: m.picks[seat] !== undefined ? m.picks[seat] : null, theirPicked: m.picks[op] !== undefined,
        log: m.qlog.map((r) => ({ you: r.row[seat], them: r.row[op] })), pts: { you: m.pts[seat], them: m.pts[op] } };
      base.canAct = !done && m.picks[seat] === undefined;
    },
    desc: "Quête à deux",
  };
  function statOf(p, k) { return k === "courage" ? p.traits.courage : (p.stats[k] !== undefined ? p.stats[k] : 50); }
  return K;
};
