// ============================================================
// DEADLIGHT — Pilotes automatiques.
// Chaque pilote simule ses trajectoires avec la vraie physique, puis juge chacune sur quatre critères.
// 1. Survivre, ne toucher ni traînée ni mur, garder ses distances avec les bords.
// 2. Garder du territoire, les cases que je peux atteindre avant les adversaires (méthode de Voronoï).
// 3. Esquiver, les adversaires sont prolongés en ligne droite et une trajectoire qui passe derrière eux est refusée.
// 4. Attaquer, couper la route d'un adversaire juste devant lui, puis vérifier par simulation qu'il ne peut presque
//    plus s'en sortir (ses neuf manœuvres d'esquive, saut compris, sont toutes jouées avec la vraie physique).
//
// Par-dessus, chaque pilote a des limites humaines.
// - Il voit les autres motos et leurs traînées avec un temps de retard, et devine la suite en ligne droite. Une queue de poisson le surprend donc pour de vrai.
// - Il surveille mal ce qui se passe derrière lui, il a des moments d'inattention, et ses gestes ne sont pas parfaitement dosés.
// - Face au danger il ne pense pas toujours à sauter ni à déclencher son bonus, et il peut paniquer.
// - Chacun a son caractère, plus ou moins agressif, concentré et sauteur, tiré au sort au début de la partie.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./dlsim.js"), require("./dlarenas.js"));
  else root.DLBot = factory(root.DLSim, root.DLArenas);
})(typeof window !== "undefined" ? window : globalThis, function (S, Ar) {
  const P = S.P, DT = S.DT, GR = P.GRACE;
  // horizon et every en pas de simulation, err est la chance de choisir la deuxième meilleure option,
  // vor le poids du territoire, atk celui de l'attaque, ver le nombre d'attaques vérifiées par simulation,
  // foe le temps de réaction supposé de l'adversaire, set le jeu de manœuvres (0 simple, 1 large, 2 complet)
  // see, retard de perception le plus court et le plus long, en pas. miss, inattentions par seconde. gap, leur durée en pas. hand, imprécision du geste.
  // aware, chance de remarquer une moto qui arrive par derrière. jump et use, chance de penser à sauter ou à utiliser son bonus face au danger. panic, chance de mal réagir.
  const LV = {
    debutant: { horizon: 50, every: 14, err: 0.28, vor: 0.15, atk: 0.2, ver: 0, dodge: 0.55, jump: 0.2, acc: 0.15, foe: 24, edge: 0.8, set: 0, pk: 0.35, see: [26, 48], miss: 0.15, gap: [20, 55], hand: 0.2, aware: 0.35, use: 0.35, panic: 0.3 },
    moyen: { horizon: 64, every: 10, err: 0.1, vor: 0.6, atk: 0.5, ver: 0, dodge: 0.85, jump: 0.42, acc: 0.45, foe: 17, edge: 1, set: 1, pk: 0.6, see: [18, 33], miss: 0.07, gap: [14, 38], hand: 0.12, aware: 0.6, use: 0.6, panic: 0.15 },
    champion: { horizon: 84, every: 6, err: 0.03, vor: 1, atk: 0.9, ver: 1, dodge: 1, jump: 0.65, acc: 0.9, foe: 14, edge: 1, set: 2, pk: 0.9, see: [12, 23], miss: 0.03, gap: [10, 26], hand: 0.055, aware: 0.82, use: 0.82, panic: 0.06 },
    prodige: { horizon: 94, every: 4, err: 0.008, vor: 1.15, atk: 1.25, ver: 2, dodge: 1, jump: 0.82, acc: 1, foe: 10, edge: 1.1, set: 2, pk: 1, see: [8, 15], miss: 0.01, gap: [8, 16], hand: 0.025, aware: 0.94, use: 0.94, panic: 0.02 },
  };

  // manœuvres, une suite de phases (direction, nombre de pas), puis tout droit. j est le pas où l'on saute, moins un pour aucun saut.
  const mk = (ph, j) => ({ ph, j: j === undefined ? -1 : j });
  const SET = [[], [], []];
  SET[0].push(mk([]));
  [[-1, 12], [1, 12], [-1, 28], [1, 28], [-1, 50], [1, 50]].forEach((p) => SET[0].push(mk([p])));
  SET[1].push(mk([]));
  [8, 14, 22, 34, 50, 72].forEach((n) => { SET[1].push(mk([[-1, n]])); SET[1].push(mk([[1, n]])); });
  SET[2] = SET[1].slice();
  // virages en S, qui servent à passer devant un adversaire puis à repartir parallèlement à lui
  [[10, 10], [16, 16], [24, 24], [12, 30], [30, 12]].forEach(([a, b]) => { SET[2].push(mk([[-1, a], [1, b]])); SET[2].push(mk([[1, a], [-1, b]])); });
  // manœuvres de saut, essayées seulement quand tout droit ne passe pas
  const JUMPS = [];
  [0, 5, 10, 16, 24, 34].forEach((d) => { JUMPS.push(mk([], d)); });
  [-1, 1].forEach((s) => { JUMPS.push(mk([[s, 14]], 0)); JUMPS.push(mk([[s, 30]], 8)); });
  // les esquives qu'on suppose à l'adversaire
  const EVADE = [mk([]), mk([[-1, 8]]), mk([[1, 8]]), mk([[-1, 18]]), mk([[1, 18]]), mk([[-1, 34]]), mk([[1, 34]]), mk([[-1, 60]]), mk([[1, 60]])];
  const EVADE_J = [mk([], 0), mk([], 8), mk([[-1, 20]], 4), mk([[1, 20]], 4)];

  function phaseS(o, k) {
    let a = 0; const ph = o.ph;
    for (let i = 0; i < ph.length; i++) { if (k < a + ph[i][1]) return ph[i][0]; a += ph[i][1]; }
    return 0;
  }
  const inp = { s: 0, j: false, b: false, a: false };

  function make(level, rng, id) {
    const per = { agg: 0.45 + rng() * 1.2, foc: 0.7 + rng() * 0.65, hop: 0.6 + rng() * 0.8 }; // caractère
    return reset({ id, lv: LV[level] || LV.moyen, level, rng, per, code: 1, gov: 1 }, 0, 0);
  }
  // remise à zéro au départ d'une manche, go est le pas du départ
  function reset(B, go, k) { B.opt = null; B.first = false; B.born = go; B.nextAt = go + (k || 0); B.delay = 0; B.delayAt = 0; B.missTo = 0; B.em = null; B.eye = null; return B; }

  // ---------- cartes partagées, recalculées tous les trois pas, une version par retard de perception et par équipe ----------
  const CS = 8;
  function shared(ar, trails, tick, hist, delay, team) {
    const base = tick - (tick % 3); let cc = trails._bot;
    if (!cc || cc.base !== base || cc.ar !== ar) cc = trails._bot = { base, ar, m: new Map() };
    const key = delay * 8 + team + 1; let c = cc.m.get(key); if (c) return c;
    const nx = Math.ceil(ar.hx * 2 / CS), nz = Math.ceil(ar.hz * 2 / CS);
    const m = new Uint8Array(nx * nz);
    ar.surfaces.forEach((s) => {
      if (s.t === "ramp") return; if (s.bot > 2.2 || s.top <= 2.2) return;
      const x0 = Math.floor((s.x - s.w / 2 + ar.hx) / CS), x1 = Math.floor((s.x + s.w / 2 + ar.hx) / CS), z0 = Math.floor((s.z - s.d / 2 + ar.hz) / CS), z1 = Math.floor((s.z + s.d / 2 + ar.hz) / CS);
      for (let a = x0; a <= x1; a++) for (let b = z0; b <= z1; b++) if (a >= 0 && b >= 0 && a < nx && b < nz) m[b * nx + a] = 1;
    });
    const seen = new Set();
    trails.grid.forEach((arr) => arr.forEach((sg) => {
      if (seen.has(sg) || base - sg.t1 > trails.life || sg.t1 > base - delay || (team >= 0 && trails.team && trails.team[sg.o] === team)) return; seen.add(sg);
      for (let k = 0; k <= 2; k++) { const x = sg.x0 + (sg.x1 - sg.x0) * k / 2, z = sg.z0 + (sg.z1 - sg.z0) * k / 2; const a = Math.floor((x + ar.hx) / CS), b = Math.floor((z + ar.hz) / CS); if (a >= 0 && b >= 0 && a < nx && b < nz) m[b * nx + a] = 1; }
    }));
    // trajectoires prévues des adversaires. On part de ce que le pilote a eu le temps de voir, puis on prolonge en ligne droite avec la vraie physique
    const HP = 104; const list = []; const now = hist[hist.length - 1]; const old = hist[Math.max(0, hist.length - 1 - delay)];
    old.v.forEach((e) => {
      if (!e.alive || !now.v[e.idx].alive) return;
      const b = S.cloneBike(e); b.air = !!e.air; b.alive = true; const xs = new Float32Array(HP + 1), zs = new Float32Array(HP + 1), ys = new Float32Array(HP + 1);
      inp.s = 0; inp.j = false; inp.b = false; inp.a = b.sp > P.V0 * (ar.vm || 1) + 1 && b.bst <= 0; for (let t = old.T; t < base; t++) S.stepBike(b, inp, ar, t, null);
      const start = S.cloneBike(b); xs[0] = b.x; zs[0] = b.z; ys[0] = b.y; inp.s = 0; inp.j = false; inp.b = false; inp.a = b.sp > P.V0 * (ar.vm || 1) + 1 && b.bst <= 0;
      for (let k = 1; k <= HP; k++) { S.stepBike(b, inp, ar, base + k, null); xs[k] = b.x; zs[k] = b.z; ys[k] = b.y; }
      list.push({ idx: e.idx, xs, zs, ys, bike: start, team: e.team === undefined ? -1 : e.team });
    });
    c = { base, m, nx, nz, dE: new Int16Array(nx * nz), dEid: -99, list, HP, stamp: 0, seen: new Int32Array(nx * nz), dist: new Int16Array(nx * nz), queue: new Int32Array(nx * nz) };
    c.ar = ar; cc.m.set(key, c); return c;
  }
  // distance de chaque case pour les adversaires de id, depuis leur position dans un quart de seconde
  function prepE(sh, id) {
    if (sh.dEid === id) return; sh.dEid = id;
    const { nx, nz, m, dE, queue: q, ar } = sh; dE.fill(9999); let h = 0, t = 0;
    sh.list.forEach((e) => {
      if (e.idx === id) return;
      const j = 14; const a = Math.floor((e.xs[j] + ar.hx) / CS), b = Math.floor((e.zs[j] + ar.hz) / CS);
      if (a >= 0 && b >= 0 && a < nx && b < nz) { const c0 = b * nx + a; if (dE[c0] !== 0) { dE[c0] = 0; q[t++] = c0; } }
    });
    while (h < t) {
      const c = q[h++]; const d = dE[c] + 1; const cx = c % nx;
      if (cx > 0 && !m[c - 1] && dE[c - 1] > d) { dE[c - 1] = d; q[t++] = c - 1; }
      if (cx < nx - 1 && !m[c + 1] && dE[c + 1] > d) { dE[c + 1] = d; q[t++] = c + 1; }
      if (c >= nx && !m[c - nx] && dE[c - nx] > d) { dE[c - nx] = d; q[t++] = c - nx; }
      if (c < nx * (nz - 1) && !m[c + nx] && dE[c + nx] > d) { dE[c + nx] = d; q[t++] = c + nx; }
    }
  }
  // cases atteintes avant les adversaires en partant de (x, z)
  function territory(sh, ar, x, z) {
    const a = Math.floor((x + ar.hx) / CS), b = Math.floor((z + ar.hz) / CS); const { nx, nz, m, dE, seen, dist, queue } = sh;
    if (a < 0 || b < 0 || a >= nx || b >= nz) return 0;
    const st = ++sh.stamp; const s0 = b * nx + a; let h = 0, t = 0, n = 0;
    queue[t++] = s0; seen[s0] = st; dist[s0] = 0;
    while (h < t && n < 260) {
      const c = queue[h++]; const d = dist[c]; if (c !== s0 && dE[c] <= d) continue; n++;
      const cx = c % nx; const nd = d + 1;
      if (cx > 0 && !m[c - 1] && seen[c - 1] !== st) { seen[c - 1] = st; dist[c - 1] = nd; queue[t++] = c - 1; }
      if (cx < nx - 1 && !m[c + 1] && seen[c + 1] !== st) { seen[c + 1] = st; dist[c + 1] = nd; queue[t++] = c + 1; }
      if (c >= nx && !m[c - nx] && seen[c - nx] !== st) { seen[c - nx] = st; dist[c - nx] = nd; queue[t++] = c - nx; }
      if (c < nx * (nz - 1) && !m[c + nx] && seen[c + nx] !== st) { seen[c + nx] = st; dist[c + nx] = nd; queue[t++] = c + nx; }
    }
    return n;
  }

  // ---------- une trajectoire simulée ----------
  const POOL = []; for (let i = 0; i < 48; i++) POOL.push({ x: new Float32Array(130), z: new Float32Array(130), y: new Float32Array(130) });
  function run(cx, o, a, boost, slot) {
    const { me, ar, trails, tick, opt, H, id } = cx; const pl = POOL[slot];
    const c = S.cloneBike(me); c.air = !!me.air; c.alive = true; const xs = pl.x, zs = pl.z, ys = pl.y;
    xs[0] = c.x; zs[0] = c.z; ys[0] = c.y; let contact = 0, minEdge = 99, dead = 0, deadK = H, k = 0;
    for (; k < H; k++) {
      inp.s = phaseS(o, k); inp.j = o.j === k; inp.b = boost && k === 0; inp.a = a;
      const px = c.x, pz = c.z;
      S.stepBike(c, inp, ar, tick + k + 1, opt);
      xs[k + 1] = c.x; zs[k + 1] = c.z; ys[k + 1] = c.y;
      if (!c.air && Math.hypot(c.x - px, c.z - pz) < c.sp * DT * 0.93) contact++;
      const zf = S.zoneAt(opt, tick + k + 1); const e = Math.min(ar.hx * zf - Math.abs(c.x), ar.hz * zf - Math.abs(c.z)); if (e < minEdge) minEdge = e;
      if (c.stuck > 2.5) { dead = 1; deadK = k; k++; break; }
      if (trails.hit(id, px, pz, c, tick + k + 1)) { dead = 1; deadK = k; k++; break; }
      // ma propre future traînée, mortelle après 0,6 seconde
      if (k >= 38 && !cx.mates) {
        let hit = false; const lim = k - 37;
        for (let j = 0; j <= lim; j += 3) { const dx = xs[j] - c.x, dz = zs[j] - c.z; if (dx > 1 || dx < -1 || dz > 1 || dz < -1) continue; if (c.y < ys[j] + P.TH && c.y + P.H > ys[j] && dx * dx + dz * dz < 1) { hit = true; break; } }
        if (hit) { dead = 1; deadK = k; k++; break; }
      }
    }
    return { o, a, boost, slot, k, dead, deadK, contact, minEdge, ex: c.x, ez: c.z, score: 0, atk: null, danger: 0 };
  }

  // les adversaires prolongés en ligne droite, croisés avec ma trajectoire
  const R2 = 2.6 * 2.6;
  function scan(cx, r) {
    const pl = POOL[r.slot]; const xs = pl.x, zs = pl.z, ys = pl.y; let dangerK = 1e9, dangerW = 0, atk = null;
    const shift = cx.tick - cx.sh.base, HP = cx.sh.HP;
    for (let li = 0; li < cx.sh.list.length; li++) {
      const e = cx.sh.list[li]; if (e.idx === cx.id || (cx.blind && cx.blind[e.idx])) continue;
      const mate = !!(cx.mates && cx.mates[e.idx]);
      if (Math.hypot(e.xs[0] - cx.me.x, e.zs[0] - cx.me.z) > 120) continue;
      const jm = Math.min(HP - shift, r.k + 80);
      for (let k = 3; k <= r.k; k += 3) {
        const mx = xs[k], mz = zs[k];
        for (let j = 0; j <= jm; j += 3) {
          const dx = e.xs[j + shift] - mx; if (dx > 2.6 || dx < -2.6) continue; const dz = e.zs[j + shift] - mz; if (dz > 2.6 || dz < -2.6) continue;
          if (dx * dx + dz * dz > R2) continue;
          if (Math.abs(e.ys[j + shift] - ys[k]) > 1.4) continue;
          const dt = j - k;
          if (mate) continue; // la traînée d'un allié ne fait rien
          if (dt <= -GR) { if (k < dangerK) { dangerK = k; dangerW = 0.85; } }
          else if (dt < GR + 2) { if (k < dangerK) { dangerK = k; dangerW = 0.45; } }
          else if ((!atk || dt < atk.dt)) atk = { dt, k, e };
        }
      }
    }
    r.dangerK = dangerK; r.dangerW = dangerW; r.atk = atk;
  }

  // note d'une trajectoire
  function score(cx, r) {
    const lv = cx.lv; const H = cx.H; let s = 0;
    if (r.dead) s -= 150 + 520 * (1 - r.deadK / H); else s += 100;
    s -= r.contact * 11;
    if (r.minEdge < 14) s -= (14 - r.minEdge) * 6 * lv.edge;
    if (!r.dead && lv.vor > 0) {
      const tr = territory(cx.sh, cx.ar, r.ex, r.ez); const vf = lv.vor / (1 + 0.3 * (cx.ag - 1)); s += vf * Math.min(260, tr) * 0.4;
      if (tr < 110) s -= lv.vor * (110 - tr) * 2.5;
    }
    // les bonus à ramasser, un petit appel vers le plus proche tant que la trajectoire reste sûre
    if (!r.dead && cx.pk && lv.pk > 0) {
      const pl = POOL[r.slot]; let gain = 0;
      for (let i = 0; i < cx.pk.length; i++) {
        const p = cx.pk[i]; if (Math.hypot(p.x - cx.me.x, p.z - cx.me.z) > 110) continue; let best = 1e9;
        for (let k = 0; k <= r.k; k += 2) { if (Math.abs(pl.y[k] - p.y) > 2.2) continue; const dx = pl.x[k] - p.x, dz = pl.z[k] - p.z; const d2 = dx * dx + dz * dz; if (d2 < best) best = d2; }
        if (best < 1e9) { const d = Math.sqrt(best); const g = d < 2.5 ? 1.5 : Math.max(0, 1 - d / 55); if (g > gain) gain = g; }
      }
      s += lv.pk * 45 * gain;
    }
    r.danger = 0;
    if (lv.dodge > 0 || lv.atk > 0) scan(cx, r);
    if (lv.dodge > 0 && r.dangerK < 1e8 && !(r.dead && r.deadK < r.dangerK)) r.danger = lv.dodge * r.dangerW * (130 + 330 * (1 - r.dangerK / H));
    s -= r.danger;
    r.pre = 0;
    if (!r.dead && lv.atk > 0 && cx.near) {
      const e = cx.near; const j = Math.min(r.k, 60) + (cx.tick - cx.sh.base); const dd = Math.hypot(e.xs[j] - r.ex, e.zs[j] - r.ez);
      s -= cx.atk * 0.3 * cx.ag * Math.min(dd, 130);
    }
    if (!r.dead && !r.danger && lv.atk > 0 && r.atk) {
      const dt = r.atk.dt; const q = dt < GR + 3 ? 0.2 : dt <= 12 ? 0.8 : dt <= 48 ? 1 : dt <= 100 ? 1 - (dt - 48) / 90 : 0.3;
      r.pre = cx.atk * 60 * q * cx.ag;
    }
    if (r.o.j >= 0) s -= 30; if (r.a) s -= 1; if (r.boost) s -= 4;
    r.base = s; r.score = s + r.pre; return r.score;
  }

  // l'adversaire e peut-il s'en sortir si je joue la trajectoire r ? Retourne la part de ses esquives qui réussissent.
  const eInp = { s: 0, j: false, b: false, a: false };
  function verify(cx, r, e) {
    const { ar, trails, tick, opt } = cx; const pl = POOL[r.slot];
    const eb0 = e.bike; const RT = cx.lv.foe; const He = 56;
    // ma trace, un point tous les trois pas
    const n = Math.min(r.k, He + 4); const pts = []; for (let k = 0; k <= n; k += 3) pts.push(k);
    const canJ = eb0.jcd <= 0 && !eb0.air && !(opt && opt.jumps >= 0 && eb0.jn >= opt.jumps);
    const opts = canJ ? EVADE.concat(EVADE_J) : EVADE; let ok = 0;
    for (let oi = 0; oi < opts.length; oi++) {
      const o = opts[oi]; const c = S.cloneBike(eb0); c.air = !!eb0.air; c.alive = true; let alive = true;
      const ea = eb0.sp > P.V0 * (ar.vm || 1) + 1;
      for (let i = 0; i < He; i++) {
        const t = i - RT; eInp.s = t < 0 ? 0 : phaseS(o, t); eInp.j = o.j >= 0 && t === o.j; eInp.a = ea; eInp.b = false;
        const px = c.x, pz = c.z; S.stepBike(c, eInp, ar, tick + i + 1, opt);
        if (c.stuck > 2.5) { alive = false; break; }
        if (trails.hit(e.idx, px, pz, c, tick + i + 1)) { alive = false; break; }
        // ma future traînée, mortelle pour lui après le délai de grâce
        const ts = i + 1; let hit = false;
        for (let m = 1; m < pts.length; m++) {
          const k0 = pts[m - 1], k1 = pts[m]; if (k1 + GR > ts) break;
          const ax = pl.x[k0], az = pl.z[k0], bx = pl.x[k1], bz = pl.z[k1];
          const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz; let u = l2 > 0 ? ((c.x - ax) * dx + (c.z - az) * dz) / l2 : 0; u = u < 0 ? 0 : u > 1 ? 1 : u;
          const qx = ax + dx * u - c.x, qz = az + dz * u - c.z; let near = qx * qx + qz * qz < P.RC * P.RC;
          if (!near) {
            const d1 = (c.x - px) * (az - pz) - (c.z - pz) * (ax - px), d2 = (c.x - px) * (bz - pz) - (c.z - pz) * (bx - px);
            const d3 = dx * (pz - az) - dz * (px - ax), d4 = dx * (c.z - az) - dz * (c.x - ax);
            near = d1 * d2 < 0 && d3 * d4 < 0;
          }
          if (!near) continue;
          const sy = pl.y[k0] + (pl.y[k1] - pl.y[k0]) * u; if (c.y < sy + P.TH && c.y + P.H > sy) { hit = true; break; }
        }
        if (hit) { alive = false; break; }
      }
      if (alive) ok++;
    }
    return ok / opts.length;
  }

  // retourne un code d'entrée pour ce pas. Le pilote ne réfléchit qu'aux pas de décision.
  // hist, la dernière seconde vue par le serveur, une liste { T, v } où v donne l'état de chaque moto juste avant le pas T.
  function decide(B, me, ar, trails, tick, view, opt, budget, hist) {
    const lv = B.lv, rng = B.rng, per = B.per; if (!hist || !hist.length) hist = [{ T: tick, v: view }];
    // un moment d'inattention, la main garde le geste en cours et rien de nouveau n'est remarqué
    if (tick < B.missTo && B.opt) B.nextAt = Math.max(B.nextAt, B.missTo);
    // un seul pilote réfléchit par pas, les autres gardent leur manœuvre un pas de plus, pour ne jamais bloquer le serveur
    if (budget && tick >= B.nextAt && (budget.n >= budget.max || budget.ms > budget.lim)) B.nextAt = tick + 1;
    if (budget && tick >= B.nextAt) budget.n++;
    if (tick < B.nextAt && !B.opt) return (B.code = 1);
    if (tick < B.nextAt) {
      const o = B.opt; const k = tick - o.t0;
      B.code = S.code(phaseS(o, k), o.j === k, !!o.boost && k === 0, !!o.a);
      return B.code;
    }
    const gov = B.gov || 1;
    if (B.first && tick - B.born > 120 && rng() < lv.miss / per.foc * lv.every / 60) { B.missTo = tick + Math.round(lv.gap[0] + rng() * (lv.gap[1] - lv.gap[0])); B.nextAt = B.missTo; if (B.opt) { B.code = S.code(phaseS(B.opt, tick - B.opt.t0), false, false, !!B.opt.a); return B.code; } }
    B.nextAt = tick + (B.first ? Math.max(2, Math.round(lv.every * gov * (0.75 + rng() * 0.5))) : 1 + (B.id % lv.every)); B.first = true;
    // retard de perception du moment, il varie toutes les une à deux secondes
    if (tick >= B.delayAt) { B.delay = Math.min(60, Math.max(3, 3 * Math.round((lv.see[0] + rng() * (lv.see[1] - lv.see[0])) / per.foc / 3))); B.delayAt = tick + 50 + Math.floor(rng() * 80); }
    const delay = B.delay, team = B.team >= 0 ? B.team : -1; trails.see = tick - delay;
    const sh = shared(ar, trails, tick, hist, delay, team); prepE(sh, B.id);
    // en équipe, le pilote n'attaque pas son allié, et ne compte que les adversaires pour savoir s'il en reste peu
    const others = view.filter((e) => e.idx !== B.id); const mates = team >= 0 ? {} : null; if (mates) others.forEach((e) => { if (e.team === team) mates[e.idx] = true; });
    // ce qui arrive par derrière n'est pas toujours remarqué
    if (!B.eye || tick >= B.eye.to) { B.eye = { to: tick + 45, seen: {} }; view.forEach((e) => { B.eye.seen[e.idx] = rng() < lv.aware * Math.min(1.05, per.foc + 0.15); }); }
    const blind = {}; sh.list.forEach((e) => { if (e.idx === B.id || B.eye.seen[e.idx]) return; const dx = e.xs[0] - me.x, dz = e.zs[0] - me.z; const d = Math.hypot(dx, dz); if (d > 9 && dx * Math.cos(me.h) + dz * Math.sin(me.h) < -0.15 * d) blind[e.idx] = true; });
    let nAl = 0; others.forEach((e) => { if (e.alive && !(mates && mates[e.idx])) nAl++; });
    const cx = { mates, blind, atk: lv.atk * per.agg, me, ar, trails, tick, opt, pk: opt && opt.pk && opt.pk.length ? opt.pk : null, H: lv.horizon, id: B.id, lv, sh, near: null, ag: Math.max(nAl <= 1 ? 3 : 1, 1 + Math.min(4, Math.max(0, ((tick - (B.born || 0)) / 60 - 2) / 4))) };
    { let bd = 1e9; sh.list.forEach((e) => { if (e.idx === B.id || (mates && mates[e.idx]) || blind[e.idx]) return; const d = Math.hypot(e.xs[0] - me.x, e.zs[0] - me.z); if (d < bd) { bd = d; cx.near = e; } }); }
    const canJump = me.jcd <= 0 && !me.air && !(opt && opt.jumps >= 0 && me.jn >= opt.jumps);
    const res = []; let slot = 0;
    SET[lv.set].forEach((o) => { const r = run(cx, o, false, false, slot++); score(cx, r); res.push(r); });
    // si tout droit ne passe pas, on essaie de sauter
    const st = res[0];
    // le saut est un dernier recours, seulement quand aucune manœuvre au sol ne survit ou n'évite le danger
    const groundBest = res.reduce((a, r) => (r.score > a.score ? r : a), res[0]);
    const danger = groundBest.dead || groundBest.danger > 0 || (st.dead && groundBest.contact > 2);
    // face à un danger, le pilote pense ou non à sauter et à utiliser son bonus. La décision vaut pour ce danger, il ne la rejoue pas à chaque pas
    if (danger && (!B.em || tick > B.em.to)) B.em = { to: tick + 70, jump: rng() < lv.jump * per.hop, use: rng() < lv.use, panic: rng() < lv.panic / per.foc };
    if (canJump && danger && B.em.jump) JUMPS.forEach((o) => { if (slot >= 40) return; const r = run(cx, o, false, false, slot++); score(cx, r); res.push(r); });
    let fire = false;
    if (danger && B.em.use && me.it === 2) SET[0].forEach((o) => { if (slot >= 44) return; const r = run(cx, o, false, true, slot++); score(cx, r); r.danger = 0; res.push(r); });
    else if (danger && B.em.use && me.it === 3) fire = true;
    res.sort((a, b) => b.score - a.score);
    // vitesse et boost, essayés sur les meilleures trajectoires
    if (rng() < lv.acc && gov < 3) {
      const top = res.slice(0, 3); const canBoost = me.it === 1 && !me.air && me.bst <= 0 && rng() < lv.use;
      top.forEach((b) => {
        if (b.dead || slot >= 46) return;
        const r = run(cx, b.o, true, false, slot++); score(cx, r); res.push(r);
        if (canBoost && (b.atk || rng() < 0.04) && slot < 47) { const r2 = run(cx, b.o, true, true, slot++); score(cx, r2); res.push(r2); }
      });
      res.sort((a, b) => b.score - a.score);
    }
    // les attaques les plus prometteuses sont vérifiées, l'adversaire joue ses esquives avec la vraie physique
    if (lv.ver > 0 && gov < 2.5) {
      let done = 0;
      for (let i = 0; i < res.length && done < lv.ver && i < 8; i++) {
        const r = res[i]; if (!r.pre || r.dead || r.danger) continue; if (r.atk.e.idx === B.id) continue;
        const f = verify(cx, r, r.atk.e); done++;
        const bonus = f === 0 ? 300 : f >= 0.99 ? r.pre * 0.15 : cx.atk * (1 - f) * 190;
        r.score = r.base + bonus; r.verified = f;
      }
      res.sort((a, b) => b.score - a.score);
    }
    trails.see = -1;
    let best = res[0]; const slip = danger && B.em.panic ? 0.75 : lv.err;
    if (res.length > 1 && slip > 0 && rng() < slip) best = res[1 + Math.floor(rng() * Math.min(danger && B.em.panic ? 4 : 2, res.length - 1))];
    if (fire) best.boost = true;
    // le geste n'est jamais parfaitement dosé, et un saut peut partir un peu tard
    const o = { ph: best.o.ph.map(([d, n]) => [d, Math.max(3, Math.round(n * (1 + (rng() + rng() - 1) * 1.6 * lv.hand)))]), j: best.o.j < 0 ? -1 : best.o.j + Math.floor(rng() * lv.hand * 40) };
    B.opt = { ph: o.ph, j: o.j, a: best.a, boost: best.boost, t0: tick };
    B.lastScore = best.score; B.lastVerified = best.verified;
    B.code = S.code(phaseS(o, 0), o.j === 0, !!best.boost, best.a);
    return B.code;
  }
  return { LV, make, reset, decide };
});
