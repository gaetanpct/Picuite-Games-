// ============================================================
// DEADLIGHT — Pilotes automatiques. Ils simulent leurs options avec la vraie physique,
// évitent les traînées, cherchent les grands espaces, sautent par-dessus les pièges et tentent de couper les trajectoires.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./dlsim.js"), require("./dlarenas.js"));
  else root.DLBot = factory(root.DLSim, root.DLArenas);
})(typeof window !== "undefined" ? window : globalThis, function (S, Ar) {
  const P = S.P;
  const LV = {
    debutant: { horizon: 40, every: 10, err: 0.2, area: 0, aggr: 0, jump: 0.3, boost: 0, acc: 0 },
    moyen: { horizon: 58, every: 6, err: 0.07, area: 0.5, aggr: 0.2, jump: 0.8, boost: 0, acc: 0.3 },
    champion: { horizon: 78, every: 4, err: 0.02, area: 1, aggr: 0.6, jump: 1, boost: 0.5, acc: 0.55 },
    prodige: { horizon: 96, every: 3, err: 0.004, area: 1.4, aggr: 1, jump: 1, boost: 1, acc: 0.8 },
  };
  // options, une direction tenue pendant un certain nombre de pas, puis tout droit, avec ou sans saut au départ
  const OPTS = [];
  [[0, 0], [-1, 12], [1, 12], [-1, 26], [1, 26], [-1, 46], [1, 46]].forEach(([s, n]) => { OPTS.push({ s, n, j: false }); });
  [[0, 0], [-1, 16], [1, 16]].forEach(([s, n]) => { OPTS.push({ s, n, j: true }); });

  function make(level, rng, id) { return { id, lv: LV[level] || LV.moyen, level, rng, code: 1, nextAt: 0, opt: null }; }

  // carte grossière des cases bloquées, calculée une fois par pas pour tous les pilotes
  const CS = 8;
  function blockMap(ar, trails, tick) {
    if (trails._bm && trails._bmT === tick) return trails._bm;
    const nx = Math.ceil(ar.hx * 2 / CS), nz = Math.ceil(ar.hz * 2 / CS); const m = new Uint8Array(nx * nz);
    ar.surfaces.forEach((s) => {
      if (s.t === "ramp") return; if (s.bot > 2.2 || s.top <= 2.2) return;
      const x0 = Math.floor((s.x - s.w / 2 + ar.hx) / CS), x1 = Math.floor((s.x + s.w / 2 + ar.hx) / CS), z0 = Math.floor((s.z - s.d / 2 + ar.hz) / CS), z1 = Math.floor((s.z + s.d / 2 + ar.hz) / CS);
      for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) if (a >= 0 && b >= 0 && a < nx && b < nz) m[b * nx + a] = 1;
    });
    const seen = new Set();
    trails.grid.forEach((arr) => arr.forEach((sg) => {
      if (seen.has(sg) || tick - sg.t1 > trails.life) return; seen.add(sg);
      for (let k = 0; k <= 2; k++) { const x = sg.x0 + (sg.x1 - sg.x0) * k / 2, z = sg.z0 + (sg.z1 - sg.z0) * k / 2; const a = Math.floor((x + ar.hx) / CS), b = Math.floor((z + ar.hz) / CS); if (a >= 0 && b >= 0 && a < nx && b < nz) m[b * nx + a] = 1; }
    }));
    trails._bm = { m, nx, nz }; trails._bmT = tick; return trails._bm;
  }
  function area(bm, ar, x, z, limit) {
    const { m, nx, nz } = bm; let a = Math.floor((x + ar.hx) / CS), b = Math.floor((z + ar.hz) / CS);
    if (a < 0 || b < 0 || a >= nx || b >= nz) return 0;
    const seen = new Uint8Array(nx * nz); const q = [b * nx + a]; seen[q[0]] = 1; let n = 0;
    for (let h = 0; h < q.length && n < limit; h++) {
      const c = q[h]; n++; const cx = c % nx, cz = (c - cx) / nx;
      const nb = [cx > 0 ? c - 1 : -1, cx < nx - 1 ? c + 1 : -1, cz > 0 ? c - nx : -1, cz < nz - 1 ? c + nx : -1];
      for (let i = 0; i < 4; i++) { const d = nb[i]; if (d >= 0 && !seen[d] && !m[d]) { seen[d] = 1; q.push(d); } }
    }
    return n;
  }

  // retourne un code d'entrée pour ce pas. Le pilote ne réfléchit qu'aux pas de décision.
  function decide(B, me, ar, trails, tick, others, opt) {
    const lv = B.lv;
    if (tick < B.nextAt && B.opt) {
      const o = B.opt; const k = tick - o.t0;
      const s = k < o.n ? o.s : 0; const j = o.j && k === 0;
      B.code = S.code(s, j, B.boostNow && k === 0, B.acc);
      return B.code;
    }
    B.nextAt = tick + lv.every; B.acc = B.rng() < lv.acc;
    const bm = lv.area > 0 ? blockMap(ar, trails, tick) : null;
    // cible à couper, l'adversaire vivant le plus proche
    let tgt = null, td = 1e9;
    others.forEach((o) => { if (!o.alive) return; const d = Math.hypot(o.x - me.x, o.z - me.z); if (d < td) { td = d; tgt = o; } });
    let best = null, bestScore = -1e9; const rng = B.rng;
    OPTS.forEach((o) => {
      if (o.j && (me.jcd > 0 || me.air || (opt && opt.jumps >= 0 && me.jn >= opt.jumps) || rng() > lv.jump)) return;
      const c = S.cloneBike(me); c.air = me.air; let alive = true, steps = 0, bad = 0;
      for (let k = 0; k < lv.horizon; k++) {
        const s = k < o.n ? o.s : 0; const px = c.x, pz = c.z;
        S.stepBike(c, { s, j: o.j && k === 0, b: false, a: B.acc }, ar, tick + k + 1, opt);
        steps = k + 1;
        if (c.stuck > 0.25) { alive = false; break; }
        if (trails.hit(B.id, px, pz, c, tick + k + 1)) { alive = false; break; }
      }
      let score = steps * 3;
      if (alive) {
        score += 40;
        if (bm) score += Math.min(60, area(bm, ar, c.x, c.z, 70) * 0.85) * lv.area * 0.6;
        if (tgt && lv.aggr > 0) { const fx = tgt.x + Math.cos(tgt.h) * Math.min(48, td * 0.6), fz = tgt.z + Math.sin(tgt.h) * Math.min(48, td * 0.6); score += lv.aggr * Math.max(0, 20 - Math.hypot(c.x - fx, c.z - fz) * 0.3); }
        // les bords sont dangereux
        const mx = ar.hx - Math.abs(c.x), mz = ar.hz - Math.abs(c.z); if (Math.min(mx, mz) < 6) score -= 12;
        if (o.j) score -= 5;
      }
      score += rng() * 1.5;
      if (o.s === 0 && o.n === 0 && !o.j) score += 2;
      if (score > bestScore) { bestScore = score; best = o; }
    });
    if (best && rng() < lv.err) best = OPTS[Math.floor(rng() * 7)];
    B.opt = Object.assign({ t0: tick + 1 }, best || OPTS[0]);
    B.boostNow = !!(opt && opt.boost && me.bcd <= 0 && tgt && td < 38 && rng() < lv.boost * 0.15);
    return S.code(0, false, false, B.acc);
  }
  return { LV, make, decide };
});
