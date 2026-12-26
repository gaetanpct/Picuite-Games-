// Suite logique. Une suite de nombres, de lettres ou de dessins avec un trou. Trouve vite ce qui manque.
// Plus on répond vite, plus on gagne de points. Une erreur te bloque quelques secondes. Les suites deviennent plus fines à chaque manche.
const U = require("../pg-util.js");

const COLORS = ["🔴", "🔵", "🟢", "🟡", "🟣", "🟠"], SHAPES = ["⭐", "❤️", "🔷", "🔺", "🌙", "🍀"], LET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// une suite est expliquée si une règle simple la décrit en entier. Sert à vérifier qu'une seule proposition convient
function explains(seq) {
  const n = seq.length;
  if (seq.every((x) => /^-?\d+$/.test(x))) {
    const a = seq.map(Number); const d = a.slice(1).map((v, i) => v - a[i]);
    if (d.every((x) => x === d[0])) return true;
    if (a.every((v) => v !== 0) && a.slice(1).every((v, i) => v * a[0] === a[i] * a[1])) return true;
    const d2 = d.slice(1).map((v, i) => v - d[i]); if (d2.length >= 2 && d2.every((x) => x === d2[0])) return true;
    if (d.length >= 4 && d.every((x, i) => x === d[i % 2])) return true;
    if (n >= 5 && a.slice(2).every((v, i) => v === a[i] + a[i + 1])) return true;
    return false;
  }
  if (seq.every((x) => /^[A-Z]$/.test(x))) { const a = seq.map((x) => x.charCodeAt(0)); const d = a.slice(1).map((v, i) => v - a[i]); return d.every((x) => x === d[0]); }
  for (let p = 1; p <= Math.floor(n / 2); p++) if (seq.every((x, i) => i < p || x === seq[i - p])) return true;
  return false;
}
// vrai si exactement une proposition, la bonne, rend la suite cohérente
function unique(g) {
  const hi = g.seq.indexOf("?"); if (hi < 0) return false; const okIdx = []; g.opts.forEach((o, i) => { const f = g.seq.slice(); f[hi] = String(o); if (explains(f)) okIdx.push(i); });
  return okIdx.length === 1 && okIdx[0] === g.good && new Set(g.opts).size === g.opts.length;
}
exports.explains = explains; exports.uniqueAnswer = unique;
exports.create = function (ctx) {
  const rnd = ctx.rnd; const ROUNDS = Math.max(4, Math.round(6 * (ctx.len < 0.8 ? 0.75 : ctx.len > 1.2 ? 1.2 : 1))); const LIM = 14 * ctx.pace;
  const P = ctx.players.map((m) => ({ id: m.id, k: m.color, name: m.name, score: 0, solved: false, gain: 0, wrong: 0, lockT: 0, tries: 0, right: 0, at: 0, ex: {} }));
  const slotPos = (i) => ({ x: 98 + (i % 4) * 174, y: 372 + Math.floor(i / 4) * 52 + 14 });
  let round = 0, phase = "pre", left = 2.4, clock = 0, firstAt = null, q = null; const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  function gen(level) {
    const kinds = level <= 1 ? ["add", "mul", "icons"] : level <= 3 ? ["alt", "sq", "icons2", "letters", "add2"] : ["fib", "grow", "tri", "alt2", "letters2", "geo3"];
    const kind = U.pick(kinds, rnd); let seq = [], ans, opts, text = "Quel nombre manque ?";
    const nums = (arr, i) => { seq = arr.map(String); ans = arr[i]; seq[i] = "?"; opts = new Set([ans]); [1, -1, 2, -2, 10, -10, 3].forEach((d) => { if (opts.size < 4 && rnd() < 0.7 && ans + d > 0) opts.add(ans + d); }); for (let v = 1; opts.size < 4; v++) opts.add(ans + 4 + v); opts = U.shuffle([...opts], rnd).map(String); ans = String(ans); };
    const hole = (len) => len - 1 - (rnd() < 0.35 ? ri(0, 1) : 0);
    if (kind === "add" || kind === "add2") { const a = ri(1, 12), k = ri(2, kind === "add" ? 6 : 9); const arr = Array.from({ length: 6 }, (_, i) => a + i * k * (kind === "add2" && i > 2 ? 1 : 1)); nums(arr, hole(6)); }
    else if (kind === "mul") { const a = ri(1, 4), k = U.pick([2, 3], rnd); const arr = Array.from({ length: 5 }, (_, i) => a * Math.pow(k, i)); nums(arr, hole(5)); }
    else if (kind === "geo3") { const a = ri(1, 3), k = U.pick([2, 3, 4], rnd); const arr = Array.from({ length: 5 }, (_, i) => a * Math.pow(k, i)); nums(arr, hole(5)); }
    else if (kind === "alt" || kind === "alt2") { const a = ri(5, 20), u = ri(3, 8), d = ri(1, u - 1); const arr = [a]; for (let i = 1; i < 7; i++) arr.push(arr[i - 1] + (i % 2 ? u : -d)); nums(arr, hole(7)); }
    else if (kind === "sq") { const o = ri(0, 2); const arr = Array.from({ length: 6 }, (_, i) => (i + 1 + o) * (i + 1 + o)); nums(arr, hole(6)); }
    else if (kind === "tri") { const arr = Array.from({ length: 6 }, (_, i) => ((i + 1) * (i + 2)) / 2); nums(arr, hole(6)); }
    else if (kind === "fib") { const a = ri(1, 3), b = ri(1, 4); const arr = [a, b]; for (let i = 2; i < 7; i++) arr.push(arr[i - 1] + arr[i - 2]); nums(arr, hole(7)); }
    else if (kind === "grow") { const a = ri(1, 6); const arr = [a]; for (let i = 1; i < 7; i++) arr.push(arr[i - 1] + i + 1); nums(arr, hole(7)); text = "Les écarts changent, trouve la règle"; }
    else if (kind === "letters" || kind === "letters2") { const k = kind === "letters" ? ri(1, 3) : ri(2, 4); const a = ri(0, 26 - 6 * k - 1); const arr = Array.from({ length: 6 }, (_, i) => LET[a + i * k]); const i = hole(6); ans = arr[i]; seq = arr.slice(); seq[i] = "?"; const o = new Set([ans]); while (o.size < 4) { const c = LET[Math.max(0, Math.min(25, LET.indexOf(ans) + ri(-4, 4)))]; if (c) o.add(c); } opts = U.shuffle([...o], rnd); text = "Quelle lettre manque ?"; }
    else { // suites de dessins qui se répètent
      const set = U.shuffle(kind === "icons" ? COLORS : SHAPES, rnd); const pat = kind === "icons" ? [set[0], set[1], set[1]] : [set[0], set[1], set[2], set[1]]; const arr = Array.from({ length: kind === "icons" ? 8 : 9 }, (_, i) => pat[i % pat.length]); const i = arr.length - 1 - ri(0, 1); ans = arr[i]; seq = arr.slice(); seq[i] = "?"; opts = U.shuffle(set.slice(0, 4), rnd); if (!opts.includes(ans)) opts[0] = ans; opts = U.shuffle(opts, rnd); text = "Quel dessin continue le motif ?";
    }
    return { kind, seq, text, opts: opts.map(String), good: opts.map(String).indexOf(String(ans)), ans: String(ans) };
  }
  function genU(level) { for (let i = 0; i < 80; i++) { const g = gen(level); if (unique(g)) return g; } return gen(level); }
  function newRound() { round++; q = genU(Math.min(4, Math.ceil(round / (ROUNDS / 4)))); P.forEach((p) => { p.solved = false; p.gain = 0; p.lockT = 0; p.tries = 0; p.pickI = -1; const sk = ctx.skill(p.id); p.ex.t = 2.3 + rnd() * 5.5 * (1.2 - sk * 0.7); p.ex.slip = rnd() < (1 - sk) * 0.4; }); clock = 0; firstAt = null; phase = "ask"; left = LIM; ctx.announce("Suite " + round + " sur " + ROUNDS, 1200); ctx.snd("go"); }
  function answer(p, i) {
    if (phase !== "ask" || p.solved || p.lockT > 0 || i < 0 || i >= q.opts.length) return; p.tries++; p.pickI = i;
    if (i === q.good) { p.solved = true; p.at = clock; p.right++; p.gain = Math.round(55 + 45 * Math.max(0, 1 - clock / LIM)) - (p.tries - 1) * 12; p.gain = Math.max(25, p.gain); p.score += p.gain; p.solvedAt = round; if (firstAt == null) { firstAt = clock; ctx.announce(p.name + " a trouvé", 1100); p.firstR = round; } ctx.snd("ding"); const pos = slotPos(P.slice().sort((a, b) => b.score - a.score).indexOf(p)); ctx.fx("star", pos.x, pos.y, 0, "#ffd23b"); }
    else { p.wrong++; p.lockT = 2.6; ctx.snd("buzz"); }
  }
  function settle() { phase = "reveal"; left = 3.2; ctx.snd("drum"); }
  const inst = {
    done: false,
    update(dt) {
      left -= dt;
      if (phase === "pre") { if (left <= 0) newRound(); return; }
      if (phase === "ask") {
        clock += dt; P.forEach((p) => { p.lockT = Math.max(0, p.lockT - dt); if (!p.solved && ctx.isBot(p.id) && clock >= p.ex.t && p.lockT <= 0) { if (p.ex.slip) { p.ex.slip = false; answer(p, (q.good + 1 + Math.floor(rnd() * (q.opts.length - 1))) % q.opts.length); p.ex.t = clock + 2.6 + rnd() * 1.5; } else answer(p, q.good); } });
        const all = P.every((p) => p.solved || !ctx.present(p.id)); if (all || left <= 0 || (firstAt != null && clock - firstAt > 6.5)) settle();
      } else if (phase === "reveal" && left <= 0) { if (round >= ROUNDS) inst.done = true; else newRound(); }
    },
    frame() {
      const items = []; const n = q ? q.seq.length : 0; const step = Math.min(92, 650 / Math.max(1, n)); const hasQ = q && phase !== "pre";
      if (hasQ) {
        items.push({ t: "text", x: 360, y: 56, v: q.text, c: "#e8def8", s: 26, sh: 3, mw: 680 });
        const TC = ["#5b4bb0", "#4a6bd0", "#3a8bc0", "#3aa7a0", "#5aa86a", "#8aa84a", "#b0974a", "#c07a4a"];
        q.seq.forEach((sv, i) => {
          const x = 360 + (i - (n - 1) / 2) * step; const hole = sv === "?"; const rv = hole && phase === "reveal";
          if (i > 0) items.push({ t: "text", id: "ch" + round + "_" + i, pop: 0.3, dl: i * 0.08, x: x - step / 2, y: 178, v: "›", c: "rgba(255,255,255,.35)", s: 26 });
          if (hole && phase === "ask") items.push({ t: "glow", x, y: 164, r: 70, c: "#ffd23b", a: 0.35, pulse: 0.15, pf: 5 });
          if (rv) items.push({ t: "glow", x, y: 164, r: 80, c: "#7ed957", a: 0.5, pulse: 0.1, pf: 6 });
          if (hole && !rv) items.push({ t: "panel", id: "p" + round + "_" + i, pop: 0.35, dl: i * 0.08, x, y: 164, w: step - 14, h: 88, c: "#7a5a1a", c2: "#4a3410", r: 16, bd: "#ffd23b", bw: 4, gl: "#ffd23b", pulse: 0.04, pf: 5 });
          else items.push({ t: "panel", id: "p" + round + "_" + i, pop: 0.35, dl: i * 0.08, x, y: 164, w: step - 14, h: 88, c: rv ? "#2f8a52" : TC[i % TC.length], c2: rv ? "#1f6238" : undefined, r: 16, bd: rv ? "#9be37a" : "", bw: 4 });
          const txt = rv ? q.ans : sv; const big = /^[0-9A-Z?]+$/.test(String(txt));
          items.push({ t: "text", id: "v" + round + "_" + i + (rv ? "r" : ""), pop: rv ? 0.45 : 0.35, dl: rv ? 0 : i * 0.08, x, y: 164 + (big ? 17 : 15), v: txt, c: hole && !rv ? "#ffd23b" : "#ffffff", s: big ? (String(txt).length > 3 ? 36 : 46) : 44, sh: 3, pulse: hole && !rv ? 0.07 : 0, pf: 5, mw: step - 22 });
        });
        if (phase === "ask") items.push({ t: "bar", id: "tm", x: 360, y: 252, w: 600, h: 11, v: Math.max(0, left / LIM), c: left < 4 ? "#ff6a6a" : "#7ed957", c2: left < 4 ? "#ff9a6a" : "#ffd23b", sm: 20 });
        if (phase === "reveal") items.push({ t: "text", id: "ra" + round, pop: 0.4, x: 360, y: 258, v: "La réponse était " + q.ans, c: "#9be37a", s: 20, sh: 2 });
      } else items.push({ t: "text", x: 360, y: 170, v: "Prépare ta logique", c: "#ffd23b", s: 40, sh: 3, pulse: 0.04, pf: 4 });
      const rows = P.slice().sort((a, b) => b.score - a.score);
      rows.forEach((p, i) => {
        const pos = slotPos(i); const x = pos.x, y = pos.y - 14; const good = p.solved; const lock = p.lockT > 0;
        items.push({ t: "panel", x, y, w: 164, h: 44, c: good ? "#2e7d4a" : lock ? "#7a2e3a" : "#2c2552", c2: good ? "#1f5c36" : lock ? "#521e28" : "#1f1a3d", r: 14, hl: 0, gl: good ? "#9be37a" : "", shk: lock ? 1.4 : 0 });
        items.push({ t: "pawn", id: p.id, x: x - 64, y: y + 6, z: 0, k: p.k, n: "", r: 12, hat: 0, mood: good ? "happy" : lock ? "sad" : "", st: good && p.firstR === round && phase === "reveal" ? "win" : "" });
        items.push({ t: "text", x: x - 44, y: y - 3, v: p.name, c: "#fff", s: 14, al: "l", mw: 92 }); items.push({ t: "text", x: x - 44, y: y + 15, v: p.score + " pts", c: "#ffd23b", s: 14, al: "l" });
        if (lock) { items.push({ t: "arc", x: x + 62, y: y, r: 11, v: p.lockT / 2.6, c: "#ff9a9a", w: 5 }); items.push({ t: "text", x: x + 62, y: y + 5, v: "🔒", s: 12 }); }
        else if (good && phase !== "pre") items.push({ t: "text", id: "g" + p.id + round, pop: 0.35, x: x + 56, y: y + 7, v: phase === "reveal" ? "+" + p.gain : "✔", c: "#bdf5a8", s: 19, sh: 2 });
      });
      items.forEach((it) => { if (it.y != null && it.t !== "panel" || it.t === "panel") it.y += 16; });
      return { w: 720, h: 424 + Math.max(0, Math.ceil(P.length / 4) - 1) * 52, bg: "#1a1536", bg2: "#2b1f55", back: { k: "stars", c: "#ffffff", n: 28, a: 0.45 }, items, hud: { title: "Suite " + Math.max(1, round) + " sur " + ROUNDS + ", trouve ce qui manque", chips: [{ text: phase === "ask" ? P.filter((p) => p.solved).length + " sur " + P.length + " ont trouvé" : "Logique et rapidité" }] } };
    },
    priv(pid) {
      const p = P.find((x) => x.id === pid); if (!p) return null;
      if (phase === "ask") return { ui: { title: q.text, groups: [{ label: p.solved ? "Bonne réponse" : p.lockT > 0 ? "Raté, patiente un instant" : "Choisis vite", btns: q.opts.map((o, i) => ({ id: "a" + i, t: String(o), sel: p.solved && i === q.good, dis: p.solved || p.lockT > 0 })) }] } };
      if (phase === "reveal") return { why: p.solved ? "Bien joué, plus " + p.gain + " points" : "C'était " + q.ans };
      return { ui: null };
    },
    onAct(pid, m) { const p = P.find((x) => x.id === pid); if (!p || m.type !== "btn") return; const mm = /^a(\d)$/.exec(m.id || ""); if (mm) answer(p, Number(mm[1])); },
    ranking() {
      const groups = U.rankByScore(P, (p) => p.score, false, 0); const bonus = {}, notes = {}; P.forEach((p) => { notes[p.id] = p.right + " suite" + (p.right > 1 ? "s" : "") + " trouvée" + (p.right > 1 ? "s" : "") + " sur " + ROUNDS + ", " + p.score + " points" + (p.wrong ? ", " + p.wrong + " erreur" + (p.wrong > 1 ? "s" : "") : ""); });
      const perfect = P.filter((p) => p.right === ROUNDS && p.wrong === 0); if (perfect.length === 1) bonus[perfect[0].id] = 2;
      return { groups, bonus, notes, headline: "🧩 " + P.find((p) => p.id === groups[0][0]).name + " a l'esprit le plus logique" };
    },
  };
  return inst;
};
