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
    V0: 36,          // vitesse automatique, jamais en dessous (180 km/h affichés)
    VA: 46,          // vitesse maximale en accélérant, la même pour tout le monde (230 km/h affichés)
    VB: 60,          // vitesse en boost (300 km/h affichés)
    KMH: 5,          // facteur d'affichage, unités par seconde vers kilomètres par heure
    UP: 17,          // rapidité de l'accélération, en unités par seconde carrée
    DOWN: 20,        // rapidité du retour à la vitesse automatique
    W0: 3.0,         // vitesse de rotation maximale au sol, en radians par seconde
    ACC: 10,        // rapidité avec laquelle le guidon s'engage
    RET: 22,         // rapidité avec laquelle il revient
    AIRK: 0.3,       // part du contrôle gardée en l'air
    G: 30,           // gravité
    JV: 12,        // vitesse de saut
    JCD: 2.8,        // délai entre deux sauts, en secondes
    BDUR: 1.6,       // durée du turbo, en secondes
    GHT: 3, SHT: 6,  // durée du fantôme et du bouclier, en secondes
    STEP: 0.35,      // marche que la moto franchit sans sauter
    TH: 0.9,         // hauteur de la traînée, basse pour qu'un saut un peu tardif passe encore (c'était 1,5)
    EVERY: 3,        // un point de traînée tous les trois pas
    SELF: 0.6,       // une traînée devient mortelle pour son propriétaire après ce délai, en secondes
    GRACE: 1,        // une traînée adverse est mortelle dès ce nombre de pas, la tête de chaque traînée est de plus mortelle en continu
    STUCK: 5,        // secondes avant l'explosion contre un mur
    RC: 0.78,        // distance de contact entre la moto et une traînée
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  // l'arène se resserre. La part de l'arène encore ouverte ne dépend que du pas, donc tout le monde la calcule pareil.
  // Le calendrier vient de la manche, opt.zs est le nombre de pas de jeu avant le début du resserrement, opt.zd sa durée en pas, opt.zm la part qui reste à la fin.
  // Sans calendrier on retrouve l'ancien réglage, quarante secondes puis trente secondes jusqu'à 0,28.
  const ZN = { START: 2400, DUR: 1800, MIN: 0.28 };
  function zoneAt(opt, tick) {
    if (!opt || !opt.shrink || !(opt.go >= 0)) return 1;
    const zs = opt.zs >= 0 ? opt.zs : ZN.START, zd = opt.zd > 0 ? opt.zd : ZN.DUR, zm = opt.zm > 0 ? opt.zm : ZN.MIN;
    const t = tick - opt.go - zs; if (t <= 0) return 1;
    return Math.max(zm, 1 - (1 - zm) * t / zd);
  }

  // état d'une moto, tout ce qui fait avancer la physique
  // gh, secondes de fantôme restantes, sh, secondes de bouclier restantes, it, le bonus gardé en réserve (0 rien, 1 turbo, 2 fantôme, 3 bouclier). Ils font partie de l'état envoyé, donc le navigateur les rejoue comme le serveur.
  const FIELDS = ["x", "z", "y", "vy", "vyg", "h", "w", "sp", "jcd", "bcd", "bst", "stuck", "jn", "gh", "sh", "it"];
  function newBike(x, z, h, v0) { return { x, z, y: 0, vy: 0, vyg: 0, h, w: 0, sp: v0 || P.V0, air: false, jcd: 0, bcd: 0, bst: 0, stuck: 0, jn: 0, gh: 0, sh: 0, it: 0, alive: true }; }
  function copyBike(a, b) { for (let i = 0; i < FIELDS.length; i++) b[FIELDS[i]] = a[FIELDS[i]]; b.air = a.air; b.alive = a.alive; return b; }
  function cloneBike(a) { return copyBike(a, {}); }
  // format compact pour le réseau
  function packBike(b) { const o = []; for (let i = 0; i < FIELDS.length; i++) o.push(Math.round(b[FIELDS[i]] * 10000) / 10000); o.push((b.air ? 1 : 0) | (b.alive ? 2 : 0)); return o; }
  function unpackBike(a, b) { b = b || {}; for (let i = 0; i < FIELDS.length; i++) b[FIELDS[i]] = a[i]; const f = a[FIELDS.length]; b.air = !!(f & 1); b.alive = !!(f & 2); return b; }

  // entrée d'un pas, un entier. bits 0 et 1 pour la direction (0 gauche, 1 tout droit, 2 droite), bit 2 saut, bit 3 bonus déclenché, bit 4 accélération tenue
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
  function resolve(ar, b, zone) {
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
    const zf = zone === undefined ? 1 : zone; const mx = ar.hx * zf - R, mz = ar.hz * zf - R;
    if (b.x > mx) { b.x = mx; hit = true; } else if (b.x < -mx) { b.x = -mx; hit = true; }
    if (b.z > mz) { b.z = mz; hit = true; } else if (b.z < -mz) { b.z = -mz; hit = true; }
    return hit;
  }

  // un pas de simulation pour une moto. opt.jumps le nombre de sauts permis par manche, moins un pour illimité. Retourne un point de traînée ou null.
  function stepBike(b, inp, ar, tick, opt) {
    if (!b.alive) return null;
    if (b.jcd > 0) b.jcd = Math.max(0, b.jcd - DT);
    // la touche des bonus déclenche celui qui est en réserve
    if (inp.b && b.it > 0) { if (b.it === 1) b.bst = P.BDUR; else if (b.it === 2) b.gh = P.GHT; else b.sh = P.SHT; b.it = 0; }
    const boosting = b.bst > 0; if (boosting) b.bst = Math.max(0, b.bst - DT);
    if (b.gh > 0) b.gh = Math.max(0, b.gh - DT);
    if (b.sh > 0) b.sh = Math.max(0, b.sh - DT);
    // vm, le réglage de vitesse de base de la manche, porté par l'arène. Toutes les vitesses suivent, la rotation un peu moins pour que la moto reste pilotable.
    const vm = ar.vm || 1, V0 = P.V0 * vm;
    const target = boosting ? P.VB * vm : inp.a ? P.VA * vm : V0;
    b.sp += clamp(target - b.sp, -P.DOWN * DT, (boosting ? 60 * vm : P.UP) * DT);
    // direction, progressive, avec de l'inertie
    const wmax = P.W0 * (vm === 1 ? 1 : Math.sqrt(vm)) * Math.pow(V0 / Math.max(b.sp, V0), 0.7) * (b.air ? P.AIRK : 1);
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
    resolve(ar, b, zoneAt(opt, tick));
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
    this.life = Math.round(lifeSec * TICKRATE); this.grid = new Map(); this.last = []; this.head = []; this.ghost = []; this.n = 0;
    this.team = null;  // équipe de chaque propriétaire. On ne touche jamais une traînée de sa propre équipe, la sienne comprise, puisqu'elles ont la même couleur
    this.see = -1;     // pour un pilote automatique, dernier pas qu'il a eu le temps de voir. Les traînées adverses plus récentes n'existent pas encore pour lui
  }
  Trails.prototype.cellKey = function (cx, cz) { return (cx + 512) * 1024 + (cz + 512); };
  // ajoute un point pour un propriétaire. Un segment relie ce point au précédent du même propriétaire.
  Trails.prototype.add = function (owner, pt) {
    const prev = this.last[owner]; this.last[owner] = pt;
    if (!prev) return;
    const seg = { o: owner, x0: prev.x, z0: prev.z, y0: prev.y, x1: pt.x, z1: pt.z, y1: pt.y, t0: prev.tk, t1: pt.tk };
    const c0x = Math.floor(Math.min(seg.x0, seg.x1) / CELL), c1x = Math.floor(Math.max(seg.x0, seg.x1) / CELL);
    const c0z = Math.floor(Math.min(seg.z0, seg.z1) / CELL), c1z = Math.floor(Math.max(seg.z0, seg.z1) / CELL);
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) { const k = this.cellKey(cx, cz); let a = this.grid.get(k); if (!a) { a = []; this.grid.set(k, a); } a.push(seg); }
    this.n++;
  };
  // une moto qui meurt ou qui repart ne relie plus ses points
  Trails.prototype.cut = function (owner) { this.last[owner] = null; this.head[owner] = null; this.ghost[owner] = null; };
  Trails.prototype.clear = function () { this.grid.clear(); this.last = []; this.head = []; this.ghost = []; this.n = 0; };
  // la tête d'une traînée, du dernier point posé jusqu'à la moto, mortelle sans attendre le point suivant
  Trails.prototype.setHead = function (owner, b) { const h = this.head[owner]; if (h) { h.x = b.x; h.z = b.z; h.y = b.y; } else this.head[owner] = { x: b.x, z: b.z, y: b.y }; };
  // la suite connue de la traînée, déjà décidée par les touches reçues. Une liste de points {x, z, y} qui part du dernier point posé.
  Trails.prototype.setGhost = function (owner, pts) { this.ghost[owner] = pts && pts.length > 1 ? pts : null; };
  function segDist(ax, az, bx, bz, cx, cz) {
    const dx = bx - ax, dz = bz - az; const l2 = dx * dx + dz * dz; let u = l2 > 0 ? ((cx - ax) * dx + (cz - az) * dz) / l2 : 0; u = clamp(u, 0, 1);
    const px = ax + dx * u, pz = az + dz * u; return { d: Math.hypot(cx - px, cz - pz), u };
  }
  function cross(ax, az, bx, bz, cx, cz, dx, dz) {
    const d1 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax), d2 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
    const d3 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx), d4 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
    return d1 * d2 < 0 && d3 * d4 < 0;
  }
  // un segment entre deux points {x, z, y}, touché par la moto b passée de (px, pz) à (b.x, b.z)
  function segTest(out, o, A, C, px, pz, b) {
    const x = b.x, z = b.z;
    if ((A.x < C.x ? C.x : A.x) < (px < x ? px : x) - 1.2 || (A.x < C.x ? A.x : C.x) > (px < x ? x : px) + 1.2 || (A.z < C.z ? C.z : A.z) < (pz < z ? pz : z) - 1.2 || (A.z < C.z ? A.z : C.z) > (pz < z ? z : pz) + 1.2) return false;
    const r = segDist(A.x, A.z, C.x, C.z, x, z); let near = r.d < P.RC;
    if (!near && cross(px, pz, x, z, A.x, A.z, C.x, C.z)) near = true; if (!near) return false;
    const sy = A.y + (C.y - A.y) * r.u; if (!(b.y < sy + P.TH && b.y + P.H > sy)) return false;
    out.o = o; out.x0 = A.x; out.z0 = A.z; out.y0 = A.y; out.x1 = C.x; out.z1 = C.z; out.y1 = C.y; return true;
  }
  // la moto de propriétaire id, passée de (px, pz) à (b.x, b.z) à la hauteur b.y, touche-t-elle une traînée au pas tick ?
  Trails.prototype.hit = function (id, px, pz, b, tick, noGhost) {
    if (b.gh > 0) return null; // fantôme, les traînées ne touchent pas
    const x = b.x, z = b.z;
    const c0x = Math.floor((Math.min(px, x) - 1.2) / CELL), c1x = Math.floor((Math.max(px, x) + 1.2) / CELL);
    const c0z = Math.floor((Math.min(pz, z) - 1.2) / CELL), c1z = Math.floor((Math.max(pz, z) + 1.2) / CELL);
    const selfT = Math.round(P.SELF * TICKRATE); const tm = this.team, mt = tm ? tm[id] : -1, see = this.see;
    for (let cx = c0x; cx <= c1x; cx++) for (let cz = c0z; cz <= c1z; cz++) {
      const a = this.grid.get(this.cellKey(cx, cz)); if (!a) continue;
      for (let i = a.length - 1; i >= 0; i--) {
        const s = a[i];
        if (tick - s.t1 > this.life) { a.splice(i, 1); continue; }
        if (mt >= 0 && tm[s.o] === mt) continue;
        if (see >= 0 && s.o !== id && s.t1 > see) continue;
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
    // têtes des traînées des autres, et leur suite connue quand elle existe
    if (see >= 0) return null;
    const pending = noGhost ? null : this.ghost; const hs = this._hs || (this._hs = { o: 0, x0: 0, z0: 0, y0: 0, x1: 0, z1: 0, y1: 0 });
    for (let o = 0; o < this.last.length; o++) {
      const ln = this.last[o]; if (o === id || !ln || (mt >= 0 && tm[o] === mt)) continue;
      const g = pending && pending[o];
      if (g) { for (let i = 1; i < g.length; i++) { if (segTest(hs, o, g[i - 1], g[i], px, pz, b)) return hs; } continue; }
      const h = this.head[o]; if (h && segTest(hs, o, ln, h, px, pz, b)) return hs;
    }
    return null;
  };

  return { TICKRATE, DT, P, ZN, zoneAt, FIELDS, newBike, copyBike, cloneBike, packBike, unpackBike, code, decode, groundAt, resolve, stepBike, Trails, clamp };
});
