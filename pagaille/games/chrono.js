// Chrono aveugle. Un temps cible est annoncé, le chronomètre part, puis s'éteint. Arrête le au moment où tu penses avoir atteint la cible.
// Plus on avance dans les manches, plus vite le chrono disparaît. À la dernière il est invisible dès le départ. Le plus petit écart total gagne.
const U = require("../pg-util.js");

exports.create = function (ctx) {
  const rnd = ctx.rnd; const ROUNDS = Math.max(3, Math.round(4 * (ctx.len < 0.8 ? 0.75 : ctx.len > 1.2 ? 1.25 : 1)));
  const P = ctx.players.map((m) => ({ id: m.id, k: m.color, name: m.name, stop: null, err: 0, errs: [], total: 0, ex: {} }));
  let round = 0, phase = "pre", left = 2.4, clock = 0, target = 5, hideAt = 2, shown = []; const fmt = (v) => v.toFixed(2).replace(".", ",");
  const FR = [0.55, 0.38, 0.22, 0.12, 0.05];
  function newRound() {
    round++; phase = "run"; clock = 0; target = Math.round((4 + rnd() * 5.5) * 10) / 10; const f = round >= ROUNDS ? 0 : FR[Math.min(FR.length - 1, round - 1)]; hideAt = Math.round(target * f * 10) / 10;
    P.forEach((p) => { p.stop = null; const sk = ctx.skill(p.id); p.ex.aim = target + (rnd() + rnd() + rnd() - 1.5) * (0.9 - 0.55 * sk) * (0.5 + target / 8) * 1.1 + (rnd() < 0.5 ? 1 : -1) * 0.05; p.ex.aim = Math.max(0.5, p.ex.aim); });
    ctx.announce(round === ROUNDS ? "Dernière manche, chrono invisible dès le départ" : "Arrête le chrono à " + target.toFixed(1).replace(".", ",") + " s", 2200); ctx.snd("count");
  }
  function stop(p) { if (phase !== "run" || p.stop != null) return; p.stop = clock; ctx.snd("pop"); }
  function settle() { P.forEach((p) => { const e = p.stop == null ? 9.99 : Math.abs(p.stop - target); p.err = e; p.errs.push(e); p.total += e; }); phase = "show"; left = 4.8; ctx.snd("drum"); const best = P.slice().sort((a, b) => a.err - b.err)[0]; if (best && best.stop != null) { ctx.announce(best.name + " est le plus proche, " + fmt(best.err) + " s d'écart", 2400); ctx.snd("ding"); if (best.err < 0.1) { ctx.fx("confetti", 360, 229, 0, ""); ctx.snd("cheer"); } else ctx.fx("star", 360, 229, 0, "#ffd23b"); } }
  const inst = {
    done: false,
    update(dt) {
      if (phase === "pre") { left -= dt; if (left <= 0) newRound(); return; }
      if (phase === "run") {
        const c0 = clock; clock += dt; if (clock < hideAt && Math.floor(clock) !== Math.floor(c0)) ctx.snd("tick"); P.forEach((p) => { if (p.stop == null) { if (ctx.isBot(p.id)) { if (clock >= p.ex.aim) stop(p); } else if (ctx.edge(p.id).a) stop(p); else if (!ctx.present(p.id) && clock > 2) stop(p); } });
        if (P.every((p) => p.stop != null) || clock > target + 6) settle();
      } else if (phase === "show") { left -= dt; if (left <= 0) { if (round >= ROUNDS) inst.done = true; else newRound(); } }
    },
    frame() {
      const items = []; const vis = phase === "run" && clock < hideAt; const n = P.length; const f1 = (v) => v.toFixed(1).replace(".", ","); const show = phase === "show";
      const best = show ? P.filter((p) => p.stop != null).sort((a, b) => a.err - b.err)[0] : null;
      items.push({ t: "panel", x: 360, y: 40, w: 280, h: 52, c: "#5a3a96", c2: "#33205f", r: 26, bd: "#ffd23b", bw: 3 });
      items.push({ t: "text", x: 360, y: 54, v: phase === "pre" ? "Prêts ?" : "Cible " + f1(target) + " s", c: "#ffd23b", s: 36, sh: 3 });
      items.push({ t: "dial", x: 360, y: 205, r: 100, v: phase === "run" ? clock / 12 : 0, vis, show, tg: phase === "pre" ? null : target / 12, c: clock > target ? "#ff8a6a" : "#ffd23b", pins: show ? P.filter((p) => p.stop != null).map((p) => ({ v: p.stop / 12, k: p.k, best: best === p })) : [] });
      items.push({ t: "text", x: 360, y: 218, v: phase === "pre" ? "" : phase === "run" ? (vis ? clock.toFixed(1).replace(".", ",") : "?") : f1(target), c: vis ? "#ffffff" : show ? "#ffd23b" : "#8a7ab8", s: vis ? 50 : show ? 40 : 62, sh: 2, pulse: !vis && phase === "run" ? 0.05 : 0, pf: 4 });
      const sub = phase === "run" ? (vis ? "Le chrono va s'éteindre à " + f1(hideAt) + " s" : hideAt > 0 ? "Chrono éteint, compte dans ta tête" : "Chrono invisible, fie toi à ton instinct") : show ? "Plus ton repère est près de la cible, mieux c'est" : "";
      items.push({ t: "text", x: 360, y: 338, v: sub, c: "#c8b8e8", s: 18 });
      const rows = P.slice(); rows.sort((a, b) => (show ? a.err - b.err : a.total - b.total)); const Y0 = 372;
      rows.forEach((p, i) => {
        const y = Y0 + i * 36; const isBest = show && best === p; const stopped = p.stop != null;
        items.push({ t: "panel", x: 360, y, w: 660, h: 31, c: isBest ? "#6a4a1a" : stopped ? "#43307a" : "#2a1f48", c2: isBest ? "#4a3010" : stopped ? "#2f2058" : "#1d1535", r: 12, hl: 0, gl: isBest ? "#ffd23b" : "" });
        items.push({ t: "pawn", id: p.id, x: 52, y: y + 4, z: 0, k: p.k, n: "", r: 12, hat: 0, mood: show && stopped ? (p.err < 0.3 ? "happy" : p.err > 1 ? "sad" : "") : "" });
        items.push({ t: "text", x: 78, y: y + 6, v: p.name, c: "#fff", s: 17, al: "l", mw: 110 });
        if (show) {
          items.push({ t: "text", id: "r" + p.id + round, pop: 0.35, dl: 0.2 + i * 0.12, x: 280, y: y + 6, v: stopped ? fmt(p.stop) + " s" : "trop tard", c: "#e8def8", s: 17 });
          if (stopped) { items.push({ t: "bar", id: "e" + p.id, x: 430, y: y, w: 150, h: 12, v: 1 - Math.min(1, p.err / 1.5), c: "#ff6a6a", c2: "#4cd964", gl: isBest ? "#ffd23b" : "" }); items.push({ t: "text", x: 528, y: y + 6, v: "écart " + fmt(p.err), c: isBest ? "#ffd23b" : "#e8def8", s: 15, al: "l" }); }
        } else items.push({ t: "text", id: "s" + p.id + round + (stopped ? "y" : "n"), pop: stopped ? 0.3 : 0, x: 300, y: y + 6, v: stopped ? "a arrêté ✔" : phase === "run" ? "..." : "", c: stopped ? "#9be37a" : "#a99bcc", s: 16 });
        items.push({ t: "text", x: 676, y: y + 6, v: fmt(Math.min(99, p.total)), c: "#c8b8e8", s: 15, al: "r" });
      });
      items.forEach((it) => { if (it.y != null) it.y += 24; });
      return { w: 720, h: Y0 + n * 36 + 14 + 24, bg: "#1d1233", bg2: "#2c1a52", back: { k: "stars", c: "#ffffff", n: 26, a: 0.5 }, items, hud: { title: "Manche " + Math.max(1, round) + " sur " + ROUNDS + ", le plus petit écart total gagne", chips: [{ text: P.filter((p) => p.stop != null).length + " sur " + P.length + " ont arrêté" }] } };
    },
    priv(pid) { const p = P.find((x) => x.id === pid); if (!p) return null; return { ui: phase === "run" && p.stop == null ? { groups: [], lock: { id: "stop", t: "Stop", dis: false } } : null, why: phase === "show" && p.stop != null ? "Tu as arrêté à " + fmt(p.stop) + " s pour une cible de " + target.toFixed(1).replace(".", ",") + " s" : "" }; },
    onAct(pid, m) { const p = P.find((x) => x.id === pid); if (p && (m.type === "click" || (m.type === "btn" && m.id === "stop"))) stop(p); },
    ranking() {
      const groups = U.rankByScore(P, (p) => p.total, true, 0.02); const bonus = {}, notes = {}; let bp = null; P.forEach((p) => p.errs.forEach((e) => { if (p.errs.length && e < 0.08 && (!bp || e < bp.e)) bp = { id: p.id, e }; })); if (bp) bonus[bp.id] = 1;
      P.forEach((p) => { notes[p.id] = "écart total " + fmt(Math.min(99, p.total)) + " s" + (bp && bp.id === p.id ? ", presque pile" : ""); });
      return { groups, bonus, notes, headline: "⏱️ " + P.find((p) => p.id === groups[0][0]).name + " a le meilleur sens du temps" };
    },
  };
  return inst;
};
