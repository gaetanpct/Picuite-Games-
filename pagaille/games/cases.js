// Course des cases. Un plateau en serpent, tout le monde joue une carte de 1 à 6 en secret et en même temps.
// Les cartes identiques se percutent et personne ne bouge. Les autres avancent du nombre joué. Chaque carte ne sert qu'une fois, puis la main se refait.
// Des cases changent la donne, un élan en avant, un piège en arrière et un échange avec le premier. La première pièce arrivée gagne.
const U = require("../pg-util.js");

const LEN = 20, MAXT = 8; const BOOST = [4, 10, 15], TRAP = [7, 13, 18], SWAP = [11];
const CX = (i) => { const r = Math.floor(i / 8), c = i % 8; return 124 + (r % 2 === 0 ? c : 7 - c) * 96; };
const CY = (i) => 172 + Math.floor(i / 8) * 118;
const REV_T = 4.4, STEP = 0.15; // durée de la révélation et temps d'un saut de case
exports.create = function (ctx) {
  const rnd = ctx.rnd; const TURN_T = 10 * ctx.pace;
  const P = ctx.players.map((m) => ({ id: m.id, k: m.color, name: m.name, pos: 0, dp: 0, hand: [1, 2, 3, 4, 5, 6], pick: null, lock: false, clash: 0, moved: 0, last: null, said: "", ex: {} }));
  let turn = 0, phase = "pre", left = 2.5, seq = 0, stepT = 0, evFlip = false, evClash = false; const log = [];
  const cellKind = (i) => (BOOST.includes(i) ? "boost" : TRAP.includes(i) ? "trap" : SWAP.includes(i) ? "swap" : "");
  function newTurn() { turn++; phase = "pick"; left = TURN_T; P.forEach((p) => { if (!p.hand.length) p.hand = [1, 2, 3, 4, 5, 6]; p.pick = null; p.lock = false; p.last = null; p.said = ""; p.ex.bt = 1.5 + rnd() * 4.5 * (1.15 - ctx.skill(p.id) * 0.7); }); ctx.announce("Tour " + turn + ", choisis ta carte en secret", 1500); ctx.snd("count"); }
  // les bots estiment les chances de percuter quelqu'un et préfèrent les bonnes cases
  function botPick(p) {
    const sk = ctx.skill(p.id); const foes = P.filter((q) => q !== p); const vals = [];
    p.hand.forEach((v) => {
      let uniq = 1; foes.forEach((q) => { if (q.hand.includes(v)) uniq *= 1 - (1 / Math.max(1, q.hand.length)) * (0.4 + 0.6 * sk); });
      const tgt = Math.min(LEN, p.pos + v); const k = cellKind(tgt); let gain = v + (k === "boost" ? 2 : k === "trap" ? -3.5 : k === "swap" ? ((P.slice().sort((a, b) => b.pos - a.pos)[0].pos - tgt) * 0.6) : 0);
      if (tgt >= LEN) gain += 12;
      const leader = foes.reduce((m, q) => Math.max(m, q.pos), 0); if (leader >= LEN - 7 && p.pos < leader) gain += v * 0.4; // il faut rattraper
      vals.push({ v, val: gain * uniq });
    });
    // tirage pondéré, un bon bot choisit presque toujours le meilleur mais varie, sinon tous les bots joueraient la même carte
    const T = 2.4 - sk * 1.2; const mx = Math.max.apply(null, vals.map((x) => x.val)); const w = vals.map((x) => Math.exp((x.val - mx) / T)); let r = rnd() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < vals.length; i++) { r -= w[i]; if (r <= 0) return vals[i].v; } return vals[vals.length - 1].v;
  }
  function play(p, v) { if (phase !== "pick" || p.lock || !p.hand.includes(v)) return; p.pick = v; ctx.snd("tick"); }
  function reveal() {
    P.forEach((p) => { if (p.pick == null || !p.hand.includes(p.pick)) p.pick = p.hand[Math.floor(rnd() * p.hand.length)]; p.last = p.pick; p.hand.splice(p.hand.indexOf(p.pick), 1); });
    const cnt = {}; P.forEach((p) => { cnt[p.pick] = (cnt[p.pick] || 0) + 1; });
    P.forEach((p) => { if (cnt[p.pick] > 1) { p.clash++; p.said = "Percuté"; p.ex.moved = 0; } else p.ex.moved = p.pick; });
    P.forEach((p) => { p.dp = p.pos; p.pos = Math.min(LEN, p.pos + p.ex.moved); p.moved += p.ex.moved; p.ex.mid = p.pos; p.ex.sp = ""; p.ex.cheer = false; });
    // cases spéciales, résolues dans l'ordre des joueurs les plus avancés
    P.slice().sort((a, b) => b.pos - a.pos).forEach((p) => {
      if (p.ex.moved === 0 || p.pos >= LEN) return; const k = cellKind(p.pos);
      if (k === "boost") { p.pos = Math.min(LEN, p.pos + 2); p.said = "Élan, deux cases de plus"; p.ex.sp = "boost"; }
      else if (k === "trap") { p.pos = Math.max(0, p.pos - 3); p.said = "Piège, trois cases en arrière"; p.ex.sp = "trap"; }
      else if (k === "swap") { const lead = P.filter((q) => q !== p).sort((a, b) => b.pos - a.pos)[0]; if (lead && lead.pos > p.pos) { const tmp = p.pos; p.pos = lead.pos; lead.pos = tmp; p.said = "Échange avec " + lead.name; lead.said = "Échangé par " + p.name; p.ex.sp = "swap"; lead.ex.sp = "swapped"; } else { p.said = "Échange, mais tu es déjà devant"; p.ex.sp = "swapfail"; } }
    });
    // on rembobine l'affichage au point de départ de chaque pion, la révélation le fait avancer case par case
    phase = "reveal"; left = REV_T; seq = 0; stepT = 0; evFlip = false; evClash = false;
  }
  // la révélation se joue comme une petite scène, cartes retournées, percussions, pas de case en case, puis case spéciale
  function walkStep() {
    let moved = false; const target = seq === 0 ? "mid" : "fin";
    P.forEach((p) => { const to = target === "mid" ? p.ex.mid : p.pos; if (target === "fin" && (p.ex.sp === "trap" || p.ex.sp === "swap" || p.ex.sp === "swapped")) { if (p.dp !== to) { p.dp = to; moved = true; } return; } if (p.dp < to) { p.dp++; moved = true; } else if (p.dp > to) { p.dp = to; moved = true; } });
    return moved;
  }
  function finishFx(p) { if (p.pos >= LEN && p.dp >= LEN && !p.ex.cheer) { p.ex.cheer = true; ctx.fx("confetti", CX(LEN - 1), CY(LEN - 1), 30, ""); ctx.fx("confetti", CX(LEN - 1) - 40, CY(LEN - 1) + 10, 30, ""); ctx.snd("tada"); } }
  function special() {
    const sps = P.filter((p) => p.ex.sp && p.ex.sp !== "swapped"); let said = false;
    sps.forEach((p) => {
      const cx = CX(p.ex.mid - 1), cy = CY(p.ex.mid - 1);
      if (p.ex.sp === "boost") { ctx.fx("confetti", cx, cy, 30, ""); ctx.snd("spring"); said = said || p.name + " prend l'élan, deux cases de plus"; }
      else if (p.ex.sp === "trap") { ctx.fx("spark", cx, cy, 20, "#ff6a6a"); ctx.fx("puff", cx, cy, 20, "#c8b8b8"); ctx.fx("shake", cx, cy, 0, ""); ctx.snd("lose"); said = said || p.name + " tombe dans un piège, trois cases en arrière"; }
      else if (p.ex.sp === "swap") { const lead = P.find((q) => q.ex.sp === "swapped" && q.pos === p.ex.mid); ctx.fx("star", cx, cy, 30, "#c9a3ff"); if (lead) ctx.fx("star", CX(lead.ex.mid - 1), CY(lead.ex.mid - 1), 30, "#c9a3ff"); ctx.snd("reveal"); said = said || p.name + " échange sa place avec le premier"; }
    });
    if (said) ctx.announce(said, 1700);
  }
  const slotW = () => Math.min(150, 860 / Math.max(1, P.length));
  const slotX = (i) => 450 + (i - (P.length - 1) / 2) * slotW();
  const CARD_Y = 540;
  const KIND = { boost: { c: "#2fbf71", c2: "#1c8a4e", bd: "#8ff0b4", ic: "🚀", lb: "+2 cases" }, trap: { c: "#d24a3a", c2: "#8f2a22", bd: "#ff9a8a", ic: "💥", lb: "-3 cases" }, swap: { c: "#9a63e6", c2: "#6a3fb0", bd: "#cfa8ff", ic: "🔄", lb: "échange" }, end: { c: "#ffd23b", c2: "#d99a12", bd: "#fff0a0", ic: "🏁", lb: "arrivée" } };
  const inst = {
    done: false,
    update(dt) {
      left -= dt;
      if (phase === "pre") { if (left <= 0) newTurn(); }
      else if (phase === "pick") {
        P.forEach((p) => { if (p.lock) return; if (ctx.isBot(p.id)) { p.ex.bt -= dt; if (p.ex.bt <= 0) { play(p, botPick(p)); p.lock = true; ctx.snd("pop"); } } else if (!ctx.present(p.id)) { p.lock = true; } else if (p.pick != null && ctx.edge(p.id).a) { p.lock = true; ctx.snd("coin"); } });
        if (left <= 0 || P.every((p) => p.lock)) reveal();
      } else if (phase === "reveal") {
        const rt = REV_T - left;
        if (!evFlip && rt >= 0.25) { evFlip = true; ctx.snd("swipe"); }
        if (!evClash && rt >= 1.0) {
          evClash = true; const cl = P.filter((p) => p.said === "Percuté");
          if (cl.length) { cl.forEach((p) => ctx.fx("spark", slotX(P.indexOf(p)) + 12, CARD_Y, 0, "#ff6a6a")); ctx.fx("shake", 450, 300, 0, ""); ctx.snd("bump"); ctx.announce(cl.length + " joueur" + (cl.length > 1 ? "s" : "") + " se sont percutés", 1700); }
        }
        if (rt >= 1.3 && seq < 3) {
          stepT -= dt;
          if (stepT <= 0) {
            if (seq === 0) { if (walkStep()) { ctx.snd("pop"); stepT = STEP; } else if (P.some((p) => p.ex.sp)) { seq = 1; stepT = 0.6; special(); } else seq = 3; }
            else if (seq === 1) { seq = 2; stepT = 0; }
            else if (seq === 2) { if (walkStep()) { ctx.snd("pop"); stepT = STEP; } else seq = 3; }
          }
        }
        if (rt >= 1.3) P.forEach(finishFx);
        if (left <= 0) { P.forEach((p) => { p.dp = p.pos; }); if (P.some((p) => p.pos >= LEN) || turn >= MAXT) inst.done = true; else newTurn(); }
      }
    },
    frame() {
      const items = []; const rt = phase === "reveal" ? REV_T - left : 0; const n = P.length;
      // décor, un chemin en serpent avec ses bords, puis les cases
      const pts = [{ x: 44, y: CY(0) }]; for (let i = 0; i < LEN; i++) pts.push({ x: CX(i), y: CY(i) });
      for (let i = 1; i < pts.length; i++) items.push({ t: "beam", x: pts[i - 1].x, y: pts[i - 1].y, x2: pts[i].x, y2: pts[i].y, w: 108, c: "#0d1a30" });
      for (let i = 1; i < pts.length; i++) items.push({ t: "beam", x: pts[i - 1].x, y: pts[i - 1].y, x2: pts[i].x, y2: pts[i].y, w: 98, c: "#1b3357" });
      items.push({ t: "panel", x: 44, y: CY(0), w: 66, h: 88, c: "#46618a", c2: "#2f4466", r: 16, bd: "#9ec5ff", bw: 3 });
      items.push({ t: "text", x: 44, y: CY(0) - 28, v: "Départ", c: "#e8f2ff", s: 14, sh: 2 });
      for (let i = 1; i <= LEN; i++) {
        const k = i === LEN ? "end" : cellKind(i); const K = KIND[k]; const x = CX(i - 1), y = CY(i - 1);
        if (K) items.push({ t: "panel", x, y, w: 84, h: 84, c: K.c, c2: K.c2, r: 16, bd: K.bd, bw: 3 });
        else items.push({ t: "panel", x, y, w: 84, h: 84, c: i % 2 ? "#4a74a4" : "#416a98", c2: i % 2 ? "#37597f" : "#2f4f75", r: 16, bd: "rgba(255,255,255,.18)", bw: 2 });
        if (K) { items.push({ t: "glow", x, y, r: 58, c: K.bd, a: 0.22, pulse: 0.12, pf: 3 + (i % 3) }); items.push({ t: "text", x, y: y + 6, v: K.ic, s: 34, bob: 2, bf: 3 }); items.push({ t: "text", x, y: y + 33, v: K.lb, c: "#ffffff", s: 12, sh: 2, mw: 74 }); items.push({ t: "text", x: x - 34, y: y - 27, v: String(i), c: "rgba(255,255,255,.7)", s: 12, al: "l" }); }
        else items.push({ t: "text", x, y: y + 11, v: String(i), c: "rgba(255,255,255,.55)", s: 30 });
      }
      // l'aide, ce que font les cases
      const LY = CY(16) + 2; items.push({ t: "panel", x: 700, y: LY, w: 330, h: 112, c: "#1d3050", c2: "#15233d", r: 16, hl: 0, sh: 0 });
      [["🎴", "Même carte, personne ne bouge"], ["🚀", "Élan, deux cases de plus"], ["💥", "Piège, trois cases en arrière"], ["🔄", "Échange avec le premier"]].forEach((r, i) => { items.push({ t: "text", x: 558, y: LY - 31 + i * 26 + 7, v: r[0], s: 18, al: "l" }); items.push({ t: "text", x: 586, y: LY - 31 + i * 26 + 6, v: r[1], c: "#c8d8f0", s: 14, al: "l", mw: 250 }); });
      // les pions, groupés par case, ils sautent d'une case à l'autre
      const groups = {}; P.forEach((p) => { const key = phase === "reveal" ? p.dp : p.pos; (groups[key] = groups[key] || []).push(p); });
      Object.keys(groups).forEach((kk) => {
        const g = groups[kk]; const cell = Number(kk); const bx = cell === 0 ? 44 : CX(cell - 1), by = cell === 0 ? CY(0) : CY(cell - 1); const cols = g.length <= 2 ? g.length : g.length <= 4 ? 2 : 3; const rows = Math.ceil(g.length / cols);
        g.forEach((p, i) => {
          const c = i % cols, r = Math.floor(i / cols); const inRow = Math.min(cols, g.length - r * cols); const ox = (c - (inRow - 1) / 2) * 28, oy = (r - (rows - 1) / 2) * 25 + (g.length === 1 ? 4 : 12);
          const sad = phase === "reveal" && rt > 1 && (p.said === "Percuté" || p.ex.sp === "trap" && seq >= 1); const glad = phase === "reveal" && p.ex.sp === "boost" && seq >= 1;
          items.push({ t: "pawn", id: p.id, x: bx + ox, y: by + oy, z: 0, k: p.k, n: g.length === 1 ? p.name : "", r: g.length > 4 ? 12 : 14, mood: p.dp >= LEN && p.pos >= LEN ? "happy" : sad ? "sad" : glad ? "happy" : "", st: p.dp >= LEN && p.pos >= LEN && phase === "reveal" ? "win" : "" });
        });
      });
      // les effets des cases, un petit texte au-dessus de la case concernée
      if (phase === "reveal" && seq >= 1) P.forEach((p) => { if (p.ex.sp === "boost" || p.ex.sp === "trap") items.push({ t: "text", id: "sp" + turn + p.id, pop: 0.4, x: CX(p.ex.mid - 1), y: CY(p.ex.mid - 1) - 52, v: p.ex.sp === "boost" ? "+2" : "-3", c: p.ex.sp === "boost" ? "#8ff0b4" : "#ff9a8a", s: 28, sh: 3, ol: "rgba(0,0,0,.5)" }); else if (p.ex.sp === "swap") items.push({ t: "text", id: "sp" + turn + p.id, pop: 0.4, x: CX(p.ex.mid - 1), y: CY(p.ex.mid - 1) - 52, v: "↔", c: "#cfa8ff", s: 30, sh: 3, ol: "rgba(0,0,0,.5)" }); });
      // titre et barre de temps
      items.push({ t: "text", id: "ti" + phase + turn, pop: 0.3, x: 450, y: 78, v: phase === "pick" ? "Choisis ta carte en secret" : phase === "reveal" ? "Voici les cartes" : "La course des cases", c: "#fff3c8", s: 32, sh: 3 });
      if (phase === "pick") items.push({ t: "bar", id: "tm", x: 450, y: 100, w: 420, h: 10, v: Math.max(0, left / TURN_T), c: left < 3 ? "#ff6a6a" : "#7ed957", c2: left < 3 ? "#ff9a6a" : "#ffd23b", sm: 20 });
      // les cartes jouées, face cachée pendant le choix, retournées à la révélation
      P.forEach((p, i) => {
        const x = slotX(i), sw = slotW(); const clash = phase === "reveal" && p.said === "Percuté"; const fl = phase === "reveal" ? Math.max(0, Math.min(1, (rt - 0.25 - i * 0.07) / 0.4)) : 0;
        items.push({ t: "panel", x, y: CARD_Y + 10, w: sw - 10, h: 96, c: clash && rt > 1 ? "#5a2634" : p.lock && phase === "pick" ? "#27467a" : "#1f3354", c2: clash && rt > 1 ? "#3a1722" : "#182844", r: 14, hl: 0, sh: 0, bd: p.lock && phase === "pick" ? "#9be37a" : clash && rt > 1 ? "#ff6a6a" : "", bw: 3 });
        items.push({ t: "pawn", id: "s" + p.id, x: x - sw / 2 + 24, y: CARD_Y - 2, z: 0, k: p.k, n: "", r: 12, hat: 0, mood: clash && rt > 1 ? "sad" : p.lock && phase === "pick" ? "happy" : "" });
        const hasCard = phase === "reveal" || p.lock;
        items.push({ t: "card", id: "k" + turn + p.id + (hasCard ? "o" : "w"), pop: hasCard ? 0.3 : 0, x: x + 12, y: CARD_Y - 2, w: 44, h: 60, flip: fl, v: p.last == null ? "?" : p.last, cb: p.lock || phase === "reveal" ? "#7b57d6" : "#3b3466", a: hasCard ? 1 : 0.35, bd: clash && rt > 1 ? "#ff6a6a" : "", c: clash && rt > 1 ? "#ffe3e3" : "#fffaf0", tc: clash && rt > 1 ? "#c0392b" : "#2a1f42", shk: clash && rt > 1 && rt < 2.2 ? 1.6 : 0, lift: 8 });
        if (clash && rt > 1) items.push({ t: "text", id: "cl" + turn + p.id, pop: 0.35, x: x + 12, y: CARD_Y - 42, v: "✖", c: "#ff6a6a", s: 24, sh: 3 });
        items.push({ t: "text", x, y: CARD_Y + 55, v: p.name, c: "#ffffff", s: 14, sh: 2, mw: sw - 18 });
        if (phase === "pick") items.push({ t: "text", x, y: CARD_Y + 72, v: p.lock ? "prêt" : "réfléchit", c: p.lock ? "#9be37a" : "#8da4c8", s: 12 });
        else if (phase === "reveal") items.push({ t: "text", x, y: CARD_Y + 72, v: p.said === "Percuté" ? "percuté" : "case " + Math.min(LEN, p.dp), c: p.said === "Percuté" ? "#ff9a9a" : "#c8d8f0", s: 12 });
      });
      return { w: 900, h: 640, bg: "#13213a", bg2: "#1f3c68", back: { k: "stars", c: "#9ec5ff", n: 22, a: 0.3 }, items, hud: { title: "Tour " + Math.max(1, turn) + " sur " + MAXT + " au plus, première pièce à l'arrivée", timer: phase === "pick" ? left : null, chips: [{ text: phase === "pick" ? P.filter((p) => p.lock).length + " sur " + P.length + " ont validé" : "Arrivée case " + LEN }] } };
    },
    priv(pid) {
      const p = P.find((x) => x.id === pid); if (!p) return null;
      if (phase !== "pick") return { ui: null, why: phase === "reveal" && p.last != null ? (p.said === "Percuté" ? "Tu as joué " + p.last + ", mais quelqu'un a joué la même carte" : "Tu avances de " + p.last) : "" };
      return { ui: { title: "Ta main, une carte par tour", groups: [{ label: p.lock ? "Carte validée" : p.pick == null ? "Choisis une carte puis valide" : "Carte choisie, tu peux encore changer", btns: [1, 2, 3, 4, 5, 6].map((v) => ({ id: "c" + v, t: String(v), sel: p.pick === v, dis: p.lock || !p.hand.includes(v) })) }], lock: { id: "ok", t: p.lock ? "Validée" : "Valider", dis: p.lock || p.pick == null } } };
    },
    onAct(pid, m) { const p = P.find((x) => x.id === pid); if (!p || phase !== "pick" || p.lock || m.type !== "btn") return; if (m.id === "ok") { if (p.pick != null) { p.lock = true; ctx.snd("coin"); } return; } const mm = /^c([1-6])$/.exec(m.id || ""); if (mm) play(p, Number(mm[1])); },
    ranking() {
      const groups = U.rankByScore(P, (p) => p.pos, false, 0); const bonus = {}, notes = {}; const sm = P.slice().sort((a, b) => a.clash - b.clash)[0]; if (sm && sm.clash === 0 && turn >= 4) bonus[sm.id] = 1;
      P.forEach((p) => { notes[p.id] = p.pos >= LEN ? "Arrivé en " + turn + " tours" : "Case " + p.pos; notes[p.id] += ", " + p.clash + " percussion" + (p.clash > 1 ? "s" : ""); });
      return { groups, bonus, notes, headline: "🎲 " + P.find((p) => p.id === groups[0][0]).name + " gagne la course des cases" };
    },
  };
  return inst;
};
