// ============================================================
// DEADLIGHT — Physique partagée. Le serveur et les navigateurs exécutent exactement ce code.
// Un pas dure un soixantième de seconde. Tout est déterministe, sans hasard et sans horloge.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./dlarenas.js"));
  else root.DLSim = factory(root.DLArenas);
})(typeof window !== "undefined" ? window : globalThis, function (Ar) {
  const TICKRATE = 60, DT = 1 / 60;
  const P = {
    R: 0.5,          // rayon de la moto
    H: 1.2,          // hauteur de la moto et du pilote
    V0: 22,          // vitesse automatique, jamais en dessous (110 km/h affichés)
    VA: 30,          // vitesse maximale en accélérant, la même pour tout le monde (150 km/h affichés)
    VB: 38,          // vitesse en boost (190 km/h affichés)
    KMH: 5,          // facteur d'affichage, unités par seconde vers kilomètres par heure
    UP: 11,          // rapidité de l'accélération, en unités par seconde carrée
    DOWN: 13,        // rapidité du retour à la vitesse automatique
    W0: 2.2,         // vitesse de rotation maximale au sol, en radians par seconde
    ACC: 7.5,        // rapidité avec laquelle le guidon s'engage
    RET: 16,         // rapidité avec laquelle il revient
    AIRK: 0.3,       // part du contrôle gardée en l'air
    G: 30,           // gravité
    JV: 12,        // vitesse de saut
    JCD: 2.8,        // délai entre deux sauts, en secondes
    BDUR: 1.0, BCD: 9, // boost, durée et recharge
    STEP: 0.35,      // marche que la moto franchit sans sauter
    TH: 1.5,         // hauteur de la traînée
    EVERY: 3,        // un point de traînée tous les trois pas
    SELF: 0.6,       // une traînée devient mortelle pour son propriétaire après ce délai, en secondes
    GRACE: 4,        // une traînée adverse est mortelle après ce nombre de pas
    STUCK: 5,        // secondes avant l'explosion contre un mur
    RC: 0.78,        // distance de contact entre la moto et une traînée
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // état d'une moto, tout ce qui fait avancer la physique
  const FIELDS = ["x", "z", "y", "vy", "vyg", "h", "w", "sp", "jcd", "bcd", "bst", "stuck", "jn"];
  function newBike(x, z, h) { return { x, z, y: 0, vy: 0, vyg: 0, h, w: 0, sp: P.V0, air: false, jcd: 0, bcd: 0, bst: 0, stuck: 0, jn: 0, alive: true }; }
  function copyBike(a, b) { for (let i = 0; i < FIELDS.length; i++) b[FIELDS[i]] = a[FIELDS[i]]; b.air = a.air; b.alive = a.alive; return b; }
  function cloneBike(a) { return copyBike(a, {}); }
  // format compact pour le réseau
  function packBike(b) { const o = []; for (let i = 0; i < FIELDS.length; i++) o.push(Math.round(b[FIELDS[i]] * 10000) / 10000); o.push((b.air ? 1 : 0) | (b.alive ? 2 : 0)); return o; }
  function unpackBike(a, b) { b = b || {}; for (let i = 0; i < FIELDS.length; i++) b[FIELDS[i]] = a[i]; const f = a[FIELDS.length]; b.air = !!(f & 1); b.alive = !!(f & 2); return b; }

  // entrée d'un pas, un entier. bits 0 et 1 pour la direction (0 gauche, 1 tout droit, 2 droite), bit 2 saut, bit 3 boost, bit 4 accélération tenue
  const code = (s, j, b, a) => (s + 1) | (j ? 4 : 0) | (b ? 8 : 0) | (a ? 16 : 0);
  const decode = (c) => ({ s: (c & 3) - 1, j: !!(c & 4), b: !!(c & 8), a: !!(c & 16) });

  // hauteur du sol sous un point, parmi les surfaces que la moto peut atteindre depuis sa hauteur
  function groundAt(ar, x, z, y) {
    let g = 0; const S = ar.surfaces;
    for (let i = 0; i < S.length; i++) {
      const s = S[i];
      if (Math.abs(x - s.x) > s.w / 2 || Math.abs(z - s.z) > s.d / 2) continue;
      const h = Ar.surfH(s, x, z);
      if (h <= y + P.STEP + 0.02 && h > g) g = h;
    }
    return g;
  }
  // pousse la moto hors des surfaces qui la bloquent. Retourne vrai si elle a touché quelque chose.
  function resolve(ar, b) {
    let hit = false; const S = ar.surfaces; const R = P.R;
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < S.length; i++) {
        const s = S[i];
        const hw = s.w / 2, hd = s.d / 2;
        if (Math.abs(b.x - s.x) > hw + R || Math.abs(b.z - s.z) > hd + R) continue;
        // hauteur de la surface au point le plus proche de la moto
        const cx = clamp(b.x, s.x - hw, s.x + hw), cz = clamp(b.z, s.z - hd, s.z + hd);
        const top = Ar.surfH(s, cx, cz);
        if (b.y >= top - P.STEP || b.y + P.H <= s.bot) continue;
        const dx = b.x - cx, dz = b.z - cz; const d2 = dx * dx + dz * dz;
        if (d2 >= R * R && !(dx === 0 && dz === 0)) continue;
        hit = true;
        if (dx === 0 && dz === 0) {
          const px = hw - Math.abs(b.x - s.x) + R, pz = hd - Math.abs(b.z - s.z) + R;
          if (px < pz) b.x += (b.x >= s.x ? 1 : -1) * px; else b.z += (b.z >= s.z ? 1 : -1) * pz;
        } else { const d = Math.sqrt(d2); const k = (R - d) / d; b.x += dx * k; b.z += dz * k; }
      }
    }
    // les bords de l'arène
    const mx = ar.hx - R, mz = ar.hz - R;
    if (b.x > mx) { b.x = mx; hit = true; } else if (b.x < -mx) { b.x = -mx; hit = true; }
    if (b.z > mz) { b.z = mz; hit = true; } else if (b.z < -mz) { b.z = -mz; hit = true; }
    return hit;
  }

  // un pas de simulation pour une moto. opt.boost dit si le boost est permis, opt.jumps le nombre de sauts permis par manche, moins un pour illimité. Retourne un point de traînée ou null.
  function stepBike(b, inp, ar, tick, opt) {
    if (!b.alive) return null;
    if (b.jcd > 0) b.jcd = Math.max(0, b.jcd - DT);
    if (b.bcd > 0) b.bcd = Math.max(0, b.bcd - DT);
    if (inp.b && opt && opt.boost && b.bcd <= 0 && b.bst <= 0 && !b.air) { b.bst = P.BDUR; b.bcd = P.BCD; }
    const boosting = b.bst > 0; if (boosting) b.bst = Math.max(0, b.bst - DT);
    const target = boosting ? P.VB : inp.a ? P.VA : P.V0;
    b.sp += clamp(target - b.sp, -P.DOWN * DT, (boosting ? 36 : P.UP) * DT);
    // direction, progressive, avec de l'inertie
    const wmax = P.W0 * Math.pow(P.V0 / Math.max(b.sp, P.V0), 0.7) * (b.air ? P.AIRK : 1);
    const tw = inp.s * wmax;
    const same = tw !== 0 && (tw > 0) === (b.w > 0) && Math.abs(tw) > Math.abs(b.w);
    const rate = (same || b.w === 0 ? P.ACC : P.RET) * DT;
    if (b.w < tw) b.w = Math.min(tw, b.w + rate); else if (b.w > tw) b.w = Math.max(tw, b.w - rate);
    b.h += b.w * DT;
    // saut
    if (inp.j && !b.air && b.jcd <= 0 && (!opt || !(opt.jumps >= 0) || b.jn < opt.jumps)) { b.jn++; b.air = true; b.vy = P.JV + Math.max(0, b.vyg); b.jcd = P.JCD; b.y += 0.001; }
    // déplacement
    const x0 = b.x, z0 = b.z;
    b.x += Math.cos(b.h) * b.sp * DT; b.z += Math.sin(b.h) * b.sp * DT;
    resolve(ar, b);
    // vertical
    const gnd = groundAt(ar, b.x, b.z, b.y);
    if (!b.air) {
      if (gnd >= b.y - 0.62) { const y0 = b.y; b.y = gnd; b.vyg = clamp((gnd - y0) / DT, -30, 30); b.vy = 0; }
      else { b.air = true; b.vy = Math.max(0, b.vyg); }
    }
    if (b.air) {
      b.vy -= P.G * DT; b.y += b.vy * DT;
      if (b.vy <= 0 && b.y <= gnd) { b.y = gnd; b.air = false; b.vy = 0; b.vyg = 0; }
    }
    // bloquée contre un mur
    const mv = Math.hypot(b.x - x0, b.z - z0), ex = b.sp * DT;
    if (!b.air && mv < ex * 0.45) b.stuck += DT; else b.stuck = Math.max(0, b.stuck - 2 * DT);
    if (tick % P.EVERY === 0) return { x: b.x, z: b.z, y: b.y, tk: tick };
    return null;
  }

  // ---------- les traînées ----------
  const CELL = 6;
  function Trails(lifeSec) {
    this.life = Math.round(lifeSec * TICKRATE); this.grid = new Map(); this.last = new Map(); this.n = 0;
  }
  Trails.prototype.cellKey = function (cx, cz) { return (cx + 512) * 1024 + (cz + 512); };
  // ajoute un point pour un propriétaire. Un segment relie ce point au précédent du même propriétaire.
  Trails.prototype.add = function (owner, pt) {
    const prev = this.last.get(owner); this.last.set(owner, pt);
    if (!prev) return;
    const seg = { o: owner, x0: prev.x, z0: prev.z, y0: prev.y, x1: pt.x, z1: pt.z, y1: pt.y, t0: prev.tk, t1: pt.tk };
    const c0x = Math.floor(Math.min(seg.x0, seg.x1) / CELL), c1x = Math.floor(Math.max(seg.x0, seg.x1) / CELL);
    const c0z = Math.floor(Math.min(seg.z0, seg.z1) / CELL), c1z = Math.floor(Math.max(seg.z0, seg.z1) / CELL);
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) { const k = this.cellKey(cx, cz); let a = this.grid.get(k); if (!a) { a = []; this.grid.set(k, a); } a.push(seg); }
    this.n++;
  };
  // une moto qui meurt ou qui repart ne relie plus ses points
  Trails.prototype.cut = function (owner) { this.last.delete(owner); };
  Trails.prototype.clear = function () { this.grid.clear(); this.last.clear(); this.n = 0; };
  function segDist(ax, az, bx, bz, cx, cz) {
    const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz; let u = l2 > 0 ? ((cx - ax) * dx + (cz - az) * dz) / l2 : 0; u = clamp(u, 0, 1);
    const px = ax + dx * u, pz = az + dz * u; return { d: Math.hypot(cx - px, cz - pz), u };
  }
  function cross(ax, az, bx, bz, cx, cz, dx, dz) {
    const d1 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax), d2 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
    const d3 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx), d4 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
    return d1 * d2 < 0 && d3 * d4 < 0;
  }
  // la moto de propriétaire id, passée de (px, pz) à (b.x, b.z) à la hauteur b.y, touche-t-elle une traînée au pas tick ?
  Trails.prototype.hit = function (id, px, pz, b, tick) {
    const x = b.x, z = b.z;
    const c0x = Math.floor((Math.min(px, x) - 1.2) / CELL), c1x = Math.floor((Math.max(px, x) + 1.2) / CELL);
    const c0z = Math.floor((Math.min(pz, z) - 1.2) / CELL), c1z = Math.floor((Math.max(pz, z) + 1.2) / CELL);
    const selfT = Math.round(P.SELF * TICKRATE);
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) {
      const a = this.grid.get(this.cellKey(cx, cz)); if (!a) continue;
      for (let i = a.length - 1; i >= 0; i--) {
        const s = a[i];
        if (tick - s.t1 > this.life) { a.splice(i, 1); continue; }
        const age = tick - s.t1;
        if (s.o === id ? age < selfT : age < P.GRACE) continue;
        const r = segDist(s.x0, s.z0, s.x1, s.z1, x, z);
        let near = r.d < P.RC;
        if (!near && cross(px, pz, x, z, s.x0, s.z0, s.x1, s.z1)) near = true;
        if (!near) continue;
        const sy = s.y0 + (s.y1 - s.y0) * r.u;
        if (b.y < sy + P.TH && b.y + P.H > sy) return s;
      }
    }
    return null;
  };

  return { TICKRATE, DT, P, FIELDS, newBike, copyBike, cloneBike, packBike, unpackBike, code, decode, groundAt, resolve, stepBike, Trails, clamp };
});
