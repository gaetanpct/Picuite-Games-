// ============================================================
// ZOOMALOU — Circuits du mode course (partagé serveur et client)
// Un circuit est un ruban en 3D assemblé bloc par bloc au hasard. Tous les 2 m, un point, une direction T, un dessus U,
// une demi-largeur w et une courbure de travers c (0 route plate, 1/R tuyau de rayon R).
// La route existe dans toutes les positions, à plat, sur un mur, à l'envers. La pesanteur agit partout, c'est l'élan qui tient la voiture.
// Les fonctions lues par la physique n'emploient que des opérations exactes, donc le serveur et chaque navigateur trouvent le même résultat.
// ============================================================
(function (root, factory) {
  if (typeof module !== "undefined" && module.exports) module.exports = factory(require("./track.js"));
  else root.ZoomPiste = factory(root.ZoomTrack);
})(typeof window !== "undefined" ? window : globalThis, function (Track) {
  const STEP = Track.STEP, FLAG = Track.FLAG, SURF = Track.SURF;
  const PI = Math.PI, D = PI / 180;
  // pesanteur de chaque décor en m/s2. Elle est plus forte que la vraie, pour que la voiture pèse et que les sauts restent nerveux
  const GRAV = { megapole: 15.5, volcan: 15.5, foraine: 15.5, usine: 15.5, neon: 11.5, abysses: 10 };
  const DF = 0.0024; // appui aérodynamique, plus la voiture va vite plus elle colle à la route
  const WEAK = { vmax: 47, acc: 19 }; // la voiture la plus lente, qui doit pouvoir passer partout
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const sm = (t) => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  // montée douce, plateau, descente douce
  const trap = (s, L, e) => (s < e ? sm(s / e) : s > L - e ? sm((L - s) / e) : 1);

  // ---------- calcul exact ----------
  function dsin(x) {
    x -= 6.283185307179586 * Math.floor(x / 6.283185307179586 + 0.5); if (x > 1.5707963267948966) x = 3.141592653589793 - x; else if (x < -1.5707963267948966) x = -3.141592653589793 - x;
    const q = x * x; return x * (1 + q * (-0.16666666666666666 + q * (0.008333333333333333 + q * (-0.0001984126984126984 + q * (0.0000027557319223985893 - q * 0.000000025052108385441720)))));
  }
  const dcos = (x) => dsin(x + 1.5707963267948966);
  function datan2(y, x) {
    const ax = Math.abs(x), ay = Math.abs(y), mx = ax > ay ? ax : ay, mn = ax > ay ? ay : ax; if (mx === 0) return 0; const a = mn / mx, s = a * a;
    let r = ((((((-0.0040540580 * s + 0.0218612288) * s - 0.0559098861) * s + 0.0964200441) * s - 0.1390853351) * s + 0.1994653599) * s - 0.3332985605) * s * a + a * 0.9999993329;
    if (ay > ax) r = 1.5707963267948966 - r; if (x < 0) r = 3.141592653589793 - r; return y < 0 ? -r : r;
  }

  // ---------- fabrication ----------
  // point de départ d'un bloc. x y z, cap h, demi-largeur w. Un bloc commence et finit toujours à plat
  const V = (x, y, z) => [x, y, z];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const nrm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const DS = 0.5;
  // bloc courant, décrit par sa courbure en plan k(s), sa pente p(s) en radians, son inclinaison b(s) (positive vers la gauche)
  function ground(S, L, o) {
    L = Math.max(2, Math.round(L / STEP) * STEP); const N = Math.round(L / DS); const pts = []; let x = S.x, y = S.y, z = S.z, h = S.h; const w1 = o.w == null ? S.w : o.w, wl = Math.min(L, o.wl || 26);
    for (let i = 0; i < N; i++) {
      const sm0 = (i + 0.5) * DS, s = (i + 1) * DS; const pm = o.p ? o.p(sm0, L) : 0; const hk = o.k ? o.k(sm0, L) : 0; const hm = h + hk * DS / 2;
      x += Math.sin(hm) * Math.cos(pm) * DS; z += Math.cos(hm) * Math.cos(pm) * DS; y += Math.sin(pm) * DS; h += hk * DS;
      const p = o.p ? o.p(s, L) : 0, b = o.b ? o.b(s, L) : 0; const T = V(Math.sin(h) * Math.cos(p), Math.sin(p), Math.cos(h) * Math.cos(p)); const R0 = V(-Math.cos(h), 0, Math.sin(h)); const U0 = cross(R0, T);
      const cb = Math.cos(b), sb = Math.sin(b); const U = V(U0[0] * cb - R0[0] * sb, U0[1] * cb - R0[1] * sb, U0[2] * cb - R0[2] * sb);
      const w = o.wf ? o.wf(s, L, S.w) : S.w + (w1 - S.w) * sm(s / wl); pts.push({ x, y, z, T, U, w, c: o.c ? o.c(s, L) : 0, f: o.f ? o.f(s, L) : 0, sf: o.sf ? o.sf(s, L) : 0, vw: o.vw ? o.vw(s, L) : 0 });
    }
    return { pts, end: { x, y, z, h, w: pts[N - 1].w } };
  }
  // suite de points quelconque avec un dessus souhaité, remise au pas de la route
  function fromCurve(S, P, hEnd, wEnd) {
    const n = P.length; const acc = [0]; for (let i = 1; i < n; i++) acc.push(acc[i - 1] + Math.hypot(P[i].x - P[i - 1].x, P[i].y - P[i - 1].y, P[i].z - P[i - 1].z));
    const L0 = acc[n - 1], M = Math.max(4, Math.round(L0 / STEP) * STEP / DS); const pts = []; let q = 0;
    for (let i = 1; i <= M; i++) { const t = L0 * i / M; while (q < n - 2 && acc[q + 1] < t) q++; const u = clamp((t - acc[q]) / Math.max(1e-9, acc[q + 1] - acc[q]), 0, 1), a = P[q], b = P[q + 1]; const L = (k) => a[k] + (b[k] - a[k]) * u;
      pts.push({ x: L("x"), y: L("y"), z: L("z"), T: nrm([L("tx"), L("ty"), L("tz")]), U: [L("ux"), L("uy"), L("uz")], w: L("w"), c: 0, f: a.f || 0, sf: 0, vw: 0 }); }
    pts.forEach((p) => { const d = dot(p.U, p.T); p.U = nrm([p.U[0] - d * p.T[0], p.U[1] - d * p.T[1], p.U[2] - d * p.T[2]]); });
    const e = P[n - 1]; return { pts, end: { x: e.x, y: e.y, z: e.z, h: hEnd, w: wEnd } };
  }
  const tangents = (P) => { const n = P.length; for (let i = 0; i < n; i++) { const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)]; const t = nrm([b.x - a.x, b.y - a.y, b.z - a.z]); P[i].tx = t[0]; P[i].ty = t[1]; P[i].tz = t[2]; } };

  // looping en goutte d'eau, plus serré en haut qu'en bas, avec la sortie décalée sur le côté. R est le rayon au sommet
  function mkLoop(S, R, w, side, turns) {
    const kt = 1 / R, kb = 1 / (R * 1.75); turns = turns || 1; const P = []; let L = 2 * PI / ((kt + kb) / 2) + 10; const kf = (s, L) => (kb + (kt - kb) * Math.pow(Math.sin(PI * s / L), 2)) * trap(s, L, 9);
    // la somme des virages doit faire un tour complet
    let q = 1; { let a = 0; for (let s = 0.05; s < L; s += 0.1) a += kf(s, L) * 0.1; q = 2 * PI / a; }
    const F = V(Math.sin(S.h), 0, Math.cos(S.h)), Ri = V(-Math.cos(S.h), 0, Math.sin(S.h)); const off = (2 * w + 3) * side; let f = 0, y = 0, a = 0; const ds = 0.1; const NT = Math.round(L / ds) * turns;
    for (let i = 0; i <= NT; i++) {
      const s = i * ds, sl = s % L; const g = off * turns * sm(s / (L * turns)); const ww = S.w + (w - S.w) * sm(s / 16);
      if (i % 4 === 0 || i === NT) P.push({ x: S.x + F[0] * f + Ri[0] * g, y: S.y + y, z: S.z + F[2] * f + Ri[2] * g, ux: -Math.sin(a) * F[0], uy: Math.cos(a), uz: -Math.sin(a) * F[2], w: ww });
      const k = kf(Math.min(L, sl + ds / 2), L) * q; const am = a + k * ds / 2; f += Math.cos(am) * ds; y += Math.sin(am) * ds; a += k * ds;
    }
    const e = P[P.length - 1]; e.y = S.y; tangents(P); e.tx = F[0]; e.ty = 0; e.tz = F[2]; e.ux = 0; e.uy = 1; e.uz = 0; return fromCurve(S, P, S.h, w);
  }
  // vrille, la route s'enroule à l'intérieur d'un tuyau imaginaire de rayon r. turn 1 pour un tour complet
  function mkRoll(S, L, r, w, side, turns) {
    const F = V(Math.sin(S.h), 0, Math.cos(S.h)), Ri = V(-Math.cos(S.h), 0, Math.sin(S.h)); const P = []; const N = Math.round(L / 0.4); const A = 2 * PI * (turns || 1);
    // rotation régulière au milieu, douce aux deux bouts
    const e = 0.24; const phi = (t) => { const ar = 1 - e; const I = (q) => { if (q <= e) { const v = q / e; return e * (v * v * v - v * v * v * v / 2); } if (q >= 1 - e) return ar - I(1 - q); return e / 2 + (q - e); }; return A * I(t) / ar; };
    for (let i = 0; i <= N; i++) { const t = i / N, s = L * t, ph = phi(t), c = Math.cos(ph), sn = Math.sin(ph) * side; P.push({ x: S.x + F[0] * s + Ri[0] * r * sn, y: S.y + r - r * c, z: S.z + F[2] * s + Ri[2] * r * sn, ux: -Ri[0] * sn, uy: c, uz: -Ri[2] * sn, w: S.w + (w - S.w) * sm(s / 18) }); }
    tangents(P); return fromCurve(S, P, S.h, w);
  }
  // demi-tour vertical. Un demi-looping, puis la route se redresse en tournant sur le côté. L'inclinaison suit la force ressentie à la vitesse prévue
  function mkHalf(S, R, w, side, ang, v0, g) {
    const F = V(Math.sin(S.h), 0, Math.cos(S.h)), B = V(-Math.cos(S.h), 0, Math.sin(S.h)); // B, axe du demi-looping
    const Q = mkHalf.Q, L1 = PI * R * Q.a, L2 = ang * Q.b, ov = R * Q.c, L = L1 + L2 - ov; const ds = 0.2, N = Math.round(L / ds);
    const w1 = (s) => (s < L1 * 0.5 ? sm(s / 11) : s >= L1 ? 0 : sm((L1 - s) / Q.d)) * (0.72 + 0.28 * sm(s / (L1 * 0.7))), w2 = (s) => { const q = s - (L1 - ov); return q <= 0 || q >= L2 ? 0 : trap(q, L2, Q.e); };
    const go = (k1, k2, keep) => { let T = F.slice(), x = S.x, y = S.y, z = S.z; const P = [];
      for (let i = 0; i <= N; i++) { const s = i * ds; const a1 = k1 * w1(s), a2 = side * k2 * w2(s); const om = [B[0] * a1, B[1] * a1 + a2, B[2] * a1]; const cu = cross(om, T); if (keep) P.push({ x, y, z, tx: T[0], ty: T[1], tz: T[2], k: cu, w: S.w + (w - S.w) * sm(s / 16) }); T = nrm([T[0] + cu[0] * ds, T[1] + cu[1] * ds, T[2] + cu[2] * ds]); x += T[0] * ds; y += T[1] * ds; z += T[2] * ds; }
      return { T, P }; };
    const m2 = (() => { let a = 0; for (let s = 0; s < L; s += ds) a += w2(s) * ds; return ang / a; })();
    // le demi-looping s'arrête pile à l'horizontale
    let lo = 0.6 / R, hi = 1.6 / R; for (let q = 0; q < 40; q++) { const m = (lo + hi) / 2; const T = go(m, m2).T; const past = T[1] < 0; if (past) hi = m; else lo = m; }
    const { P } = go((lo + hi) / 2, m2, true); const y0 = S.y;
    let U = V(0, 1, 0); P.forEach((p) => { const v2 = Math.max(700, v0 * v0 - 2 * g * (p.y - y0) * 0.62); let f = [p.k[0] * v2, p.k[1] * v2 + g, p.k[2] * v2]; const T = [p.tx, p.ty, p.tz]; const d = dot(f, T); f = [f[0] - d * T[0], f[1] - d * T[1], f[2] - d * T[2]]; const l = Math.hypot(f[0], f[1], f[2]); if (l > 2) U = [f[0] / l, f[1] / l, f[2] / l]; p.ux = U[0]; p.uy = U[1]; p.uz = U[2]; });
    for (let it = 0; it < 300; it++) { const c = P.map((p) => [p.ux, p.uy, p.uz]); for (let i = 1; i < P.length - 1; i++) { const a = c[i - 1], b = c[i], d = c[i + 1]; const m = nrm([a[0] + 2 * b[0] + d[0], a[1] + 2 * b[1] + d[1], a[2] + 2 * b[2] + d[2]]); P[i].ux = m[0]; P[i].uy = m[1]; P[i].uz = m[2]; } }
    const e = P[P.length - 1]; e.ty = 0; const hE = Math.atan2(e.tx, e.tz); e.ux = 0; e.uy = 1; e.uz = 0; { const n0 = P.length; for (let i = 0; i < 190; i++) { const p = P[n0 - 1 - i], k = sm(1 - i / 190); p.ux *= 1 - k; p.uz *= 1 - k; p.uy = p.uy * (1 - k) + k; } }
    return fromCurve(S, P, hE, w);
  }

  // part de la puissance qui passe au sol selon le poids sur les roues. Sur une route très raide abordée sans élan, les roues patinent
  const tracOf = (ld) => (ld >= 1 ? 1 : ld <= 0 ? 0.08 : 0.08 + 0.92 * ld);
  // dans une montée très raide le moteur ne suffit plus, c'est l'élan qui porte la voiture
  const steepOf = (ty) => (ty <= 0.24 ? 1 : ty >= 0.8 ? 0.22 : 1 - 0.78 * (ty - 0.24) / 0.56);
  mkHalf.Q = { a: 1.6, b: 50, c: 2.2, d: 18, e: 24 };
  // vitesse minimale à l'entrée d'une suite de points pour ne jamais décrocher, moteur en marche
  function minSpeed(pts, g) {
    const n = pts.length; const kn = new Float64Array(n); for (let i = 1; i < n - 1; i++) { const a = pts[i - 1].T, b = pts[i + 1].T, U = pts[i].U; kn[i] = ((b[0] - a[0]) * U[0] + (b[1] - a[1]) * U[1] + (b[2] - a[2]) * U[2]) / (2 * DS); }
    const ok = (v0) => { let v = v0; for (let i = 1; i < n - 1; i++) { const ld = (v * v * (kn[i] + DF) + g * pts[i].U[1]) / g; const acc = WEAK.acc * Math.max(0, 1 - (v / WEAK.vmax) * (v / WEAK.vmax)) * tracOf(ld) * steepOf(pts[i].T[1]) - g * pts[i].T[1]; const v2 = v * v + 2 * acc * DS; if (v2 < 60) return false; v = Math.sqrt(v2); if (pts[i].U[1] < 0.35 && v2 * (kn[i] + DF) + g * pts[i].U[1] < 1.5) return false; } return true; };
    if (!ok(75)) return 99; let lo = 8, hi = 75; for (let q = 0; q < 16; q++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } return hi;
  }

  // ---------- le générateur ----------
  const NAMES = Track.BIOMES;
  const GRANDS = ["loop", "vrille", "mur", "demitour", "tremplin", "anneau", "plongeon", "tube", "helice", "loop2"];
  const GLABEL = { loop: "looping", loop2: "double looping", vrille: "vrille", mur: "mur", demitour: "demi-tour vertical", tremplin: "grand tremplin", anneau: "virage très relevé", plongeon: "descente géante", tube: "tube", helice: "spirale" };
  // goût de chaque décor pour les grands blocs
  const TASTE = {
    megapole: { tube: 2.6, mur: 1.8, demitour: 1.3, loop: 1, helice: 1.4 }, neon: { vrille: 2.4, loop: 1.6, tremplin: 1.5, demitour: 1.3, loop2: 1.4 }, usine: { helice: 1.8, plongeon: 1.4, mur: 1.4, tube: 1.3 },
    foraine: { loop2: 2, loop: 1.8, plongeon: 2, vrille: 1.6, helice: 1.4 }, volcan: { tremplin: 2, plongeon: 1.8, anneau: 1.4, mur: 1.3 }, abysses: { tube: 1.8, tremplin: 1.8, vrille: 1.4, demitour: 1.2 },
  };
  const BASEY = { megapole: 7, neon: 30, usine: 6, foraine: 6, volcan: 7, abysses: 7 };

  function build(spec, attempt) {
    const rng = Track.mulberry32(Track.hashSeed(spec.seed + "zp" + (attempt ? "#" + attempt : ""))); const B = Track.BIOMES[spec.biome] || Track.BIOMES.megapole; const el = B.el || {}; const F0 = spec.features || {}; const on = (k) => F0[k] !== false;
    const g = GRAV[B.id] || 15.5; const diff = clamp(spec.difficulty || 3, 1, 5), hills = spec.hills == null ? 2 : spec.hills; const size = clamp(spec.size || 2, 1, 5);
    const dens = { peu: 0.6, moyen: 1, beaucoup: 1.45 }[spec.elements] || [0, 0.7, 0.85, 1, 1.15, 1.3][diff];
    const target = [0, 1000, 1500, 2400, 3800, 5600][size]; const W0 = [0, 12.2, 10.9, 9.9, 8.9, 8.0][diff]; // facile très large, difficile plus fin
    const rr = (a, b) => a + (b - a) * rng(); const pick = (l) => l[Math.floor(rng() * l.length)]; const sgn = () => (rng() < 0.5 ? 1 : -1);
    const wpick = (o) => { let t = 0; const ks = Object.keys(o).filter((k) => o[k] > 0); ks.forEach((k) => (t += o[k])); let r = rng() * t; for (const k of ks) { r -= o[k]; if (r <= 0) return k; } return ks[ks.length - 1]; };
    const all = []; const blocs = []; const occ = new Map(); const CS = 12; const okey = (x, z) => Math.floor(x / CS) * 73856093 ^ Math.floor(z / CS) * 19349663;
    const marks = []; // objets posés, gardés avec leur bloc pour pouvoir revenir en arrière
    let S = { x: 0, y: BASEY[B.id] || 7, z: 0, h: 0, w: W0 + 1.2 };
    const minY = B.id === "neon" ? 6 : 1.6; let v = 0; // v, vitesse estimée de la voiture lente
    const clr = (pts, from, extra) => { // la route ne doit jamais se traverser elle-même
      for (let i = 0; i < pts.length; i += 6) { const p = pts[i]; if (p.y < minY) return false; const pw = p.c > 0 ? Math.min(p.w, 9) : p.w; const rad = pw + 13; const n = Math.ceil(rad / CS); const cx = Math.floor(p.x / CS), cz = Math.floor(p.z / CS);
        for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const l = occ.get((cx + a) * 73856093 ^ (cz + b) * 19349663); if (!l) continue; for (const q of l) { if (q[4] > from) continue; if (extra && extra(q[4], i)) continue; const dx = p.x - q[0], dz = p.z - q[2]; const R = pw * Math.max(0.35, Math.abs(p.U[1])) + q[3] + 3.5; if (dx * dx + dz * dz < R * R && Math.abs(p.y - q[1]) < 8.6) return false; } } }
      return true; };
    const commit = (bl, k, m) => { const a = all.length; bl.pts.forEach((p, i) => { all.push(p); if (i % 6 === 0) { const kk = okey(p.x, p.z); let l = occ.get(kk); if (!l) { l = []; occ.set(kk, l); } l.push([p.x, p.y, p.z, (p.c > 0 ? Math.min(p.w, 9) : p.w) * Math.max(0.35, Math.abs(p.U[1])), all.length - 1]); } }); blocs.push(Object.assign({ k, a, b: all.length, S0: S, v0: v }, m || {})); S = bl.end; };
    const undo = () => { const b = blocs.pop(); if (!b) return; for (const l of occ.values()) { for (let q = l.length - 1; q >= 0; q--) if (l[q][4] >= b.a) l.splice(q, 1); } all.length = b.a; S = b.S0; v = b.v0; while (marks.length && marks[marks.length - 1].bi >= blocs.length) marks.pop(); };
    const mark = (o) => { o.bi = blocs.length - 1; marks.push(o); };
    // vitesse estimée après un bloc
    const roll = (pts, vc) => { for (let i = 0; i < pts.length; i++) { const a = WEAK.acc * Math.max(0, 1 - (v / WEAK.vmax) * (v / WEAK.vmax)) * steepOf(pts[i].T[1]) - g * pts[i].T[1]; v = Math.sqrt(Math.max(64, v * v + 2 * a * DS)); if (vc && v > vc) v = vc; } };
    const cornerV = (R, b) => Math.sqrt(R * (28 + 24 * Math.sin(b)));
    const lowOk = (pts) => { for (let i = 0; i < pts.length; i += 3) { const p = pts[i]; if (p.c > 0.0005 || p.U[1] < 0.2) continue; if (p.y - Math.abs(p.T[2] * p.U[0] - p.T[0] * p.U[2]) * (p.w + (p.vw || 0) + 0.6) < (B.id === "neon" ? 0.6 : 1.0)) return false; } return true; };
    const put = (bl, k, m, vc) => { if (!lowOk(bl.pts)) return false; if (!clr(bl.pts, all.length - 110)) return false; commit(bl, k, m); roll(bl.pts, vc); return true; };

    // ---- blocs simples ----
    const slopeFor = (L) => { if (!hills) return 0; const up = S.y < 9 ? 0.72 : S.y > 38 ? 0.22 : 0.48; const s = rng() < up ? 1 : -1; const m = [0, 0.05, 0.1, 0.17][hills] * rr(0.3, 1); let dy = s * m * L; if (S.y + dy < minY + 1.5) dy = Math.max(minY + 1.5 - S.y, -1); return dy; };
    const pit = (L, dy, e, e2) => { const f = e2 || e, pm = Math.asin(clamp(dy / Math.max(4, L - (e + f) / 2), -0.85, 0.85)); return (s) => pm * (s < e ? sm(s / e) : s > L - f ? sm((L - s) / f) : 1); };
    const straight = (L, o) => { o = o || {}; L = Math.round(L / 2) * 2; const dy = o.dy == null ? slopeFor(L) : o.dy; const e = Math.min(L * 0.42, 26); return ground(S, L, Object.assign({ p: dy ? pit(L, dy, e) : null, w: o.w == null ? W0 : o.w }, o)); };
    const curve = (A, R, o) => { o = o || {}; const e = Math.min(A * R * 0.45, o.e || clamp(R * 0.42, 10, 44)); const L = Math.round((A * R + e) / 2) * 2; const kk = A / (L - e) * o.dir; const b = (o.bank || 0) * o.dir; const eb = Math.min(L * 0.48, Math.max(e * 1.15, Math.abs(b) * 26)); const dy = o.dy == null ? slopeFor(L) : o.dy; const ep = Math.min(L * 0.42, 28); return ground(S, L, { k: (s) => kk * trap(s, L, e), b: (s) => b * trap(s, L, eb), p: dy ? pit(L, dy, ep) : null, w: o.w == null ? W0 : o.w, wl: 20, f: o.f, vw: o.vw, sf: o.sf }); };

    const RW = [1, 1.4, 1.2, 1.08, 1, 1][diff]; const did = {}; let lastDir = sgn();
    const link = () => { // route entre deux grands moments
      // en facile de longues courbes coulées, en difficile des virages serrés qui s'enchaînent
      const t = wpick({ courbe: 3.2, droite: [0, 1.3, 1.2, 1.1, 0.9, 0.7][diff], esses: [0, 0.35, 0.75, 1.3, 1.9, 2.5][diff], epingle: [0, 0, 0.3, 0.75, 1.25, 1.7][diff] });
      const bk = on("bank") ? 1 : 0.35; const dir = rng() < 0.62 ? -lastDir : lastDir; const Rm = [0, 118, 86, 62, 46, 36][diff];
      if (t === "droite") return put(straight(rr(44, 92)), "droite", { feat: 1 });
      if (t === "epingle") { const R = Math.max(22, Rm * 0.58), A = rr(2.2, 3.05); lastDir = dir; return put(curve(A, R, { dir, bank: 10 * D * bk, w: W0 + 1 }), "courbe", { R, d: dir, A }, cornerV(R, 0.17)); }
      if (t === "esses") { let ok = 0; let d = dir; const n = 2 + (rng() < 0.4 ? 1 : 0); for (let i = 0; i < n; i++) { const R = Rm * rr(0.75, 1.05), A = rr([0, 0.4, 0.5, 0.65, 0.75, 0.85][diff], [0, 0.75, 0.9, 1.1, 1.25, 1.35][diff]); if (!put(curve(A, R, { dir: d, bank: rr(3, 9) * D * bk, dy: i ? 0 : null }), "courbe", { R, d, A }, cornerV(R, 0.1))) break; ok++; d = -d; } lastDir = -d; return ok > 0; }
      const R = Rm * rr(0.8, 1.5), A = rr([0, 0.45, 0.6, 0.75, 0.85, 0.95][diff], [0, 1.35, 1.7, 2.0, 2.3, 2.5][diff]); lastDir = dir; return put(curve(A, R, { dir, bank: clamp(rr(4, 14), 0, 14) * D * bk }), "courbe", { R, d: dir, A, feat: R > 60 ? 1 : 0 }, cornerV(R, 0.15));
    };
    // ligne droite d'élan avant un bloc exigeant. Le point de contrôle est posé à son début, donc même arrêté on peut repartir et passer
    const runup = (need, w) => {
      let L = 24; const speed = (L) => { let q = Math.max(0, 0); let vv = 0; for (let s = 0; s < L; s += 0.5) vv = Math.sqrt(vv * vv + 2 * WEAK.acc * Math.max(0, 1 - (vv / WEAK.vmax) * (vv / WEAK.vmax)) * 0.5); return vv + q; };
      const boost = on("boosts"); while (L < 130 && speed(L) < need * (boost ? 0.98 : 1.1)) L += 6; L = Math.min(L, 130) + 8; const dy = S.y > 20 ? -Math.min(3, S.y * 0.05) : 0;
      if (!put(straight(L, { dy, w: w || W0 }), "elan", { cp: 1 })) return false; if (boost) mark({ t: "pad", at: all.length - 34, len: 9, u0: -3.4, u1: 3.4, k: need > 40 || rng() < 0.22 * (el.sup || 1) ? 2 : 1 }); v = Math.max(v, need * 1.12); return true;
    };

    // ---- grands blocs ----
    const grand = {
      loop: (n) => { const R = rr(15.5, 20) + diff * 0.55; const w = Math.min(W0, 6.6); const side = sgn(); const probe = mkLoop(Object.assign({}, S, { w }), R, w, side, n); const need = minSpeed(probe.pts, g); if (need > 70) return false; if (!runup(need, w)) return false; const bl = mkLoop(S, R, w, side, n); if (!put(bl, "loop", { R, n: n || 1, vreq: need, side })) { undo(); return false; } return put(straight(rr(34, 50), { dy: 0 }), "droite", {}) || true; },
      loop2: () => grand.loop(2),
      vrille: () => { const r = rr(5.4, 6.6), w = Math.min(W0, 5.4), L = rr(124, 156), side = sgn(); const t = rng() < 0.2 ? 2 : 1; const mk = () => mkRoll(S, L * (t === 2 ? 2.2 : 1), r, w, side, t); const need = minSpeed(mkRoll(Object.assign({}, S, { w }), L * (t === 2 ? 2.2 : 1), r, w, side, t).pts, g); if (need > 66 || !runup(need, w)) return false; if (!put(mk(), "vrille", { r, n: t, vreq: need, side })) { undo(); return false; } return true; },
      mur: () => { const dir = sgn(), R = rr(40, 56), A = rr(1.7, 3.3), bank = rr(74, 86) * D; const w = Math.min(W0, 7.2); if (!runup(38, w)) return false; const rise = Math.min(9, R * 0.16); const L = Math.round((A * R + 34) / 2) * 2; const kk = A / (L - 34) * dir; const bl = ground(S, L, { k: (s) => kk * trap(s, L, 34), b: (s) => bank * dir * trap(s, L, 44), p: (s) => 0.2 * Math.sin(2 * PI * clamp(s / L, 0, 1)) * trap(s, L, 20) * rise / 9, w }); if (!put(bl, "mur", { R, d: dir, A, vreq: 34 })) { undo(); return false; } lastDir = dir; return true; },
      demitour: () => { const R = rr(15.5, 20), w = Math.min(W0, 6.6), side = sgn(), ang = rr(1.3, 2.1); if (S.y > 42) return false; const probe = mkHalf(Object.assign({}, S, { w }), R, w, side, ang, 66, g); const need = minSpeed(probe.pts, g); if (need > 62 || !runup(need, w)) return false; if (!put(mkHalf(S, R, w, side, ang, Math.max(64, need * 1.55), g), "demitour", { R, vreq: need, d: side })) { undo(); return false; } return true; },
      anneau: () => { const dir = sgn(), R = rr(38, 58), A = rr(1.9, 4.2), bank = rr(36, 58) * D; const w = W0 + 0.8; const e = 34; const L = Math.round((A * R + e) / 2) * 2, kk = A / (L - e) * dir; const over = A > 3.6; const dy = over ? sgn() * 11 : slopeFor(L) * 0.6; const floor = Math.sin(bank) * (w + 1) + 2.6 - S.y; const Y = Math.max(S.y + dy < minY + 2 ? Math.abs(dy) : dy, Math.min(floor, L * 0.13)); const bl = ground(S, L, { k: (s) => kk * trap(s, L, e), b: (s) => bank * dir * trap(s, L, 40), p: pit(L, Y, 34), w, wl: 30 }); lastDir = dir; return put(bl, "anneau", { R, d: dir, A }, cornerV(R, bank) * 1.35); },
      helice: () => { const dir = sgn(), R = rr(34, 44) * (RW + 1) / 2, A = PI * rr(2.3, 3.1); const up = S.y < 26 ? 1 : -1; const bank = rr(15, 24) * D; const w = Math.min(W0, 7.4); const e = 26, L = Math.round((A * R + e) / 2) * 2, kk = A / (L - e) * dir; const dy = up * Math.max(11, A / (2 * PI) * 10.8 * (L / (L - 40))); if (S.y + dy < minY + 1.5) return false; const bl = ground(S, L, { k: (s) => kk * trap(s, L, e), b: (s) => bank * dir * trap(s, L, 26), p: pit(L, dy, 24), w }); lastDir = dir; return put(bl, "helice", { R, d: dir, A, up }, cornerV(R, bank)); },
      plongeon: () => { // il faut de la hauteur. S'il en manque, une grande côte la donne d'abord
        if (S.y < 30) { const up = rr(24, 34); const L = up * 2.6 + 64; if (!runup(36, W0)) return false; if (!put(ground(S, L, { p: pit(Math.round(L / 2) * 2, up, 34, 92), w: W0 }), "cote", { dy: up })) { undo(); return false; } put(straight(28, { dy: 0 }), "droite", { feat: 1 }); }
        const d = Math.min(S.y - minY - 1.5, rr(26, 46)); const a = rr(38, 54) * D; const e1 = 88, e2 = 54; const Lm = Math.max(4, d / Math.sin(a) - (e1 + e2) * 0.42); const L = Math.round((e1 + Lm + e2) / 2) * 2; const P = (s, q) => -q * (s < e1 ? sm(s / e1) : s > L - e2 ? sm((L - s) / e2) : 1); let q0 = a; for (let it = 0; it < 12; it++) { let y = 0; for (let s = 0.25; s < L; s += 0.5) y += Math.sin(P(s, q0)) * 0.5; q0 = clamp(q0 * (-d / y), 0.2, 1.1); }
        if (!put(ground(S, L, { p: (s) => P(s, q0), w: W0 }), "plongeon", { dy: -d, ang: q0 })) return false; put(straight(rr(50, 80), { dy: 0, w: W0 + 0.8 }), "droite", { feat: 1 }); return true; },
      tube: () => { const Rt = rr(6.4, 7.6); const wF = PI * Rt * 0.995; const e = 30; const Lc = rr(110, 190); const dir = sgn(); const R = rr(70, 130); const L = Math.round((Lc + 2 * e) / 2) * 2; const s0 = Math.min(W0, 7); if (!put(straight(26, { w: s0, dy: 0 }), "droite", {})) return false; const S1 = S;
        const cur = (s) => sm(Math.min(s, L - s) / e) / Rt; const bl = ground(S1, L, { k: (s) => dir / R * trap(clamp(s - e, 0, L - 2 * e), L - 2 * e, 30) * Math.cos(PI * clamp((s - e) / (L - 2 * e), 0, 1) * (R > 100 ? 1 : 0)), p: pit(L, clamp(slopeFor(L) * 0.7, minY + 2 - S1.y, 12), 34), c: cur, wf: (s, L, w0) => { const t = sm(Math.min(s, L - s) / e); return Math.min(s0 + (wF - s0) * t, wF); } });
        bl.end.w = s0; if (!put(bl, "tube", { R: Rt, d: dir })) { undo(); return false; } return true; },
      tremplin: () => { const th = rr(9.5, 13.5) * D; const w = W0 + 1; if (!runup(44, w)) return false; const Lr = 34; const ramp = ground(S, Lr, { p: (s) => th * sm(s / (Lr - 6)), w }); if (!put(ramp, "rampe", { lip: 1 })) { undo(); return false; } const lip = S; const vlo = 40, vhi = 68;
        const room = lip.y - minY - 2; const fl = (vv, D0, dl) => { const c = Math.cos(th), vx = vv * c, vy = vv * Math.sin(th); let x = 0, y = 0; for (let t = 0; t < 9; t += 1 / 60) { const x2 = vx * t, y2 = vy * t - 0.5 * g * t * t; x = x2; y = y2; if (t > 0.1 && y < -D0 - Math.max(0, x - gapL) * Math.tan(dl)) return { x, ang: Math.atan2(vy - g * t, vx) }; } return { x, ang: -1 }; };
        const D0 = clamp(room * 0.45, 0, 9); let gapL = 0; const near = (() => { gapL = 1e9; return fl(vlo, D0, 0).x; })(); gapL = Math.max(18, Math.min(near * 0.8, 74)); const maxDrop = Math.max(0, room - D0); let dl = 0; if (maxDrop > 6) dl = Math.min(24 * D, Math.atan(maxDrop / 120)); const far = fl(vhi, D0, dl).x; const Ls = clamp(far - gapL + 14, 70, 124);
        // le vide suit la trajectoire d'une voiture moyenne, pour que la progression reste continue
        const N = Math.max(4, Math.round(gapL / Math.cos(th * 0.5) / STEP) * STEP / DS); const pts = []; const F = V(Math.sin(lip.h), 0, Math.cos(lip.h)); const pe = -dl; const yf = (t) => { const a = Math.tan(th) * gapL, b = Math.tan(pe) * gapL; const t2 = t * t, t3 = t2 * t; return (t3 - 2 * t2 + t) * a + (-2 * t3 + 3 * t2) * -D0 + (t3 - t2) * b; };
        for (let i = 1; i <= N; i++) { const t = i / N, x = gapL * t; const s1 = (yf(Math.min(1, t + 0.002)) - yf(t - 0.002)) / ((Math.min(1, t + 0.002) - t + 0.002) * gapL); const T = nrm([F[0], s1, F[2]]); const Rr = V(-F[2], 0, F[0]); pts.push({ x: lip.x + F[0] * x, y: lip.y + yf(t), z: lip.z + F[2] * x, T, U: cross(Rr, T), w: w, c: 0, f: i < N ? FLAG.GAP : 0, sf: 0, vw: 0 }); }
        const bl = { pts, end: { x: lip.x + F[0] * gapL, y: lip.y - D0, z: lip.z + F[2] * gapL, h: lip.h, w } }; if (!put(bl, "vide", { gap: gapL, vreq: 36, grand: 1 })) { undo(); undo(); return false; }
        const Le = 34; const ld = ground(S, Math.round((Ls + Le) / 2) * 2, { p: (s, L) => -dl * (s > L - Le ? sm((L - s) / Le) : 1), w: w + 0.6 }); if (!put(ld, "reception", { cp: 0 })) { undo(); undo(); undo(); return false; } if (on("rings") && rng() < 0.55) mark({ t: "ring", at: blocs[blocs.length - 2].a + Math.round(N * 0.45), u: 0, h: 1.8 + rr(0, 1), r: 4.6 }); return true; },
    };

    // ---- éléments moyens, un par portion ----
    const mid = {
      jumps: () => { const n = rng() < 0.4 ? 2 : 1; let ok = 0; for (let q = 0; q < n; q++) { const a = rr(7, 11) * D, L = 56; const bl = ground(S, L, { p: (s) => (s < 16 ? a * sm(s / 16) : s < 28 ? a - a * 1.62 * sm((s - 16) / 12) : -a * 0.62 * (1 - sm((s - 28) / 28))), w: W0 }); if (!put(bl, "bosse", { feat: 0 })) break; ok++; } if (ok) put(straight(rr(34, 56), { dy: 0 }), "droite", { feat: 1 }); return ok > 0; },
      gaps: () => { const dbl = rng() < 0.14 * (el.dbl || 1) && diff > 1; if (!runup(33, W0)) return false; let ok = 0; for (let q = 0; q < (dbl ? 2 : 1); q++) { const th = rr(6, 8.5) * D, Lr = 20; if (!put(ground(S, Lr, { p: (s) => th * sm(s / (Lr - 5)), w: W0 }), "rampe", { lip: 1 })) break; const lip = S; const drop = Math.min(rr(0.4, 2.4), S.y - minY - 1); const vl = dbl ? 34 : 31; const t = (vl * Math.sin(th) + Math.sqrt(Math.pow(vl * Math.sin(th), 2) + 2 * g * drop)) / g; const gl = clamp(vl * Math.cos(th) * t * 0.74, 10, 30); const N = Math.max(2, Math.round(gl / STEP)) * STEP / DS; const F = V(Math.sin(lip.h), 0, Math.cos(lip.h)), Rr = V(-F[2], 0, F[0]); const pts = []; const gL = N * DS;
          const yf = (t) => { const a = Math.tan(th) * gL, t2 = t * t, t3 = t2 * t; return (t3 - 2 * t2 + t) * a + (-2 * t3 + 3 * t2) * -drop; };
          for (let i = 1; i <= N; i++) { const t = i / N; const s1 = (yf(Math.min(1, t + 0.01)) - yf(t - 0.01)) / ((Math.min(1, t + 0.01) - t + 0.01) * gL); const T = nrm([F[0], s1, F[2]]); pts.push({ x: lip.x + F[0] * gL * t, y: lip.y + yf(t), z: lip.z + F[2] * gL * t, T, U: cross(Rr, T), w: W0, c: 0, f: i < N ? FLAG.GAP : 0, sf: 0, vw: 0 }); }
          if (!put({ pts, end: { x: lip.x + F[0] * gL, y: lip.y - drop, z: lip.z + F[2] * gL, h: lip.h, w: W0 } }, "vide", { gap: gL, vreq: 29, dbl: dbl ? 1 : 0 })) { undo(); break; } ok++; if (on("rings") && rng() < 0.2 * (el.ring || 1)) mark({ t: "ring", at: blocs[blocs.length - 1].a + Math.round(N / 2), u: rr(-1.5, 1.5), h: 1.7, r: 3.6 }); if (!put(straight(dbl && !q ? 54 : rr(70, 92), { dy: 0, w: W0 + 0.6 }), "reception", {})) { undo(); undo(); ok--; break; } } return ok > 0; },
      steep: () => { const up = S.y < 14 ? 1 : S.y > 34 ? -1 : sgn(); const h = Math.min(rr(9, 17), up < 0 ? S.y - minY - 2 : 99); if (h < 5) return false; const L = Math.round((h / Math.sin(rr(17, 27) * D) + (up > 0 ? 46 : 42)) / 2) * 2; return put(ground(S, L, { p: up > 0 ? pit(L, h, 26, 68) : pit(L, -h, 58, 28), w: W0 }), up > 0 ? "cote" : "pente", { dy: up * h }); },
      bridges: () => { const t = pick(["droit", "courbe", "etroit", "ondule"]); const nw = () => FLAG.NOWALL; const w = t === "etroit" ? Math.max(4.2, W0 * 0.58) : W0 * 0.86; const lift = S.y < 6 ? rr(4, 7) : 0; if (lift && !put(straight(46, { dy: lift, w }), "droite", {})) return false; if (t === "courbe") { const R = rr(58, 84), A = rr(0.6, 1.1), dir = sgn(); return put(curve(A, R, { dir, bank: 7 * D, dy: 0, w, f: nw }), "pont", { R, d: dir, A }, cornerV(R, 0.1) * 0.9); } const L = rr(48, 84); const Lq = Math.round(L / 2) * 2; return put(ground(S, Lq, { p: t === "ondule" ? (s) => 0.07 * Math.sin(4 * PI * s / Lq) : null, w, f: (s) => (s > 5 && s < Lq - 5 ? FLAG.NOWALL : 0) }), "pont", { t }); },
      widths: () => { const big = rng() < [0, 1, 0.75, 0.45, 0.35, 0.25][diff]; const w = big ? W0 + rr(3, 5) : Math.max(4.4, W0 * rr(0.52, 0.66)); const L = Math.round(rr(56, 84) / 2) * 2; const w0 = S.w; return put(ground(S, L, { p: null, wf: (s) => w0 + (w - w0) * sm(Math.min(s, L - s) / 18) + 0, w: w0 }), big ? "arene" : "goulot", { feat: big ? 1 : 0 }); },
      obstacles: () => { const n = 2 + Math.floor(rng() * 2.2); const L = 34 + n * 26; if (!put(straight(L, { dy: 0, w: W0 + 0.8 }), "chicane", { ob: n })) return false; const b = blocs[blocs.length - 1]; const list = Track.OBS && { megapole: ["cone", "barrel", "crate"], neon: ["pillar", "crystal"], usine: ["crate", "barrel", "tires"], foraine: ["bale", "barrel", "tires"], volcan: ["rock", "crystal"], abysses: ["rock", "crate"] }[B.id]; let side = sgn(); for (let q = 0; q < n; q++) { const at = b.a + Math.round((26 + q * 26) / DS); const k = pick(list); const R = Track.OBS[k].r; const w = W0 + 0.8; if (rng() < 0.3) mark({ t: "obs", at, u: rr(-0.6, 0.6), k, side: 0 }); else { const cnt = Math.max(1, Math.floor((w - 1.5) / (R * 2 + 0.3))); for (let e = 0; e < cnt; e++) mark({ t: "obs", at, u: side * (w - R - 0.2 - e * (R * 2 + 0.25)), k, side }); side = -side; } } return true; },
      forks: () => { const L = Math.round(rr(118, 156) / 2) * 2; if (!put(ground(S, L, { p: null, w: S.w, wf: (s) => { const t = sm(Math.min(s, L - s) / 34); return S0w + (12.4 - S0w) * t; } }), "fourche", {})) return false; const kinds = ["turbo", "saut", "obst", "etroit", "terre"].filter((k) => (k !== "turbo" || on("boosts")) && (k !== "obst" || on("obstacles")) && (k !== "terre" || on("surfaces")) && (k !== "saut" || on("gaps"))); const a = pick(kinds.length ? kinds : ["etroit"]); mark({ t: "fork", a: blocs[blocs.length - 1].a, b: blocs[blocs.length - 1].b, side: rng() < 0.5 ? 0 : 1, kind: a, high: rng() < 0.6 ? 1 : 0 }); return true; },
      cross: () => { const dir = sgn(), R = rr(33, 40) * RW; const Lq = Math.round((R + 34) / 2) * 2; const A = 1.5 * PI; const yN = S.y; if (!put(straight(Lq, { dy: 0 }), "droite", {})) return false; const e = 24, L = Math.round((A * R + e) / 2) * 2, kk = A / (L - e) * dir; if (!put(ground(S, L, { k: (s) => kk * trap(s, L, e), b: (s) => 16 * D * dir * trap(s, L, 26), p: pit(L, 10.2, 30), w: W0 }), "courbe", { R, d: dir, A }, cornerV(R, 0.28))) { undo(); return false; } if (!put(straight(R + 40, { dy: 0 }), "droite", { over: 1 })) { undo(); undo(); return false; } lastDir = dir; return true; },
      xing: () => { const dir = sgn(), R = rr(34, 42) * RW; const Lq = Math.round((R + 40) / 2) * 2; const A = 1.5 * PI; const i0 = all.length; if (!put(straight(Lq, { dy: 0 }), "droite", {})) return false; const e = 24, L = Math.round((A * R + e) / 2) * 2, kk = A / (L - e) * dir; if (!put(ground(S, L, { k: (s) => kk * trap(s, L, e), b: (s) => 12 * D * dir * trap(s, L, 24), w: W0 }), "courbe", { R, d: dir, A }, cornerV(R, 0.2))) { undo(); return false; } const bl = straight(R + 52, { dy: 0 }); if (!clr(bl.pts, all.length - 110, (q) => q >= i0 && q < i0 + Lq / DS)) { undo(); undo(); return false; } const j0 = all.length; commit(bl, "droite", { xg: 1 }); roll(bl.pts); let best = 1e9, ia = 0, ib = 0; for (let a = i0; a < i0 + Lq / DS; a += 2) for (let b = j0; b < all.length; b += 2) { const d = Math.hypot(all[a].x - all[b].x, all[a].z - all[b].z); if (d < best) { best = d; ia = a; ib = b; } } mark({ t: "xing", a: ia, b: ib }); lastDir = dir; return true; },
      movers: () => { const L = Math.round(rr(70, 104) / 2) * 2; if (!put(straight(L, { dy: 0 }), "mouvant", {})) return false; const b = blocs[blocs.length - 1]; mark({ t: "mover", a: b.a + 12 / DS, b: b.b - 12 / DS, k: rng() < 0.6 ? "vague" : "bascule", A: rr(0.7, 1.3), T: rr(2.6, 4.2), L: rr(16, 24), ph: Math.round(rng() * 628) / 100 }); return true; },
      tunnel: () => { const L = Math.round(rr(70, 130) / 2) * 2; const R = rr(80, 150), dir = sgn(); if (!put(ground(S, L, { k: (s) => dir / R * trap(s, L, 24), b: (s) => 5 * D * dir * trap(s, L, 24), w: W0, f: (s) => (s > 6 && s < L - 6 ? FLAG.TUNNEL : 0) }), "tunnel", { d: dir, R })) return false; return true; },
      cut: () => { if (S.y < 9) return false; const d = sgn(), R = 25, A = 1.13; const w = W0; if (!runup(46, w)) return false; if (!put(straight(30, { dy: 0, w }), "droite", { cutRun: 1 })) { undo(); return false; } const ib = blocs.length; const A1 = S; const seq = [[A, d], [2 * A, -d], [A, d]]; for (let q = 0; q < 3; q++) { if (!put(curve(seq[q][0], R, { dir: seq[q][1], bank: 8 * D, dy: q === 0 ? -1.4 : q === 1 ? -2.6 : -1, w }), "courbe", { R, d: seq[q][1], A: seq[q][0], nocp: 1 }, cornerV(R, 0.14))) { while (blocs.length > ib - 2) undo(); return false; } } if (!put(straight(70, { dy: 0, w: W0 + 1 }), "reception", { nocp: 1 })) { while (blocs.length > ib - 2) undo(); return false; } const b0 = blocs[ib - 1]; const us = -d; mark({ t: "cut", lip: b0.b - 2, len: 18, u0: us > 0 ? w - 5.2 : -w, u1: us > 0 ? w : -w + 5.2, h: 3.0 }); mark({ t: "pad", at: b0.b - 58, len: 8, u0: us > 0 ? w - 5 : -w + 0.2, u1: us > 0 ? w - 0.2 : -w + 5, k: 2 }); return true; },
    };
    let S0w = S.w; const midW = { jumps: 1.0 * (el.jumps || 1), gaps: 1.05 * (el.gap || 1), steep: hills ? 0.7 * (el.steep || 1) : 0.2, bridges: 0.7 * (el.bridge || 1), widths: 0.6, obstacles: 0.55 * (el.obst || 1), forks: 0.5 * (el.fork || 1), cross: 0.3 * (el.cross || 1), xing: 0.22 * (el.xing || 1), movers: 0.12 * (el.mover || 1), tunnel: 0.35 * (el.tunnel || 1), cut: 0.32 * (el.cut || 1) * (diff > 1 ? 1 : 0.4) };
    const FE = { tunnel: "bridges" }; const midOk = (k) => (k === "tunnel" ? true : on(k)); let lastMid = "", lastGrand = ""; const taste = TASTE[B.id] || {};
    const grandOk = { loop: on("mag"), loop2: on("mag") && diff > 1, vrille: on("mag"), mur: on("mag"), demitour: on("mag"), tube: on("mag"), anneau: on("bank"), helice: on("bridges") || on("cross"), plongeon: on("steep") && hills > 0, tremplin: on("gaps") };

    // ---- enchaînement ----
    commit(ground(S, 64, { w: W0 + 1.2 }), "depart", {}); v = 38;
    const nG = Math.max(1, Math.round(target / 540 * dens + 0.35)); const INV = { loop: 1, loop2: 1, vrille: 1, demitour: 1 }; let invN = 0; const every = (target - 150) / nG; let nextG = 120 + every * rr(0.1, 0.3), fails = 0, guard = 0, sinceMid = 0;
    while (all.length * DS < target && guard++ < 500) {
      const L = all.length * DS; let ok = false; S0w = S.w;
      if (L >= nextG) {
        const w = {}; GRANDS.forEach((k) => { if (grandOk[k]) w[k] = (taste[k] || 0.8) * (k === "loop2" ? 0.35 : 1) * (did[k] ? 0.22 / did[k] : 1) * (k === lastGrand ? 0.05 : 1) * (INV[k] && !invN ? 3.2 : 1); });
        if (Object.keys(w).length) { const k = wpick(w); const nb = blocs.length; ok = grand[k](); if (ok) { did[k] = (did[k] || 0) + 1; if (INV[k]) invN++; lastGrand = k; nextG = all.length * DS + every * rr(0.35, 0.7); sinceMid = 0; } else while (blocs.length > nb) undo(); } else nextG = 1e9;
      } else if (sinceMid >= 1 && rng() < 0.62 * dens) {
        const w = {}; Object.keys(midW).forEach((k) => { if (midOk(k)) w[k] = midW[k] * (k === lastMid ? 0.12 : 1); }); const nb = blocs.length; const k = Object.keys(w).length ? wpick(w) : null; ok = k ? mid[k]() : link(); if (ok) { lastMid = k; sinceMid = 0; } else while (blocs.length > nb) undo();
      } else { const nb = blocs.length; ok = link(); if (ok) sinceMid++; else while (blocs.length > nb) undo(); }
      if (!ok) { fails++; if (fails % 7 === 0) for (let q = 0; q < 1 + Math.floor(fails / 7) && blocs.length > 2; q++) undo(); if (fails > 90) break; } else if (fails) fails -= 0.5;
    }
    // arrivée. Une dernière ligne droite large, avec le portique au milieu et de quoi s'arrêter après
    for (let q = 0; q < 12; q++) { if (put(straight(96, { dy: 0, w: W0 + 1.2 }), "arrivee", {})) break; undo(); }
    return finish(spec, B, all, blocs, marks, { g, diff, rng, W0, dens, on, el, target });
  }

  // met les blocs au pas de la route, pose les portes, les tapis, les anneaux, les bas-côtés et les sols
  function finish(spec, B, all, blocs, marks, o) {
    const K = STEP / DS; const n = Math.floor((all.length - 1) / K) + 1; const rng = o.rng, on = o.on, el = o.el || {}; const at = (i) => Math.min(n - 1, Math.round(i / K));
    const X = new Array(n), Y = new Array(n), Z = new Array(n), H = new Array(n), W = new Array(n), C = new Array(n), SF = new Array(n).fill(0), FL = new Array(n).fill(0), VW = new Array(n).fill(0), fr = new Array(n * 6);
    let hp = 0; for (let i = 0; i < n; i++) { const p = all[Math.min(all.length - 1, i * K)]; X[i] = +p.x.toFixed(3); Y[i] = +p.y.toFixed(3); Z[i] = +p.z.toFixed(3); W[i] = +p.w.toFixed(2); C[i] = +p.c.toFixed(5); for (let q = 0; q < 3; q++) { fr[i * 6 + q] = Math.round(p.T[q] * 10000); fr[i * 6 + 3 + q] = Math.round(p.U[q] * 10000); } let h = Math.hypot(p.T[0], p.T[2]) > 0.2 && p.U[1] > 0 ? Math.atan2(p.T[0], p.T[2]) : hp; while (h - hp > PI) h -= 2 * PI; while (h - hp < -PI) h += 2 * PI; hp = h; H[i] = +h.toFixed(4); FL[i] = p.f; SF[i] = p.sf; VW[i] = +p.vw.toFixed(2); }
    const BL = blocs.map((b) => Object.assign({}, b, { a: at(b.a), b: Math.min(n - 1, at(b.b)), S0: undefined, v0: undefined }));
    BL.forEach((b) => { for (let i = b.a; i < b.b; i++) { if (b.k === "loop" || b.k === "vrille" || b.k === "mur" || b.k === "demitour" || b.k === "tube") FL[i] |= FLAG.MAG; if (b.k === "anneau") FL[i] |= FLAG.BANK; } });
    const quiet = (a, b, bad) => { for (let i = Math.max(0, a); i <= Math.min(n - 1, b); i++) if (FL[i] & bad) return false; return true; };
    const HARDF = FLAG.MAG | FLAG.GAP | FLAG.NOWALL | FLAG.TUNNEL;
    // objets demandés par les blocs
    const pads = [], rings = [], obs = [], lanes = [], forks = [], movers = [], xings = [], cuts = [];
    marks.forEach((m) => {
      if (m.t === "pad") pads.push({ a: at(m.at), b: at(m.at) + Math.round(m.len / STEP), u0: +m.u0.toFixed(2), u1: +m.u1.toFixed(2), k: m.k });
      else if (m.t === "ring") rings.push({ i: at(m.at), u: +m.u.toFixed(2), h: +m.h.toFixed(2), r: m.r });
      else if (m.t === "obs") { const O = Track.OBS[m.k]; obs.push({ i: at(m.at), u: +m.u.toFixed(2), r: O.r, h: O.h, k: m.k, side: m.side }); }
      else if (m.t === "mover") movers.push({ a: at(m.a), b: at(m.b), k: m.k, A: +m.A.toFixed(2), T: +m.T.toFixed(2), L: +(m.L / STEP).toFixed(2), ph: m.ph });
      else if (m.t === "xing") xings.push({ a: at(m.a), b: at(m.b) });
      else if (m.t === "cut") cuts.push({ lip: at(m.lip), len: Math.round(m.len / STEP), u0: +m.u0.toFixed(2), u1: +m.u1.toFixed(2), h: m.h });
      else if (m.t === "fork") {
        const a = at(m.a), b = at(m.b), N = b - a; const M = [], DY = []; const lane = { t: m.kind, s: m.kind === "terre" ? SURF.DIRT : 0, nw: m.kind === "etroit" || m.kind === "saut" ? 1 : 0 }; const other = { t: "large", s: 0, nw: 0 };
        for (let j = 0; j <= N; j++) { const s = j * STEP, L = N * STEP, e = Math.min(s, L - s); M.push(+(2.6 * sm((e - 22) / 16)).toFixed(3)); DY.push(+((m.high ? 4.2 : 0) * sm((e - 34) / 26)).toFixed(3)); }
        const f = { a, b, m: M, dy: DY, hi: m.high ? m.side : -1, side: m.side, lanes: m.side === 0 ? [lane, other] : [other, lane], gap: null, w2: 12.4 }; const mid = a + (N >> 1); const c0 = (m.side === 0 ? -1 : 1) * (2.6 + (12.4 - 2.6) / 2);
        if (m.kind === "turbo") [-10, 0, 10].forEach((d) => pads.push({ a: mid + d, b: mid + d + 3, u0: +(c0 - 2.2).toFixed(2), u1: +(c0 + 2.2).toFixed(2), k: d === 0 ? 2 : 1 })); if (m.kind === "saut") { f.gap = [mid - 3, mid + 3]; pads.push({ a: mid - 14, b: mid - 11, u0: +(c0 - 2.4).toFixed(2), u1: +(c0 + 2.4).toFixed(2), k: 2 }); } if (m.kind === "obst") { obs.push({ i: mid - 6, u: +(c0 - 2.9).toFixed(2), r: 1.05, h: 1.2, k: "tires", side: -1, fk: 1 }, { i: mid + 8, u: +(c0 + 2.9).toFixed(2), r: 1.05, h: 1.2, k: "tires", side: 1, fk: 1 }); } if (m.kind === "terre") pads.push({ a: mid + 12, b: mid + 15, u0: +(c0 - 2.2).toFixed(2), u1: +(c0 + 2.2).toFixed(2), k: 1 });
        for (let i = a; i <= b; i++) FL[i] |= FLAG.FORK; forks.push(f);
      }
    });
    movers.forEach((m) => { for (let i = m.a; i <= m.b; i++) FL[i] |= FLAG.MOVE; }); xings.forEach((x) => { [x.a, x.b].forEach((c) => { const r = Math.ceil((o.W0 + 3) / STEP); for (let i = c - r; i <= c + r; i++) if (i >= 0 && i < n) FL[i] |= FLAG.XING | FLAG.NOWALL; }); });
    // couloirs libres autour des obstacles, lus par les robots
    { const by = {}; obs.forEach((q) => { if (q.fk) return; (by[q.i] = by[q.i] || []).push(q); }); Object.keys(by).forEach((k) => { const l = by[k], i = +k, w = W[i]; let lo = -w + 1.3, hi = w - 1.3; if (l[0].side === 0) { const c = l[0]; if (rng() < 0.5) hi = c.u - c.r - 1.35; else lo = c.u + c.r + 1.35; } else if (l[0].side > 0) hi = Math.min.apply(null, l.map((c) => c.u - c.r)) - 1.3; else lo = Math.max.apply(null, l.map((c) => c.u + c.r)) + 1.3; lanes.push({ a: i - 1, lo: [lo, lo, lo], hi: [hi, hi, hi] }); }); }
    // bas-côtés sans barrière, dans les grandes courbes et les lignes droites
    let verge = 0; if (on("verges")) BL.forEach((b) => { if ((b.k !== "courbe" && b.k !== "droite") || b.b - b.a < 16 || rng() > 0.3 * (el.verge == null ? 1 : el.verge) * 1.6) return; if (!quiet(b.a - 2, b.b + 2, HARDF | FLAG.MOVE | FLAG.XING | FLAG.FORK) || (b.R && b.R < 30)) return; const L = b.b - b.a; for (let i = b.a; i <= b.b; i++) { VW[i] = Math.max(VW[i], +(5.2 * sm(Math.min(i - b.a, b.b - i) / 7)).toFixed(2)); if (VW[i] > 0.3) FL[i] |= FLAG.VERGE; } verge += L * STEP; });
    // sols particuliers par plaques
    if (on("surfaces")) { const pl = B.plan || {}; BL.forEach((b) => { if ((b.k !== "courbe" && b.k !== "droite" && b.k !== "chicane") || b.b - b.a < 14 || b.xg) return; let s = 0; const r = rng(); if (r < (pl.dirt || 0) * 0.8) s = SURF.DIRT; else if (r < (pl.dirt || 0) * 0.8 + (pl.ice || 0) * 0.9) s = SURF.ICE; else if (r < (pl.dirt || 0) * 0.8 + (pl.ice || 0) * 0.9 + (pl.slow || 0) * 0.45) s = SURF.SLOW; if (!s) return; if (!quiet(b.a, b.b, HARDF | FLAG.MOVE | FLAG.FORK)) return; const L = s === SURF.SLOW ? 6 : Math.min(b.b - b.a - 4, 22 + Math.floor(rng() * 16)); const a = b.a + 2 + Math.floor(rng() * Math.max(1, b.b - b.a - L - 4)); for (let i = a; i < a + L; i++) SF[i] = s; }); }
    // tapis turbo en plus de ceux des élans, en sortie de virage et au milieu des lignes droites
    if (on("boosts")) BL.forEach((b) => { if ((b.k !== "droite" && b.k !== "arene") || b.b - b.a < 20 || b.cutRun || rng() > 0.42 * o.dens) return; if (!quiet(b.a, b.b, HARDF | FLAG.XING)) return; const i = b.a + 5 + Math.floor(rng() * 5), w = W[i]; const wide = rng() < 0.4; const c = wide ? 0 : (rng() - 0.5) * (w - 3) * 1.3; const hw = wide ? 3.4 : 2.0; const k = rng() < 0.12 * (el.sup || 1) ? 2 : 1; pads.push({ a: i, b: i + 4, u0: +(c - hw).toFixed(2), u1: +(c + hw).toFixed(2), k }); });
    // turbo collé en hauteur dans les tubes, pour ceux qui osent monter
    if (on("boosts")) BL.forEach((b) => { if (b.k !== "tube") return; const m = (b.a + b.b) >> 1; const c = PI * b.R * (rng() < 0.5 ? 0.55 : -0.55); [-16, 6].forEach((d) => pads.push({ a: m + d, b: m + d + 5, u0: +(c - 2.4).toFixed(2), u1: +(c + 2.4).toFixed(2), k: 2 })); });
    // portiques turbo à traverser sur la route
    if (on("rings")) BL.forEach((b) => { if ((b.k !== "droite" && b.k !== "courbe" && b.k !== "anneau") || b.b - b.a < 18 || (b.R && b.R < 52) || rng() > 0.13 * (el.ring || 1) * o.dens) return; const i = (b.a + b.b) >> 1; if (!quiet(i - 3, i + 3, HARDF | FLAG.XING)) return; if (pads.some((p) => Math.abs(p.a - i) < 12)) return; rings.push({ i, u: +((rng() - 0.5) * (W[i] - 2.6)).toFixed(2), h: 1.5, r: 2.7 }); });
    // portes. Une devant chaque élan, puis régulièrement là où la route est calme
    const cps = []; const F = n - 26; const okCp = (i) => i > 26 && i < F - 20 && quiet(i - 2, i + 3, HARDF | FLAG.FORK | FLAG.MOVE | FLAG.XING) && Math.abs(fr[i * 6 + 1]) < 2200 && !BL.some((b) => b.nocp && i >= b.a && i <= b.b); BL.forEach((b) => { if (b.k === "elan") { const i = b.a + 1; if (i > 30 && i < F - 20) cps.push(i); } });
    { const want = 118; let guard = 0; while (guard++ < 40) { cps.sort((a, b) => a - b); const l = [2].concat(cps, [F]); let gi = -1, gm = want; for (let q = 0; q < l.length - 1; q++) if (l[q + 1] - l[q] > gm) { gm = l[q + 1] - l[q]; gi = q; } if (gi < 0) break; const c = Math.round((l[gi] + l[gi + 1]) / 2); let f = -1; for (let d = 0; d < gm / 2 - 24; d++) { if (okCp(c + d)) { f = c + d; break; } if (okCp(c - d)) { f = c - d; break; } } if (f < 0) break; cps.push(f); } }
    const CP = cps.filter((c, i) => i === 0 || c - cps[i - 1] > 14);
    const gaps = BL.filter((b) => b.k === "vide").map((b) => ({ a: b.a, b: b.b, cp: Math.max(0, b.a - 24), land: b.b, vreq: b.vreq, v: b.dbl ? "double" : b.grand ? "tremplin" : "" }));
    const corners = BL.filter((b) => b.k === "courbe" && b.A >= 0.8).map((b) => ({ a: b.a, b: b.b, p: (b.a + b.b) >> 1, d: b.d, R: +b.R.toFixed(1), g: +b.A.toFixed(2) }));
    const cnt = (k) => BL.filter((b) => b.k === k).length;
    const stats = { loops: BL.reduce((s, b) => s + (b.k === "loop" ? b.n : 0), 0), rolls: cnt("vrille"), walls: cnt("mur"), halves: cnt("demitour"), tubes: cnt("tube"), rampes: gaps.filter((q) => q.v === "tremplin").length, plunges: cnt("plongeon"), rings360: cnt("anneau"), helices: cnt("helice"), gaps: gaps.filter((q) => q.v !== "tremplin").length, doubles: 0, steep: cnt("cote") + cnt("pente"), bridges: cnt("pont"), necks: cnt("goulot") + cnt("arene"), obstacles: cnt("chicane"), forks: forks.length, cross: BL.filter((b) => b.over).length, xings: xings.length, movers: movers.length, tunnels: cnt("tunnel"), rings: rings.length, cuts: cuts.length, verge: Math.round(verge), bumps: cnt("bosse") };
    const nm = B.names || ["Circuit"]; const TR = o.trace;
    const tr = {
      version: 5, piste: { f: fr, c: C, g: o.g, blocs: BL.map((b) => { const q = { k: b.k, a: b.a, b: b.b }; ["R", "d", "A", "n", "r", "vreq", "dy", "side", "gap", "t"].forEach((k) => { if (b[k] != null) q[k] = typeof b[k] === "number" ? +b[k].toFixed(2) : b[k]; }); return q; }) }, rally: false, spec: Object.assign({}, spec), biome: B.id,
      name: TR && spec.trace.name ? String(spec.trace.name).slice(0, 24) : TR ? "Circuit dessiné" : nm[Math.floor(rng() * nm.length)], trace: TR ? { info: TR.info, err: TR.err } : null, n, step: STEP, length: (n - 1) * STEP, gravity: o.g, airG: o.g,
      x: X, y: Y, z: Z, h: H, w: W, surf: SF, flags: FL, vw: VW, cps: CP, fin: F, groundY: 0, decor: [], mags: [], gaps, kicks: [], obs, lanes, stats, corners, crosses: [], forks, towers: [], pads, movers, tunnels: [], rings, bank: null, cuts, xings, vergeK: B.vergeK || "sable", start: { x: X[4], y: Y[4], z: Z[4], h: H[4], idx: 4 },
    };
    return hydrate(tr);
  }

  // circuit dessiné à la main. Le tracé vu de dessus sert de plan, la route devient un ruban en 3D avec des virages relevés
  function fromTrace(spec) {
    const b0 = Track.generate(Object.assign({}, spec, { rally: false })); const g = GRAV[b0.biome] || 15.5; const n0 = b0.n; const all = []; const B = Track.BIOMES[b0.biome]; const rng = Track.mulberry32(Track.hashSeed("tp" + spec.seed));
    const K = 4; const kap = new Float64Array(n0); for (let i = 1; i < n0 - 1; i++) { let d = b0.h[i + 1] - b0.h[i - 1]; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; kap[i] = d / (2 * STEP); } const sk = new Float64Array(n0); for (let i = 0; i < n0; i++) { let s = 0, c = 0; for (let q = -5; q <= 5; q++) { const j = clamp(i + q, 0, n0 - 1), w = 6 - Math.abs(q); s += kap[j] * w; c += w; } sk[i] = s / c; }
    const y0 = BASEY[b0.biome] || 7; const P = []; for (let i = 0; i < n0; i++) P.push([b0.x[i], b0.y[i] - b0.y[0] + y0, b0.z[i]]); const my = Math.min.apply(null, P.map((p) => p[1])); if (my < 2) P.forEach((p) => (p[1] += 2 - my));
    for (let i = 0; i < n0 - 1; i++) for (let q = 0; q < K; q++) { const u = q / K; const a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n0 - 1, i + 2)]; const cr = (e) => 0.5 * (2 * b[e] + (c[e] - a[e]) * u + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u * u + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u * u); const cd = (e) => 0.5 * ((c[e] - a[e]) + 2 * (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * u + 3 * (3 * b[e] - a[e] - 3 * c[e] + d[e]) * u * u); const T = nrm([cd(0), cd(1), cd(2)]); const kk = sk[i] + (sk[i + 1] - sk[i]) * u; const bk = clamp(kk * 9, -0.24, 0.24); const h = Math.atan2(T[0], T[2]); const R0 = V(-Math.cos(h), 0, Math.sin(h)), U0 = nrm(cross(R0, T)); const cb = Math.cos(bk), sb = Math.sin(bk); const fx = b0.flags[i] & FLAG.XING; all.push({ x: cr(0), y: cr(1), z: cr(2), T, U: [U0[0] * cb - R0[0] * sb, U0[1] * cb - R0[1] * sb, U0[2] * cb - R0[2] * sb], w: b0.w[i] + (b0.w[i + 1] - b0.w[i]) * u, c: 0, f: fx ? FLAG.XING | FLAG.NOWALL : 0, sf: 0, vw: 0 }); }
    return finish(spec, B, all, [{ k: "trace", a: 0, b: all.length }], [], { g, diff: spec.difficulty || 3, rng, W0: 8, dens: 1, on: (k) => k === "boosts" || k === "rings", el: {}, trace: { info: b0.trace && b0.trace.info, err: b0.trace && b0.trace.err }, target: 0 });
  }

  // prépare les tableaux lus par la physique et le rendu
  function hydrate(tr) {
    const P = tr.piste, n = tr.n; if (P.H) return tr; const A = () => new Float64Array(n); const H = { n, X: A(), Y: A(), Z: A(), TX: A(), TY: A(), TZ: A(), UX: A(), UY: A(), UZ: A(), W: A(), C: A(), VW: A(), L: A(), TW: A(), CD: A() };
    for (let i = 0; i < n; i++) { H.X[i] = tr.x[i]; H.Y[i] = tr.y[i]; H.Z[i] = tr.z[i]; H.W[i] = tr.w[i]; H.C[i] = P.c[i]; H.VW[i] = tr.vw[i] || 0; let a = P.f[i * 6] / 10000, b = P.f[i * 6 + 1] / 10000, c = P.f[i * 6 + 2] / 10000, l = Math.sqrt(a * a + b * b + c * c); H.TX[i] = a / l; H.TY[i] = b / l; H.TZ[i] = c / l; a = P.f[i * 6 + 3] / 10000; b = P.f[i * 6 + 4] / 10000; c = P.f[i * 6 + 5] / 10000; l = Math.sqrt(a * a + b * b + c * c); H.UX[i] = a / l; H.UY[i] = b / l; H.UZ[i] = c / l; }
    for (let i = 0; i < n - 1; i++) { const a = H.X[i + 1] - H.X[i], b = H.Y[i + 1] - H.Y[i], c = H.Z[i + 1] - H.Z[i]; H.L[i] = Math.sqrt(a * a + b * b + c * c); } H.L[n - 1] = STEP;
    // torsion, de combien le bord droit monte par mètre parcouru et par mètre d'écart au centre
    for (let i = 0; i < n; i++) { const a = i > 0 ? i - 1 : 0, b = i < n - 1 ? i + 1 : n - 1; const rx = (k) => H.TY[k] * H.UZ[k] - H.TZ[k] * H.UY[k], ry = (k) => H.TZ[k] * H.UX[k] - H.TX[k] * H.UZ[k], rz = (k) => H.TX[k] * H.UY[k] - H.TY[k] * H.UX[k]; H.TW[i] = ((rx(b) - rx(a)) * H.UX[i] + (ry(b) - ry(a)) * H.UY[i] + (rz(b) - rz(a)) * H.UZ[i]) / ((b - a) * STEP); H.CD[i] = (H.C[b] - H.C[a]) / ((b - a) * STEP); }
    // grille pour retrouver la route sous une voiture en vol
    const CS = 16, grid = new Map(); for (let i = 0; i < n; i += 2) { if (tr.flags[i] & FLAG.GAP) continue; const r = Math.ceil((H.W[i] + 2) / CS); const cx = Math.floor(H.X[i] / CS), cz = Math.floor(H.Z[i] / CS); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const k = (cx + a) * 65536 + cz + b; let l = grid.get(k); if (!l) { l = []; grid.set(k, l); } l.push(i); } }
    H.grid = grid; H.CS = CS; const FM = new Int16Array(n).fill(-1), MM = new Int16Array(n).fill(-1), CM = new Int16Array(n).fill(-1); (tr.forks || []).forEach((f, k) => { for (let i = f.a; i <= f.b; i++) FM[i] = k; }); (tr.movers || []).forEach((f, k) => { for (let i = f.a; i <= f.b; i++) MM[i] = k; }); (tr.cuts || []).forEach((f, k) => { for (let i = f.lip - f.len; i <= f.lip; i++) CM[i] = k; }); H.FM = FM; H.MM = MM; H.CM = CM;
    const pb = new Map(); (tr.pads || []).forEach((p) => { for (let i = p.a; i <= p.b; i++) { let l = pb.get(i); if (!l) { l = []; pb.set(i, l); } l.push(p); } }); H.pads = pb; const ob = new Map(); (tr.obs || []).forEach((p) => { for (let i = p.i - 2; i <= p.i + 1; i++) { let l = ob.get(i); if (!l) { l = []; ob.set(i, l); } l.push(p); } }); H.obs = ob; const rb = new Map(); (tr.rings || []).forEach((p) => { rb.set(p.i, p); }); H.rings = rb;
    Object.defineProperty(P, "H", { value: H, enumerable: false }); return tr;
  }
  function pack(tr) { const o = Object.assign({}, tr); delete o.spec; return o; }

  // ---------- lecture de la route ----------
  // repère de la ligne centrale à l'indice idx. Courbe lisse entre deux points, donc aucune cassure sous les roues
  function frame(H, idx, o) {
    let i = Math.floor(idx); if (i < 0) i = 0; if (i > H.n - 2) i = H.n - 2; let t = idx - i; if (t < 0) t = 0; if (t > 1) t = 1; const j = i + 1, L = H.L[i]; const t2 = t * t, t3 = t2 * t; const h0 = 2 * t3 - 3 * t2 + 1, h1 = t3 - 2 * t2 + t, h2 = 3 * t2 - 2 * t3, h3 = t3 - t2; const X = H.X, Y = H.Y, Z = H.Z, TX = H.TX, TY = H.TY, TZ = H.TZ;
    o.i = i; o.t = t; o.x = X[i] * h0 + X[j] * h2 + (TX[i] * h1 + TX[j] * h3) * L; o.y = Y[i] * h0 + Y[j] * h2 + (TY[i] * h1 + TY[j] * h3) * L; o.z = Z[i] * h0 + Z[j] * h2 + (TZ[i] * h1 + TZ[j] * h3) * L;
    let a = TX[i] + (TX[j] - TX[i]) * t, b = TY[i] + (TY[j] - TY[i]) * t, c = TZ[i] + (TZ[j] - TZ[i]) * t, l = 1 / Math.sqrt(a * a + b * b + c * c); a *= l; b *= l; c *= l; o.tx = a; o.ty = b; o.tz = c;
    let d = H.UX[i] + (H.UX[j] - H.UX[i]) * t, e = H.UY[i] + (H.UY[j] - H.UY[i]) * t, f = H.UZ[i] + (H.UZ[j] - H.UZ[i]) * t; const q = d * a + e * b + f * c; d -= q * a; e -= q * b; f -= q * c; l = 1 / Math.sqrt(d * d + e * e + f * f); d *= l; e *= l; f *= l; o.ux = d; o.uy = e; o.uz = f;
    o.rx = b * f - c * e; o.ry = c * d - a * f; o.rz = a * e - b * d; o.w = H.W[i] + (H.W[j] - H.W[i]) * t; o.c = H.C[i] + (H.C[j] - H.C[i]) * t; o.vw = H.VW[i] + (H.VW[j] - H.VW[i]) * t; return o;
  }
  const ZF = { i: 0, t: 0, x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: 0, ux: 0, uy: 0, uz: 0, rx: 0, ry: 0, rz: 0, w: 0, c: 0, vw: 0, idx: 0, u: 0, h: 0, nx: 0, ny: 0, nz: 0, sx: 0, sy: 0, sz: 0, px: 0, py: 0, pz: 0, off: 0, solid: true };
  const newFrame = () => Object.assign({}, ZF);
  // de combien la route tourne sur le côté par mètre, au point idx et à l'écart u du centre. Positif vers la droite
  function curveAt(H, idx, u) {
    let i = Math.floor(idx); if (i < 0) i = 0; if (i > H.n - 2) i = H.n - 2; const j = i + 1, L = H.L[i] || 2; const rx = H.TY[i] * H.UZ[i] - H.TZ[i] * H.UY[i], ry = H.TZ[i] * H.UX[i] - H.TX[i] * H.UZ[i], rz = H.TX[i] * H.UY[i] - H.TY[i] * H.UX[i];
    const k = ((H.TX[j] - H.TX[i]) * rx + (H.TY[j] - H.TY[i]) * ry + (H.TZ[j] - H.TZ[i]) * rz) / L; const d = 1 - (u || 0) * k; return k / (d < 0.5 ? 0.5 : d);
  }
  // hauteur ajoutée à la route au point (idx, u). Voie haute d'un embranchement, route qui bouge, tremplin de raccourci
  function offset(tr, H, i, t, u, tick) {
    let y = 0; const k = H.FM[i]; if (k >= 0) { const f = tr.forks[k], j = i - f.a; if (f.hi >= 0 && j < f.dy.length - 1 && (u < 0 ? 0 : 1) === f.hi) y += f.dy[j] + (f.dy[j + 1] - f.dy[j]) * t; if (f.gap && (u < 0 ? 0 : 1) === f.side) { const d = f.gap[0] - (i + t); if (d >= 0 && d < 6) y += 1.5 * (1 - d / 6) * (1 - d / 6); } }
    const m = H.MM[i]; if (m >= 0) { const mv = tr.movers[m]; const N = mv.b - mv.a, j = i + t - mv.a; if (j > 0 && j < N) { const e = sm(j / 7) * sm((N - j) / 7), T = tick / 60; y += mv.k === "vague" ? mv.A * e * dsin(6.283185307179586 * (T / mv.T + j / mv.L) + mv.ph) : mv.A * e * dsin(6.283185307179586 * T / mv.T + mv.ph) * (2 * j / N - 1) * 1.6; } }
    const c = H.CM[i]; if (c >= 0) { const q = tr.cuts[c]; if (u > q.u0 && u < q.u1) { const d = clamp((i + t - (q.lip - q.len)) / q.len, 0, 1); y += q.h * d * d * (1.6 - 0.6 * d); } }
    return y;
  }
  // le sol existe-t-il au point (i, u)
  function solid(tr, H, i, u, w) {
    if (tr.flags[i] & FLAG.GAP) return false; const k = H.FM[i]; if (k >= 0) { const f = tr.forks[k], j = i - f.a; const m = f.m[j < 0 ? 0 : j >= f.m.length ? f.m.length - 1 : j]; if (m > 0.8 && u > -m + 0.3 && u < m - 0.3) return false; if (f.gap && i >= f.gap[0] && i < f.gap[1] && (u < 0 ? 0 : 1) === f.side) return false; }
    return true;
  }
  // point du ruban pour (idx, u). Remplit p (position), n (dessus) et s (vers la droite)
  function surface(tr, H, idx, u, tick, o) {
    frame(H, idx, o); o.idx = idx; o.u = u; const c = o.c;
    if (c > 0.0005) { const a = u * c, sn = dsin(a), cs = dcos(a); const lx = sn / c, ly = (1 - cs) / c; o.px = o.x + o.rx * lx + o.ux * ly; o.py = o.y + o.ry * lx + o.uy * ly; o.pz = o.z + o.rz * lx + o.uz * ly; o.nx = o.ux * cs - o.rx * sn; o.ny = o.uy * cs - o.ry * sn; o.nz = o.uz * cs - o.rz * sn; o.sx = o.rx * cs + o.ux * sn; o.sy = o.ry * cs + o.uy * sn; o.sz = o.rz * cs + o.uz * sn; const w = (H.CD[o.i] + (H.CD[o.i + 1] - H.CD[o.i]) * o.t) * (1 - cs) / (c * c), l = 1 / Math.sqrt(1 + w * w); o.nx = (o.nx - o.tx * w) * l; o.ny = (o.ny - o.ty * w) * l; o.nz = (o.nz - o.tz * w) * l; }
    else { o.px = o.x + o.rx * u; o.py = o.y + o.ry * u; o.pz = o.z + o.rz * u; const w = u * (H.TW[o.i] + (H.TW[o.i + 1] - H.TW[o.i]) * o.t), l = 1 / Math.sqrt(1 + w * w); o.nx = (o.ux - o.tx * w) * l; o.ny = (o.uy - o.ty * w) * l; o.nz = (o.uz - o.tz * w) * l; o.sx = o.rx; o.sy = o.ry; o.sz = o.rz; }
    o.off = 0; const i = o.i; if (H.FM[i] >= 0 || H.MM[i] >= 0 || H.CM[i] >= 0) { const y0 = offset(tr, H, i, o.t, u, tick); const e = 0.12; let i2 = i, t2 = o.t + e; if (t2 > 1) { t2 -= 1; i2++; } let i1 = i, t1 = o.t - e; if (t1 < 0) { t1 += 1; i1--; } const s = (offset(tr, H, Math.min(H.n - 2, i2), t2, u, tick) - offset(tr, H, Math.max(0, i1), t1, u, tick)) / (2 * e * STEP); o.off = y0; o.px += o.nx * y0; o.py += o.ny * y0; o.pz += o.nz * y0; if (s > -2 && s < 2) { const l = 1 / Math.sqrt(1 + s * s); o.nx = (o.nx - o.tx * s) * l; o.ny = (o.ny - o.ty * s) * l; o.nz = (o.nz - o.tz * s) * l; } }
    return o;
  }
  const _a = newFrame();
  // place d'un point de l'espace par rapport au ruban, autour d'un indice connu. Renvoie idx, u et la hauteur au dessus du sol dans o
  function locate(tr, H, x, y, z, hint, tick, o) {
    let s = hint; for (let q = 0; q < 6; q++) { frame(H, s, _a); const d = (x - _a.x) * _a.tx + (y - _a.y) * _a.ty + (z - _a.z) * _a.tz; const L = H.L[_a.i]; let st = d / L; if (st > 1.5) st = 1.5; if (st < -1.5) st = -1.5; s += st; if (s < 0) s = 0; if (s > H.n - 1.001) s = H.n - 1.001; if (st < 0.0004 && st > -0.0004) break; }
    frame(H, s, _a); const dx = x - _a.x, dy = y - _a.y, dz = z - _a.z; const a = dx * _a.rx + dy * _a.ry + dz * _a.rz, b = dx * _a.ux + dy * _a.uy + dz * _a.uz; const c = _a.c; let u = a;
    if (c > 0.0005) u = datan2(a, 1 / c - b) / c;
    surface(tr, H, s, u, tick, o); o.h = (x - o.px) * o.nx + (y - o.py) * o.ny + (z - o.pz) * o.nz; o.solid = solid(tr, H, o.i, u, o.w); return o;
  }
  // autre portion de route touchée par une voiture en vol, ou -1
  const _b = newFrame();
  function under(tr, H, x, y, z, vx, vy, vz, not, tick) {
    const l = H.grid.get(Math.floor(x / H.CS) * 65536 + Math.floor(z / H.CS)); if (!l) return -1; const sp = Math.sqrt(vx * vx + vy * vy + vz * vz) / 60;
    for (let q = 0; q < l.length; q++) { const i = l[q]; if (i > not - 14 && i < not + 14) continue; const dx = x - H.X[i], dy = y - H.Y[i], dz = z - H.Z[i]; const al = dx * H.TX[i] + dy * H.TY[i] + dz * H.TZ[i]; if (al > 2.6 || al < -2.6) continue; if (dx * dx + dy * dy + dz * dz > 700) continue; locate(tr, H, x, y, z, i, tick, _b); if (!_b.solid) continue; const lim = _b.w + _b.vw; if (_b.u > lim || _b.u < -lim) continue; const vn = vx * _b.nx + vy * _b.ny + vz * _b.nz; if (vn < 0 && _b.h <= 0.02 && _b.h > -(sp + 0.7)) return _b.idx; }
    return -1;
  }
  // limites de la route de chaque côté pour une voiture en u. nw vrai quand rien ne retient la voiture
  const _l = { lo: 0, hi: 0, nw: false };
  function limits(tr, H, i, t, u, w, vw, c, hw) {
    const fl = tr.flags[i]; let lo = -(w + vw - hw), hi = w + vw - hw; _l.nw = !!(fl & FLAG.NOWALL); if (c > 0 && w * c > 2.6) { _l.lo = -1e9; _l.hi = 1e9; _l.nw = false; return _l; }
    const k = H.FM[i]; if (k >= 0) { const f = tr.forks[k], j = i - f.a; if (j < f.m.length - 1) { const m = f.m[j] + (f.m[j + 1] - f.m[j]) * t; if (m > 0.5) { const s = u < 0 ? 0 : 1; if (f.lanes[s].nw && m > 2.4) _l.nw = true; if (s === 0) hi = -m - hw; else lo = m + hw; } } }
    _l.lo = lo; _l.hi = hi; return _l;
  }

  function generate(spec) {
    if (spec.trace && spec.trace.p) return fromTrace(spec);
    let best = null; for (let a = 0; a < 6; a++) { const t = build(spec, a); if (!best || t.length > best.length) best = t; if (t.length >= [0, 850, 1300, 2150, 3400, 5000][clamp(spec.size || 2, 1, 5)]) return t; } return best;
  }
  return { curveAt, generate, hydrate, pack, frame, surface, locate, solid, under, limits, newFrame, dsin, dcos, datan2, mkHalf, minSpeed, tracOf, steepOf, GRAV, DF, WEAK, GRANDS, GLABEL, STEP };
});
