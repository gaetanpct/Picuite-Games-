// Cagnotte qui grimpe. Encaisser avant l'explosion, ou tout perdre.
const U = require("../pg-util.js");
exports.create = function (ctx) {
  const rnd = ctx.rnd; const COUPS = Math.max(3, Math.round(5 * (ctx.pace > 1.2 ? 1.2 : ctx.pace < 0.8 ? 0.8 : 1)));
  const P = ctx.players.map((m) => ({ id: m.id, k: m.color, name: m.name, total: 0, cash: null, gain: 0 }));
  let coup = 0, t = 0, crashAt = 0, phase = "run", hold = 0, boomed = false, tickT = 0; const colX = (i) => 360 + (i - (ctx.n - 1) / 2) * Math.min(86, 660 / Math.max(1, ctx.n)); const BASE = 520;
  const mult = (x) => 1 + 0.4 * x + 0.07 * x * x;
  function begin() { coup++; t = 0; phase = "run"; const u = rnd(); crashAt = Math.min(11, 1.4 + -Math.log(1 - u) * 3.2) / ctx.speed; P.forEach((p) => { p.cash = null; p.gain = 0; p.tgt = null; }); boomed = false; tickT = 0.5; }
  begin();
  function cash(p) { if (p.cash != null || phase !== "run") return; p.cash = mult(t * ctx.speed); p.gain = Math.round(p.cash * 10); p.total += p.gain; ctx.announce(p.name + " encaisse à x" + p.cash.toFixed(2).replace(".", ","), 1800); ctx.snd("cash"); ctx.fx("coin", colX(P.indexOf(p)), BASE - 100 + 26, 0, ""); }
  const inst = {
    done: false,
    live: false,
    update(dt) {
      if (phase === "run") {
        t += dt; tickT -= dt; if (tickT <= 0) { ctx.snd("tick"); tickT = Math.max(0.15, 0.62 - (mult(t * ctx.speed) - 1) * 0.05); }
        P.forEach((p) => { if (p.cash == null) { if (ctx.isBot(p.id)) { if (p.tgt == null) { const sk = ctx.skill(p.id); p.tgt = 0.9 + rnd() * (2.2 + sk * 1.6); } if (t * ctx.speed >= p.tgt) cash(p); } else { const e = ctx.edge(p.id); if (e.a) cash(p); } } });
        if (t >= crashAt) { phase = "boom"; hold = 2.6; boomed = true; ctx.announce("Boum, la cagnotte explose", 1800); ctx.snd("boom"); ctx.fx("boom", 360, 241, 0, ""); }
        else if (P.every((p) => p.cash != null || !ctx.present(p.id))) { phase = "boom"; hold = 1.8; }
      } else { hold -= dt; if (hold <= 0) { if (coup >= COUPS) inst.done = true; else begin(); } }
    },
    frame() {
      const m = mult(Math.min(t, crashAt) * ctx.speed); const items = []; const boom = phase === "boom" && boomed; const v = Math.min(1, Math.log(m) / Math.log(14)); const fmtM = (x) => "x" + x.toFixed(2).replace(".", ",");
      // jauge de risque, plus on monte plus on s'approche de la zone rouge
      items.push({ t: "bar", x: 360, y: 44, w: 560, h: 16, v: 1, c: "#4cd964", c2: "#ff3b3b", bg: "rgba(0,0,0,0)", a: 0.28 });
      items.push({ t: "bar", id: "risk", x: 360, y: 44, w: 560, h: 16, v: boom ? 1 : v, c: "#4cd964", c2: "#ff3b3b", bg: "rgba(255,255,255,0.10)", gl: v > 0.6 ? "#ff5a5a" : "" });
      items.push({ t: "text", x: 80, y: 80, v: "calme", c: "#9be37a", s: 13, al: "l" }, { t: "text", x: 640, y: 80, v: "danger", c: "#ff8a8a", s: 13, al: "r" });
      // le tas de pièces et le multiplicateur
      items.push({ t: "glow", x: 360, y: 215, r: 190 + v * 70, c: boom ? "#ff4a2a" : v > 0.55 ? "#ff7a3a" : "#ffd23b", a: boom ? 0.5 : 0.22 + v * 0.3, pulse: 0.08 + v * 0.1, pf: 4 + v * 12 });
      if (!boom) { items.push({ t: "stack", x: 360, y: 296, n: 4 + Math.round(m * 4.2), shk: v > 0.6 ? (v - 0.6) * 5 : 0 }); items.push({ t: "text", x: 360, y: 238, v: fmtM(m), c: v < 0.5 ? "#ffe27a" : v < 0.75 ? "#ffa23a" : "#ff5a4a", s: 86, sh: 5, ol: "rgba(60,20,10,.55)", pulse: 0.025 + v * 0.07, pf: 6 + v * 16, shk: v > 0.7 ? (v - 0.7) * 5 : 0 }); items.push({ t: "text", x: 360, y: 112, v: "Cagnotte du coup", c: "#c8b8e8", s: 20 }); }
      else { items.push({ t: "text", id: "boomE", pop: 0.45, x: 360, y: 205, v: "💥", s: 150 }); items.push({ t: "text", id: "boomT", pop: 0.5, dl: 0.12, x: 360, y: 292, v: "BOUM", c: "#ff5a4a", s: 78, sh: 5, ol: "rgba(60,10,10,.6)", rot: -0.05 }); }
      // une colonne par joueur, plus haute quand la cagnotte personnelle grossit
      const mx = Math.max(80, ...P.map((q) => q.total));
      P.forEach((p, i) => {
        const x = colX(i), hgt = 16 + 104 * (p.total / mx), cashed = p.cash != null; const out = phase === "boom" && !cashed && ctx.present(p.id);
        items.push({ t: "panel", x, y: BASE - hgt / 2, w: 60, h: hgt, k: p.k, r: 10, a: out ? 0.45 : 1, gl: cashed && phase === "run" ? "#9be37a" : "" });
        items.push({ t: "pawn", id: p.id, x, y: BASE - hgt - 24, z: 0, k: p.k, n: "", st: cashed ? "win" : "", mood: cashed ? "happy" : out && boomed ? "sad" : "", ghost: out && boomed ? 1 : 0 });
        items.push({ t: "text", x, y: BASE + 20, v: p.name, c: "#e8def8", s: 14, mw: 78 });
        items.push({ t: "text", x, y: BASE - hgt / 2 + 6, v: String(p.total), c: "#ffffff", s: 16, sh: 2 });
        if (cashed) items.push({ t: "text", id: "g" + p.id + coup, pop: 0.4, x, y: BASE - hgt - 66, v: fmtM(p.cash) + " = " + p.gain, c: "#9be37a", s: 15, sh: 2, mw: 110 });
        else if (phase === "run") items.push({ t: "text", x, y: BASE - hgt - 62, v: "...", c: "#a99bcc", s: 18, bob: 3 });
        else if (out && boomed) items.push({ t: "text", id: "x" + p.id + coup, pop: 0.35, x, y: BASE - hgt - 62, v: "0", c: "#ff8a8a", s: 18 });
      });
      items.forEach((it) => { if (it.y != null) it.y += 26; });
      return { w: 720, h: 560 + 26, bg: v > 0.7 ? "#3a1530" : "#2a1b3d", bg2: boom ? "#4a1a1a" : v > 0.6 ? "#5a1f2a" : "#43245f", back: { k: "bubbles", c: "#ffd23b", n: 14, a: 0.07 }, items, hud: { title: "Coup " + coup + " sur " + COUPS + ", encaisse avant l'explosion", chips: [{ text: P.filter((p) => p.cash == null && phase === "run").length + " pas encore encaissé" }] } };
    },
    priv(pid) { const p = P.find((x) => x.id === pid); if (!p) return null; return { total: p.total, ui: phase === "run" && p.cash == null ? { groups: [], lock: { id: "cash", t: "Encaisser", dis: false } } : null, scores: P.map((q) => ({ id: q.id, name: q.name, total: q.total })) }; },
    onAct(pid, m) { const p = P.find((x) => x.id === pid); if (p && (m.type === "click" || (m.type === "btn" && m.id === "cash"))) cash(p); },
    ranking() { const sorted = P.slice().sort((a, b) => b.total - a.total); const groups = []; sorted.forEach((p) => { const last = groups[groups.length - 1]; if (last && P.find((x) => x.id === last[0]).total === p.total) last.push(p.id); else groups.push([p.id]); }); const notes = {}; P.forEach((p) => { notes[p.id] = p.total + " pièces"; }); return { groups, bonus: {}, notes }; },
  };
  return inst;
};
