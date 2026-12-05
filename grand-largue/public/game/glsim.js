// ============================================================
// GRAND LARGUE — Simulation partagée (serveur, bots et navigateur)
// Le vent, la vitesse du bateau selon son allure, les manœuvres, les chocs et les portes.
// Repère, x vers l'est, z vers le sud, cap h tel que l'avant du bateau pointe vers (sin h, cos h).
// Le vent vient de la direction wf, c'est à dire du point (sin wf, cos wf), et souffle vers l'opposé.
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.GlSim = factory(); })(typeof self !== "undefined" ? self : this, function () {
  const TAU = Math.PI * 2, D2R = Math.PI / 180;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const wrapA = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
  const angDiff = (a, b) => wrapA(a - b);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

  // ---------- hasard reproductible ----------
  function hashSeed(s) { s = String(s); let h = 1779033703 ^ s.length; for (let i = 0; i < s.length; i++) { h = Math.imul(h ^ s.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); } h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return (h ^= h >>> 16) >>> 0; }
  function mulberry32(a) { return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // ---------- constantes du bateau ----------
  const BOAT = { R: 2.3, LEN: 6.6, NOGO: 38, CLOSE: 44, MAXTURN: 1.2, MINTURN: 0.62 };
  // vitesse de base selon la force du vent, en mètres par seconde au meilleur de la polaire
  const baseSpeed = (kn) => 3.6 + 0.56 * kn;
  // polaire, fraction de la vitesse de base selon l'angle au vent réel, en degrés
  const POL = [[0, 0], [30, 0], [38, 0.2], [42, 0.55], [45, 0.66], [50, 0.7], [55, 0.73], [60, 0.77], [75, 0.86], [90, 0.92], [110, 0.98], [130, 1], [150, 0.95], [165, 0.86], [180, 0.8]];
  function polar(twa) {
    twa = Math.abs(twa);
    for (let i = 1; i < POL.length; i++) if (twa <= POL[i][0]) { const a = POL[i - 1], b = POL[i]; return lerp(a[1], b[1], (twa - a[0]) / (b[0] - a[0])); }
    return POL[POL.length - 1][1];
  }
  // gain du spi selon l'angle, nul au près, plein au portant
  const spiGain = (twa) => (twa < 105 ? 0 : twa < 125 ? (twa - 105) / 20 * 0.3 : 0.3);
  // nom de l'allure, pour l'affichage
  function allure(twa) {
    twa = Math.abs(twa);
    if (twa < BOAT.NOGO) return "Face au vent";
    if (twa < 55) return "Au près";
    if (twa < 75) return "Bon plein";
    if (twa < 105) return "Travers";
    if (twa < 135) return "Largue";
    if (twa < 165) return "Grand largue";
    return "Vent arrière";
  }

  // ---------- le vent ----------
  // W = { seed, wf0, kn, shift, gusts:[{u,v,r,s,dv}], D, cx, cz, islands:[{x,z,r}] }
  function makeWind(seed, wf0, kn, shiftDeg, nGusts, cx, cz) {
    const r = mulberry32(hashSeed(seed + "|vent"));
    const D = 1500; const gusts = [];
    for (let i = 0; i < nGusts; i++) {
      const lull = r() < 0.27;
      gusts.push({ u: r() * D, v: r() * D, r: lull ? 45 + r() * 55 : 38 + r() * 62, s: lull ? -(0.22 + r() * 0.12) : 0.22 + r() * 0.24, dv: (r() - 0.5) * 9 * D2R, side: (r() - 0.5) * 0.6 });
    }
    return { seed: String(seed), wf0, kn, shift: shiftDeg * D2R, gusts, D, cx: cx || 0, cz: cz || 0, ph1: r() * TAU, ph2: r() * TAU, p1: 62 + r() * 30, p2: 27 + r() * 12, islands: [] };
  }
  // direction générale du vent à l'instant t, qui oscille doucement
  function windDir(W, t) { return W.wf0 + W.shift * (0.68 * Math.sin(TAU * t / W.p1 + W.ph1) + 0.32 * Math.sin(TAU * t / W.p2 + W.ph2)); }
  // position des risées à l'instant t, elles avancent avec le vent et reviennent de l'autre côté du domaine
  function gustCells(W, t, out) {
    out = out || [];
    const wf = W.wf0; const dx = -Math.sin(wf), dz = -Math.cos(wf); const px = dz, pz = -dx;
    const sp = 0.45 * baseSpeed(W.kn) + 1.5; const D = W.D;
    for (let i = 0; i < W.gusts.length; i++) {
      const g = W.gusts[i];
      let a = (g.u + sp * t) % D; if (a < 0) a += D; let b = (g.v + g.side * sp * t) % D; if (b < 0) b += D;
      a -= D / 2; b -= D / 2;
      const o = out[i] || (out[i] = { x: 0, z: 0, r: 0, s: 0, dv: 0 });
      o.x = W.cx + dx * a + px * b; o.z = W.cz + dz * a + pz * b;
      // les risées grossissent et faiblissent doucement au bord du domaine pour ne jamais apparaître d'un coup
      const edge = smooth(1 - Math.max(Math.abs(a), Math.abs(b)) / (D / 2)) ; const f = Math.min(1, edge * 3);
      o.r = g.r; o.s = g.s * f; o.dv = g.dv * f;
    }
    out.length = W.gusts.length;
    return out;
  }
  // vent en un point, renvoie { wf, kn, gust } où gust est la part de risée (positive) ou de molle (négative)
  function windAt(W, x, z, t, cells, boats, selfId) {
    let wf = windDir(W, t); let k = 0, dv = 0;
    const C = cells || gustCells(W, t);
    for (let i = 0; i < C.length; i++) {
      const g = C[i]; const ex = x - g.x, ez = z - g.z; const d2 = ex * ex + ez * ez; const r2 = g.r * g.r;
      if (d2 < r2) { const q = 1 - d2 / r2; const w = q * q; k += g.s * w; dv += g.dv * w; }
    }
    k = clamp(k, -0.38, 0.55); wf += dv;
    // dévent derrière les îles
    let shade = 0; const ddx = -Math.sin(wf), ddz = -Math.cos(wf);
    for (let i = 0; i < W.islands.length; i++) {
      const I = W.islands[i]; const ex = x - I.x, ez = z - I.z; const a = ex * ddx + ez * ddz; if (a <= 0) continue;
      const L = I.r * 5; if (a > L) continue; const b = Math.abs(ex * ddz - ez * ddx); const half = I.r * (0.9 + 0.7 * a / L); if (b > half) continue;
      shade = Math.max(shade, 0.5 * (1 - a / L) * smooth(1 - b / half));
    }
    // dévent derrière les autres bateaux
    if (boats) for (let i = 0; i < boats.length; i++) {
      const o = boats[i]; if (!o || o.id === selfId || o.done) continue;
      const ex = x - o.x, ez = z - o.z; const a = ex * ddx + ez * ddz; if (a < 1.5 || a > 48) continue;
      const half = 4.5 + a * 0.2; const b = Math.abs(ex * ddz - ez * ddx); if (b > half) continue;
      shade = Math.max(shade, 0.36 * (1 - a / 48) * smooth(1 - b / half));
    }
    return { wf, kn: W.kn * (1 + k) * (1 - shade), gust: k, shade };
  }

  // ---------- bateau ----------
  function newBoat(x, z, h) { return { x, z, h, v: 0, rud: 0, heel: 0, spi: 0, spiOn: false, broach: 0, stun: 0, auto: null, luff: 0, twa: 90, side: 1, kn: 0, gust: 0, shade: 0, bump: 0, irons: 0, hit: 0 }; }
  // une étape de simulation. inp = { steer -1..1, brake bool, spi bool (état voulu), tack bool (impulsion) }
  function step(B, inp, w, dt, fx) {
    inp = inp || {};
    const rel = angDiff(B.h, w.wf); const twa = Math.abs(rel) / D2R; B.twa = twa; B.side = rel >= 0 ? 1 : -1; B.kn = w.kn; B.gust = w.gust; B.shade = w.shade;
    // virement de bord ou empannage automatique, on vise la même allure de l'autre côté
    if (inp.tack && !B.auto && B.broach <= 0) {
      const tw = Math.max(twa, BOAT.CLOSE); B.auto = { h: wrapA(w.wf - B.side * tw * D2R), dir: twa > 100 ? B.side : -B.side };
    }
    let steer = clamp(inp.steer || 0, -1, 1);
    if (Math.abs(steer) > 0.15) B.auto = null;
    if (B.auto) {
      const d = angDiff(B.auto.h, B.h);
      if (Math.abs(d) < 0.04) B.auto = null;
      else steer = clamp(d * 3, -1, 1);
      // on force le passage par le bon côté, face au vent pour un virement, vent arrière pour un empannage
      if (B.auto && Math.abs(d) > 0.6) steer = B.auto.dir;
    }
    // départ au lof, le bateau part tout seul vers le vent
    if (B.broach > 0) { B.broach -= dt; steer = B.side > 0 ? -0.9 : 0.9; if (twa < 70) steer *= 0.2; }
    if (B.stun > 0) { B.stun -= dt; steer *= 0.3; }
    // barre progressive
    B.rud += clamp(steer - B.rud, -dt * 5, dt * 5);
    const turnMax = lerp(BOAT.MINTURN, BOAT.MAXTURN, clamp(B.v / 5, 0, 1));
    const rate = B.rud * turnMax;
    B.h = wrapA(B.h + rate * dt);
    // face au vent et presque arrêté, le vent repousse l'étrave sur un côté
    if (twa < BOAT.NOGO + 4 && B.v < 1.6 && Math.abs(B.rud) < 0.3) B.h = wrapA(B.h + (rel >= 0 ? 1 : -1) * 0.38 * dt);
    // spi, hissé ou affalé en un peu plus d'une seconde
    if (B.broach > 0) B.spiOn = false; else B.spiOn = !!inp.spi;
    B.spi = clamp(B.spi + (B.spiOn ? dt / 1.4 : -dt / 0.9), 0, 1);
    if (B.spi > 0.55 && B.broach <= 0) {
      if (twa < 88) startBroach(B, fx);
      else if (twa < 102) { B.luff += dt * (102 - twa) / 9 * (0.6 + w.kn / 25); if (B.luff > 1) startBroach(B, fx); }
      else B.luff = Math.max(0, B.luff - dt);
    } else B.luff = Math.max(0, B.luff - dt * 2);
    // vitesse visée selon l'allure
    let target = polar(twa) * baseSpeed(w.kn) * (1 + spiGain(twa) * B.spi);
    if (inp.brake) target *= 0.25;
    if (B.broach > 0) target *= 0.35;
    const k = target > B.v ? 0.45 : twa < BOAT.NOGO ? 0.5 : 0.6;
    B.v += (target - B.v) * (1 - Math.exp(-k * dt));
    // tourner freine, surtout fort
    B.v *= 1 - Math.abs(rate) * 0.11 * dt;
    if (B.v < 0) B.v = 0;
    B.irons = twa < BOAT.NOGO ? B.irons + dt : 0;
    // gîte, côté sous le vent, plus forte au près et dans les risées
    const heelT = (twa < BOAT.NOGO ? 0 : Math.sin(Math.min(twa, 100) * D2R) * clamp(w.kn / 18, 0.3, 1.3) * (twa > 120 ? 0.25 : 1) * 0.42) * B.side + (B.broach > 0 ? B.side * 0.5 : 0);
    B.heel += (heelT - B.heel) * (1 - Math.exp(-3 * dt));
    B.x += Math.sin(B.h) * B.v * dt; B.z += Math.cos(B.h) * B.v * dt;
    if (B.bump > 0) B.bump -= dt;
  }
  function startBroach(B, fx) { B.broach = 1.5; B.luff = 0; B.spiOn = false; B.v *= 0.55; if (fx) fx("broach"); }

  // ---------- chocs ----------
  // île décrite par un centre et des rayons répartis sur le tour
  function islandRadius(I, x, z) { const a = Math.atan2(x - I.x, z - I.z); let f = (a < 0 ? a + TAU : a) / TAU * I.rs.length; const i0 = Math.floor(f) % I.rs.length, i1 = (i0 + 1) % I.rs.length; f -= Math.floor(f); return lerp(I.rs[i0], I.rs[i1], f); }
  function collideIslands(B, islands, fx) {
    for (let i = 0; i < islands.length; i++) {
      const I = islands[i]; const ex = B.x - I.x, ez = B.z - I.z; const d = Math.hypot(ex, ez); if (d > I.rmax + BOAT.R + 1) continue;
      const R = islandRadius(I, B.x, B.z) + BOAT.R * 0.8; if (d >= R) continue;
      const nx = ex / (d || 1), nz = ez / (d || 1); B.x = I.x + nx * R; B.z = I.z + nz * R;
      const fwd = Math.sin(B.h) * nx + Math.cos(B.h) * nz;
      if (fwd < 0) { B.v *= 0.25; B.stun = Math.max(B.stun, 0.7); B.h = wrapA(B.h + (angDiff(Math.atan2(nx, nz), B.h) > 0 ? 0.5 : -0.5) * 0.4); if (fx && B.bump <= 0) { B.bump = 0.8; fx("ground"); } }
    }
  }
  function collideMarks(B, marks, fx) {
    for (let i = 0; i < marks.length; i++) {
      const m = marks[i]; const ex = B.x - m.x, ez = B.z - m.z; const d = Math.hypot(ex, ez); const R = BOAT.R + (m.r || 1.6);
      if (d >= R || d === 0) continue;
      B.x = m.x + ex / d * R; B.z = m.z + ez / d * R;
      if (B.bump <= 0 && Math.sin(B.h) * ex + Math.cos(B.h) * ez < 0) { B.v *= 0.7; B.bump = 0.5; if (fx) fx("mark"); }
    }
  }
  // repousse le bateau loin des autres, chacun gère son propre bateau
  function collideBoats(B, others, selfId, fx) {
    for (let i = 0; i < others.length; i++) {
      const o = others[i]; if (!o || o.id === selfId || o.done) continue; const ex = B.x - o.x, ez = B.z - o.z; const d = Math.hypot(ex, ez); const R = BOAT.R * 2;
      if (d >= R || d === 0) continue;
      const push = (R - d) * 0.6; B.x += ex / d * push; B.z += ez / d * push; B.v *= 0.92;
      if (fx && B.bump <= 0) { B.bump = 0.6; fx("boat"); }
    }
  }
  // limite du plan d'eau, une barrière douce
  function keepIn(B, cx, cz, R) { const ex = B.x - cx, ez = B.z - cz; const d = Math.hypot(ex, ez); if (d > R) { B.x = cx + ex / d * R; B.z = cz + ez / d * R; B.v *= 0.97; return true; } return false; }

  // ---------- lignes et portes ----------
  // franchissement du segment a b entre deux positions, dans le sens donné par la normale n (n·déplacement > 0)
  function crossed(L, x0, z0, x1, z1) {
    const ax = L.a.x, az = L.a.z, bx = L.b.x, bz = L.b.z;
    const d1 = (bx - ax) * (z0 - az) - (bz - az) * (x0 - ax); const d2 = (bx - ax) * (z1 - az) - (bz - az) * (x1 - ax);
    if ((d1 > 0) === (d2 > 0) || d1 === d2) return 0;
    const e1 = (x1 - x0) * (az - z0) - (z1 - z0) * (ax - x0); const e2 = (x1 - x0) * (bz - z0) - (z1 - z0) * (bx - x0);
    if ((e1 > 0) === (e2 > 0)) return 0;
    const dot = (x1 - x0) * L.nx + (z1 - z0) * L.nz;
    return dot > 0 ? 1 : -1;
  }
  // côté de la ligne, positif du côté où l'on va
  const sideOf = (L, x, z) => (x - (L.a.x + L.b.x) / 2) * L.nx + (z - (L.a.z + L.b.z) / 2) * L.nz;
  // progression pour le classement, plus c'est grand mieux c'est
  function progress(C, leg, x, z) {
    if (leg >= C.legs.length) return 1e9;
    const L = C.legs[leg]; const mx = (L.a.x + L.b.x) / 2, mz = (L.a.z + L.b.z) / 2;
    return leg * 1e5 - Math.hypot(x - mx, z - mz);
  }

  // vagues, la même formule que le dessin de la mer, pour faire tanguer les bateaux
  const WAVES = [[0.26, 34, 0.0, 1.0], [0.16, 19, 0.9, 1.0], [0.08, 11, 2.1, 1.0], [0.05, 6.5, -1.2, 1.0]];
  function waveH(x, z, t, wf, amp) {
    let y = 0;
    for (let i = 0; i < WAVES.length; i++) {
      const w = WAVES[i]; const a = wf + Math.PI + w[2] * 0.35; const kx = Math.sin(a), kz = Math.cos(a); const k = TAU / w[1]; const c = Math.sqrt(9.8 / k);
      y += w[0] * amp * Math.sin(k * (kx * x + kz * z) - k * c * t + i * 1.7);
    }
    return y;
  }

  return { TAU, D2R, clamp, wrapA, angDiff, lerp, smooth, hashSeed, mulberry32, BOAT, baseSpeed, polar, spiGain, allure, makeWind, windDir, gustCells, windAt, newBoat, step, collideIslands, collideMarks, collideBoats, keepIn, islandRadius, crossed, sideOf, progress, WAVES, waveH };
});
