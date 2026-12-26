// Le bon compte. Un tableau d'images s'affiche quelques secondes puis disparaît, une question arrive.
// Combien d'un même dessin, lequel a disparu, lequel était le plus nombreux, où était l'étoile, lequel était là deux fois, lequel n'y était pas, combien en tout, quelle ligne était la plus remplie. Le plus rapide à répondre juste prend le plus de points.
const U = require("../pg-util.js");

const POOLS = [["🍎", "🍌", "🍇", "🍓", "🍒", "🍋", "🥝", "🍑", "🍍", "🥕"], ["🐶", "🐱", "🐭", "🐹", "🐰", "🦊", "🐻", "🐼", "🐸", "🐵"], ["⚽", "🏀", "🎾", "🏐", "🏈", "🎱", "🥎", "🏓", "⚾", "🎳"], ["🚗", "🚕", "🚌", "🚑", "🚒", "🚓", "🚜", "🚲", "🛵", "🚀"]];
const COLS = 8, ROWS = 5, X0 = 90, Y0 = 130, DX = 77, DY = 72;
const QUAD = ["En haut à gauche", "En haut à droite", "En bas à gauche", "En bas à droite"];
exports.create = function (ctx) {
  const rnd = ctx.rnd; const ROUNDS = Math.max(4, Math.round(5 * (ctx.len < 0.8 ? 0.75 : ctx.len > 1.2 ? 1.2 : 1))); const ANS_T = 11 * ctx.pace; const SHOW_T = 5 * ctx.pace;
  const P = ctx.players.map((m) => ({ id: m.id, k: m.color, name: m.name, score: 0, pick: null, at: 0, gain: 0, right: 0, ex: {} }));
  let round = 0, phase = "pre", left = 2.4, q = null, clock = 0; const kinds = U.shuffle(["count", "missing", "most", "star", "twins", "absent", "total", "row"], rnd);
  const cellXY = (c) => ({ x: X0 + (c % COLS) * DX, y: Y0 + Math.floor(c / COLS) * DY });
  function cells(k) { return U.shuffle(Array.from({ length: COLS * ROWS }, (_, i) => i), rnd).slice(0, k); }
  function make(kind) {
    const pool = U.shuffle(U.pick(POOLS, rnd).slice(), rnd);
    if (kind === "count") { const c = 2 + Math.floor(rnd() * 5); const target = pool[0]; const others = pool.slice(1, 4); const total = 14 + Math.floor(rnd() * 5); const cs = cells(total); const show = cs.map((cell, i) => ({ cell, e: i < c ? target : others[i % others.length] })); const opts = new Set([c]); [1, -1, 2, -2, 3].forEach((d) => { if (opts.size < 4 && c + d >= 1 && rnd() < 0.8) opts.add(c + d); }); for (let v = 1; opts.size < 4; v++) opts.add(v + c + 3); const o = U.shuffle([...opts], rnd); return { kind, show, text: "Combien y avait-il de " + target + " ?", opts: o.map(String), good: o.indexOf(c), icon: target }; }
    if (kind === "missing") { const set = pool.slice(0, 5 + Math.floor(rnd() * 2)); const cs = cells(set.length); const show = cs.map((cell, i) => ({ cell, e: set[i] })); const gone = Math.floor(rnd() * set.length); const rest = pool.slice(set.length); const opts = U.shuffle([set[gone]].concat(rest.slice(0, 3).concat(rest.length < 3 ? set.filter((_, i) => i !== gone).slice(0, 3 - rest.length) : [])), rnd); return { kind, show, after: show.filter((_, i) => i !== gone), text: "Quel dessin a disparu ?", opts, good: opts.indexOf(set[gone]) }; }
    if (kind === "most") { const types = pool.slice(0, 4); const cnt = U.shuffle([9, 6, 4, 2], rnd); const items = []; types.forEach((e, i) => { for (let j = 0; j < cnt[i]; j++) items.push(e); }); const cs = cells(items.length); const show = U.shuffle(items, rnd).map((e, i) => ({ cell: cs[i], e })); const best = cnt.indexOf(9); const opts = U.shuffle(types, rnd); return { kind, show, text: "Quel dessin était le plus nombreux ?", opts, good: opts.indexOf(types[best]) }; }
    // lequel apparaissait exactement deux fois
    if (kind === "twins") { const types = pool.slice(0, 4); const cnt = U.shuffle([1, 2, 3, 4], rnd); const items = []; types.forEach((e, i) => { for (let j = 0; j < cnt[i]; j++) items.push(e); }); const cs = cells(items.length); const show = U.shuffle(items, rnd).map((e, i) => ({ cell: cs[i], e })); const opts = U.shuffle(types, rnd); return { kind, show, text: "Quel dessin était là exactement deux fois ?", opts, good: opts.indexOf(types[cnt.indexOf(2)]) }; }
    // lequel n'était pas sur le tableau
    if (kind === "absent") { const set = pool.slice(0, 5); const cs = cells(set.length); const show = cs.map((cell, i) => ({ cell, e: set[i] })); const not = pool[5]; const opts = U.shuffle([not].concat(U.shuffle(set, rnd).slice(0, 3)), rnd); return { kind, show, text: "Lequel de ces dessins n'était pas sur le tableau ?", opts, good: opts.indexOf(not) }; }
    // combien de dessins en tout
    if (kind === "total") { const c = 5 + Math.floor(rnd() * 5); const cs = cells(c); const show = cs.map((cell, i) => ({ cell, e: pool[i % 5] })); const o = U.shuffle([c, c - 1, c + 1, c + 2 - (rnd() < 0.5 ? 4 : 0)].filter((v, i, a) => v > 0 && a.indexOf(v) === i), rnd); while (o.length < 4) o.push(c + o.length + 2); return { kind, show, text: "Combien de dessins y avait-il en tout ?", opts: o.map(String), good: o.indexOf(c) }; }
    // la ligne la plus remplie
    if (kind === "row") { const want = U.shuffle([5, 3, 2, 1, 1], rnd); const best = want.indexOf(5); const show = []; want.forEach((k, r) => { U.shuffle(Array.from({ length: COLS }, (_, i) => i), rnd).slice(0, k).forEach((col, j) => show.push({ cell: r * COLS + col, e: pool[(r + j) % 6] })); }); const opts = ["Ligne 1", "Ligne 2", "Ligne 3", "Ligne 4", "Ligne 5"]; return { kind, show, text: "Quelle ligne avait le plus de dessins ?", opts, good: best, rows: true }; }
    const cs = cells(14); const okS = cs.map((c, i) => i).filter((i) => Math.floor(cs[i] / COLS) !== 2); const star = okS[Math.floor(rnd() * okS.length)]; const show = cs.map((cell, i) => ({ cell, e: i === star ? "⭐" : pool[i % 6] })); const sc = cellXY(cs[star]); const qd = (sc.x < X0 + (COLS - 1) * DX / 2 ? 0 : 1) + (sc.y < Y0 + (ROWS - 1) * DY / 2 ? 0 : 2);
    // on évite une étoile pile sur la frontière entre deux quarts
    return { kind: "star", show, text: "Dans quel quart de l'écran était l'étoile ?", opts: QUAD, good: qd, star: cs[star], icon: "⭐" };
  }
  function newRound() { round++; q = make(kinds[(round - 1) % kinds.length]); P.forEach((p) => { p.pick = null; p.gain = 0; p.ex.t = null; }); phase = "show"; left = q.kind === "star" ? 2.4 * ctx.pace : SHOW_T; ctx.announce("Observe bien", 1200); ctx.snd("count"); }
  function answer(p, i) { if (phase !== "ask" || p.pick != null || i < 0 || i >= q.opts.length) return; p.pick = i; p.at = clock; ctx.snd("pop"); if (i === q.good) { p.gain = Math.round(60 + 40 * Math.max(0, 1 - clock / ANS_T)); p.score += p.gain; p.right++; } }
  function settle() { phase = "reveal"; left = 3.4; const first = P.filter((p) => p.pick === q.good).sort((a, b) => a.at - b.at)[0]; ctx.snd(first ? "ding" : "buzz"); if (first) { ctx.announce(first.name + " est le plus rapide", 1800); first.fast = round; } else ctx.announce("Personne n'a trouvé", 1800); }
  const inst = {
    done: false,
    update(dt) {
      if (phase === "pre") { left -= dt; if (left <= 0) newRound(); return; }
      left -= dt;
      if (phase === "show" && left <= 0) { phase = "hide"; left = 0.9; ctx.snd("swipe"); }
      else if (phase === "hide" && left <= 0) { phase = "ask"; clock = 0; ctx.snd("go"); P.forEach((p) => { const sk = ctx.skill(p.id); const hard = q.kind === "count" || q.kind === "total" ? 0.1 : q.kind === "star" || q.kind === "row" ? 0.05 : 0; const right = rnd() < 0.5 + 0.45 * sk - hard; p.ex.t = 1.4 + rnd() * 4.2 * (1.15 - sk * 0.6); p.ex.i = right ? q.good : (q.good + 1 + Math.floor(rnd() * (q.opts.length - 1))) % q.opts.length; }); }
      else if (phase === "ask") {
        const c0 = clock; clock += dt; if (ANS_T - clock < 3.2 && Math.floor(ANS_T - clock) !== Math.floor(ANS_T - c0) && ANS_T - clock > 0) ctx.snd("tick"); P.forEach((p) => { if (p.pick == null && ctx.isBot(p.id) && clock >= p.ex.t) answer(p, p.ex.i); });
        if (P.every((p) => p.pick != null || !ctx.present(p.id)) || clock >= ANS_T) settle();
      } else if (phase === "reveal" && left <= 0) { if (round >= ROUNDS) inst.done = true; else newRound(); }
    },
    frame() {
      const items = []; const n = P.length;
      const tgt = q && q.kind === "count" ? q.icon : q && q.kind === "most" ? q.opts[q.good] : q && q.kind === "twins" ? q.opts[q.good] : null;
      // les cases du tableau, vides en fond, puis les tuiles qui apparaissent, se retournent et se révèlent
      for (let c = 0; c < COLS * ROWS; c++) { const p0 = cellXY(c); items.push({ t: "panel", x: p0.x, y: p0.y, w: 68, h: 64, c: "#1d3b52", c2: "#183044", r: 12, hl: 0, sh: 0, a: 0.55 }); }
      if (q) {
        const list = phase === "show" ? q.show : q.after && (phase === "hide" || phase === "ask" || phase === "reveal") ? q.after : q.show;
        const gone = q.after ? q.show.find((it) => !q.after.includes(it)) : null;
        let flip = 1; if (phase === "hide") flip = q.after ? 1 : Math.max(0, left / 0.9); else if (phase === "ask") flip = q.after ? 1 : 0; else if (phase === "reveal") flip = q.after ? 1 : Math.min(1, (3.4 - left) / 0.45);
        const show = phase === "show" || phase === "hide" || phase === "ask" || phase === "reveal";
        if (show) list.forEach((it, i) => {
          const c = cellXY(it.cell); const hit = phase === "reveal" && tgt != null && it.e === tgt; const star = q.kind === "star" && it.e === "⭐" && phase === "reveal";
          items.push({ t: "card", id: "c" + round + "_" + it.cell, pop: phase === "show" ? 0.32 : 0, dl: phase === "show" ? (i % 20) * 0.035 : 0, x: c.x, y: c.y, w: 64, h: 60, v: it.e, flip, c: hit || star ? "#fff6c8" : "#f4f7fb", cb: "#4b3a8c", bd: hit || star ? "#ffd23b" : "", lift: 6, pulse: hit || star ? 0.07 : 0, pf: 9, sc: star ? 1.12 : 1 });
        });
        if (gone && (phase === "hide" || phase === "ask" || phase === "reveal")) { const c = cellXY(gone.cell); if (phase === "hide") items.push({ t: "card", x: c.x, y: c.y, w: 64, h: 60, v: gone.e, flip: 1, a: Math.max(0, left / 0.9), sc: Math.max(0.1, left / 0.9) }); if (phase === "reveal") { items.push({ t: "ring", x: c.x, y: c.y, r: 38, c: "#7ed957", w: 5 }); items.push({ t: "text", id: "gone" + round, pop: 0.45, x: c.x, y: c.y + 16, v: gone.e, s: 46 }); } }
        if (phase === "reveal" && q.kind === "row") { const cy = Y0 + q.good * DY; items.push({ t: "panel", x: 360, y: cy, w: 650, h: 70, c: "#7ed957", a: 0.22, r: 16, hl: 0, sh: 0, bd: "#9be37a", bw: 3 }); }
        if (phase === "reveal" && q.kind === "star") { const qx = q.good % 2, qy = Math.floor(q.good / 2); const mx = X0 + (COLS - 1) * DX / 2, my = Y0 + (ROWS - 1) * DY / 2; items.push({ t: "panel", x: qx ? (mx + (X0 + (COLS - 1) * DX + 45)) / 2 : (X0 - 45 + mx) / 2, y: qy ? (my + (Y0 + (ROWS - 1) * DY + 45)) / 2 : (Y0 - 45 + my) / 2, w: (X0 + (COLS - 1) * DX + 45 - (X0 - 45)) / 2 - 6, h: (Y0 + (ROWS - 1) * DY + 45 - (Y0 - 45)) / 2 - 6, c: "#7ed957", a: 0.2, r: 18, hl: 0, sh: 0, bd: "#9be37a", bw: 3 }); }
        if (phase === "ask" && q.kind === "star") { items.push({ t: "box", x: X0 + (COLS - 1) * DX / 2, y: Y0 + (ROWS - 1) * DY / 2, z: 0, w: 4, d: 360, h: 0, c: "#ffffff", a: 0.25 }, { t: "box", x: X0 + (COLS - 1) * DX / 2, y: Y0 + (ROWS - 1) * DY / 2, z: 0, w: 640, d: 4, h: 0, c: "#ffffff", a: 0.25 }); }
        if (phase === "reveal" && q.kind === "absent") items.push({ t: "text", id: "abs" + round, pop: 0.45, x: 360, y: 300, v: q.opts[q.good], s: 90, sh: 4 });
      }
      // titre, minuteur et consignes
      const title = phase === "pre" ? "Prépare tes yeux" : phase === "show" ? "Observe bien" : phase === "hide" ? "Tout disparaît" : q.text;
      items.push({ t: "text", x: 360, y: 58, v: title, c: "#ffd23b", s: phase === "ask" || phase === "reveal" ? 28 : 38, sh: 3, mw: 680 });
      if (phase === "show") items.push({ t: "bar", id: "tm", x: 360, y: 84, w: 420, h: 10, v: left / (q.kind === "star" ? 2.4 * ctx.pace : SHOW_T), c: "#4dd2ff", c2: "#7ed9c8" });
      if (phase === "ask") { const u = Math.max(0, 1 - clock / ANS_T); items.push({ t: "bar", id: "tm", x: 360, y: 84, w: 420, h: 10, v: u, c: u < 0.3 ? "#ff6a6a" : "#7ed957", c2: u < 0.3 ? "#ff9a6a" : "#ffd23b", sm: 20 }); items.push({ t: "text", x: 360, y: 108, v: "Il te reste " + Math.max(0, Math.ceil(ANS_T - clock)) + " s", c: u < 0.3 ? "#ff9a9a" : "#c8b8e8", s: 17, pulse: u < 0.3 ? 0.06 : 0, pf: 10 }); }
      if (phase === "reveal") items.push({ t: "text", id: "ans" + round, pop: 0.4, x: 360, y: 100, v: "Réponse, " + q.opts[q.good], c: "#9be37a", s: 24, sh: 3 });
      // les joueurs, un petit panneau chacun
      const rows = P.slice().sort((a, b) => b.score - a.score);
      rows.forEach((p, i) => {
        const col = i % 4, row = Math.floor(i / 4); const x = 98 + col * 174, y = 492 + row * 44; const good = phase === "reveal" && q && p.pick === q.good; const bad = phase === "reveal" && q && p.pick != null && p.pick !== q.good; const done = phase === "ask" && p.pick != null;
        items.push({ t: "panel", x, y, w: 164, h: 38, c: good ? "#2e7d4a" : bad ? "#7a2e3a" : done ? "#4a3a8a" : "#233d55", c2: good ? "#1f5c36" : bad ? "#521e28" : done ? "#33286a" : "#1a2f44", r: 14, hl: 0, gl: good ? "#9be37a" : "" });
        items.push({ t: "pawn", id: p.id, x: x - 64, y: y + 4, z: 0, k: p.k, n: "", r: 12, hat: 0, mood: good ? "happy" : bad ? "sad" : "", st: good && p.fast === round ? "win" : "" });
        items.push({ t: "text", x: x - 44, y: y - 2, v: p.name, c: "#fff", s: 14, al: "l", mw: 92 }); items.push({ t: "text", x: x - 44, y: y + 15, v: p.score + " pts", c: "#ffd23b", s: 14, al: "l" });
        if (done) items.push({ t: "text", id: "ok" + p.id + round, pop: 0.3, x: x + 66, y: y + 8, v: "✔", c: "#ffd23b", s: 22 });
        if (good) items.push({ t: "text", id: "gain" + p.id + round, pop: 0.4, dl: 0.2, x: x + 52, y: y + 6, v: "+" + p.gain, c: "#bdf5a8", s: 18, sh: 2 });
        if (good && p.fast === round) items.push({ t: "text", x: x - 64, y: y - 22, v: "👑", s: 18, bob: 3 });
      });
      items.forEach((it) => { if (it.y != null) it.y += 18; });
      return { w: 720, h: 618 + Math.max(0, Math.ceil(n / 4) - 2) * 44, bg: "#142a3a", bg2: "#1d3f55", back: { k: "bubbles", c: "#7ed9c8", n: 12, a: 0.07 }, items, hud: { title: "Question " + Math.max(1, round) + " sur " + ROUNDS, chips: [{ text: phase === "ask" ? P.filter((p) => p.pick != null).length + " sur " + P.length + " ont répondu" : "Mémoire et coup d'oeil" }] } };
    },
    priv(pid) {
      const p = P.find((x) => x.id === pid); if (!p) return null;
      if (phase === "ask") return { ui: { title: q.text, groups: [{ label: p.pick == null ? "Choisis vite, plus tu es rapide plus tu gagnes" : "Réponse enregistrée", btns: q.opts.map((o, i) => ({ id: "a" + i, t: String(o), sel: p.pick === i, dis: p.pick != null })) }] } };
      if (phase === "reveal") return { why: p.pick == null ? "Tu n'as pas répondu" : p.pick === q.good ? "Bonne réponse, plus " + p.gain + " points" : "Raté, c'était " + q.opts[q.good] };
      return { ui: null };
    },
    onAct(pid, m) { const p = P.find((x) => x.id === pid); if (!p || m.type !== "btn") return; const mm = /^a(\d)$/.exec(m.id || ""); if (mm) answer(p, Number(mm[1])); },
    ranking() {
      const groups = U.rankByScore(P, (p) => p.score, false, 0); const bonus = {}, notes = {}; const top = P.slice().sort((a, b) => b.right - a.right)[0]; if (top && top.right === ROUNDS) bonus[top.id] = 2;
      P.forEach((p) => { notes[p.id] = p.right + " bonne" + (p.right > 1 ? "s" : "") + " réponse" + (p.right > 1 ? "s" : "") + " sur " + ROUNDS + ", " + p.score + " points"; });
      return { groups, bonus, notes, headline: "👀 " + P.find((p) => p.id === groups[0][0]).name + " a l'oeil le plus vif" };
    },
  };
  return inst;
};
