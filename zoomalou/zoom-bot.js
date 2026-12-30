// ============================================================
// ZOOMALOU — Pilotes automatiques
// Un pilote analyse le circuit tout seul, sans le connaître d'avance.
//  1. Il calcule une trajectoire de course, la ligne qui évite de freiner en coupant les virages au plus court.
//  2. Il en déduit une vitesse cible en chaque point, d'après les limites de sa voiture (rayon de virage possible, freinage, sol).
//  3. Il règle ses propres paramètres de pilotage en se faisant rouler des centaines d'essais sur le même moteur que les joueurs.
//  4. Il peut s'inspirer de la trajectoire et des vitesses d'un meilleur temps existant, humain ou non, et teste si ça va plus vite.
// Les niveaux se distinguent par le budget de réglage, la régularité et la prise de risque.
// ============================================================
const Track = require("./public/game/track.js");
const Car = require("./public/game/car.js");
const Piste = require("./public/game/piste.js");

const LEVELS = {
  debutant: { id: "debutant", label: "Pilote du dimanche", evals: 0, ms: 0, noise: 0.28, pace: 0.5, paceJit: 0.08, corner: 0.55, clear: 1.5, lineK: 0.3, lapse: 0.006, useRef: 0, push: 0 },
  moyen: { id: "moyen", label: "Habitué", evals: 6, ms: 300, noise: 0.14, pace: 0.64, paceJit: 0.05, corner: 0.72, clear: 1.0, lineK: 0.6, lapse: 0.002, useRef: 0.3, push: 0.01 },
  champion: { id: "champion", label: "Champion", evals: 34, ms: 1500, noise: 0.03, pace: 0.82, paceJit: 0.018, corner: 0.94, clear: 0.7, lineK: 0.9, lapse: 0.0002, useRef: 1, push: 0.02 },
  prodige: { id: "prodige", label: "Prodige", evals: 1000, ms: 12000, neutral: true, polish: 0.25, noise: 0.002, pace: 1.0, paceJit: 0.002, corner: 1.04, clear: 0.55, lineK: 1.0, lapse: 0, useRef: 1, push: 0.07, slide: true, steadyCap: 1.15, noGaffe: true },
};

// personnalités. Chaque pilote automatique a un caractère tiré d'après sa graine, pour que quatre champions ne roulent pas pareil
const ARCH = [
  { id: "regulier", label: "régulier", risk: -0.6, lat: 0, steady: 0.5, lapseK: 0.3 },
  { id: "prudent", label: "prudent", risk: -1, lat: 0.15, steady: 0.7, lapseK: 0.5 },
  { id: "kamikaze", label: "kamikaze", risk: 1, lat: -0.3, steady: 2.2, lapseK: 3 },
  { id: "droite", label: "colle le bord droit", risk: 0.2, lat: 0.6, steady: 1, lapseK: 1 },
  { id: "gauche", label: "colle le bord gauche", risk: 0.2, lat: -0.6, steady: 1, lapseK: 1 },
  { id: "optimiseur", label: "cherche la trajectoire parfaite", risk: 0.5, lat: 0, steady: 0.35, lapseK: 0.2 },
  { id: "fantasque", label: "fantasque", risk: 0.1, lat: 0.4, steady: 2.6, lapseK: 2.2 },
  { id: "offensif", label: "attaque les dépassements", risk: 0.8, lat: 0.5, steady: 1.2, lapseK: 1.4 },
];
function personaOf(seed) {
  const h = Track.hashSeed("per2" + seed); const a = ARCH[h % ARCH.length]; const r2 = Track.mulberry32(h);
  return Object.assign({}, a, { risk: clamp(a.risk + (r2() - 0.5) * 0.3, -1, 1), lat: clamp(a.lat + (r2() - 0.5) * 0.3, -1, 1) });
}
function applyPersona(th, lv, per) {
  if (!per) return lv;
  // un prodige garde son caractère dans sa façon de doubler et de bloquer, mais roule toujours sur sa meilleure trajectoire
  if (lv.neutral) { th.corner *= 1 + 0.01 * Math.max(0, per.risk); return Object.assign({}, lv, { noise: lv.noise * Math.min(per.steady, lv.steadyCap || 1) }); }
  th.corner *= 1 + 0.07 * per.risk; th.brake *= 1 - 0.12 * per.risk; th.lat = per.lat;
  const st = lv.steadyCap ? Math.min(per.steady, lv.steadyCap) : per.steady;
  return Object.assign({}, lv, { noise: lv.noise * st, lapse: lv.lapse * per.lapseK, pace: lv.pace * (1 + 0.03 * Math.max(lv.steadyCap ? 0 : -1, per.risk)) });
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const wrap = (a) => { while (a > Math.PI) a -= 2 * Math.PI; while (a < -Math.PI) a += 2 * Math.PI; return a; };
const STEP = Track.STEP;

// ---------- limites d'une voiture ----------
// rayon de virage minimal à une vitesse donnée, d'après la loi de rotation du moteur de jeu
const tableCache = {};
function radiusTable(car) {
  if (tableCache[car.id]) return tableCache[car.id];
  const c = (car.cv || 0.68) * car.vmax; const vs = [], rs = [];
  for (let v = 2; v <= car.vmax * 1.7; v += 0.5) { const fall = 1 / (1 + Math.pow(v / c, 1.6) * 0.85); const sf = Math.min(1, v / 6); let w = car.turn * sf * fall; if (car.aLat) w = Math.min(w, car.aLat * 0.97 / v); vs.push(v); rs.push(v / Math.max(1e-3, w)); }
  return (tableCache[car.id] = { vs, rs });
}
function speedForRadius(car, R) {
  const t = radiusTable(car); let lo = 0, hi = t.vs.length - 1; if (R >= t.rs[hi]) return t.vs[hi]; if (R <= t.rs[0]) return t.vs[0];
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t.rs[m] <= R) lo = m; else hi = m; }
  const u = (R - t.rs[lo]) / Math.max(1e-6, t.rs[hi] - t.rs[lo]); return t.vs[lo] + (t.vs[hi] - t.vs[lo]) * u;
}
// une voiture sur un virage relevé tourne comme si sa vitesse de virage était plus haute
const bankCache = {};
function bankCar(car, b) { const q = Math.round(b * 20); const key = car.id + "@" + q; return bankCache[key] || (bankCache[key] = Object.assign({}, car, { id: key, cv: (car.cv || 0.68) * (1 + 1.25 * q / 20), aLat: car.aLat ? car.aLat * (1 + 1.5 * q / 20) : car.aLat })); }
const fallOf = (car, v) => 1 / (1 + Math.pow(Math.abs(v) / (car.vmax * (car.cv || 0.68)), 1.6) * 0.85);

// ---------- trajectoire ----------
const lineCache = new WeakMap();
// choix de voie aux embranchements. Par défaut la voie dont le temps estimé est le plus court
function forkGuess(tr) {
  // rallye. La seconde piste est comparée en longueur, avec le prix de la boue et des bosses
  if (tr.chemin) return (tr.brs || []).map((B) => { let a = 0, b = 0, pa = null, pb = null; for (let i = B.a; i <= B.b; i++) { const q = B.u[i - B.a], x = tr.x[i], z = tr.z[i], x2 = x - Math.cos(tr.h[i]) * q, z2 = z + Math.sin(tr.h[i]) * q; if (pa) { a += Math.hypot(x - pa[0], z - pa[1]); b += Math.hypot(x2 - pb[0], z2 - pb[1]); } pa = [x, z]; pb = [x2, z2]; } return b * (B.mud ? 1.09 : B.deck ? 1.0 : 1.01) < a ? 1 : 0; }).join("");
  return (tr.forks || []).map((f) => {
    const est = [0, 1].map((k) => { let L = 0, px = null, pz = null; for (let i = f.a; i <= f.b; i++) { const g = Track.forkGeo(f, i); const u = k === 0 ? (g.a0 + g.a1) / 2 : (g.b0 + g.b1) / 2; const x = tr.x[i] + -Math.cos(tr.h[i]) * u, z = tr.z[i] + Math.sin(tr.h[i]) * u; if (px != null) L += Math.hypot(x - px, z - pz); px = x; pz = z; }
      const t = f.lanes[k].t; const sl = t === "terre" ? 0.86 : t === "obst" ? 0.88 : t === "etroit" || t === "tunnel" ? 0.96 : t === "saut" ? 0.95 : t === "turbo" ? 1.08 : t === "large" ? 1.02 : t === "corniche" ? 0.9 : t === "tranchee" ? 0.98 : t === "viaduc" ? 1.02 : 1; return L / sl; });
    return est[0] <= est[1] ? 0 : 1;
  }).join("");
}
// raccourcis par les airs. Par défaut on saute si la voiture va assez vite pour passer
function cutGuess(tr, car) { return (tr.cuts || []).map((c) => (car.vmax >= c.vreq * 1.1 ? "1" : "0")).join(""); }
// anneaux turbo. Par défaut le pilote passe dans tous ceux qu'il peut atteindre
function ringGuess(tr) { return (tr.rings || []).map(() => "1").join(""); }
function baseLine(tr, clear, fk, ck, rk) {
  let m = lineCache.get(tr); if (!m) { m = new Map(); lineCache.set(tr, m); }
  fk = fk || ""; ck = ck || ""; rk = rk || ""; const key = Math.round(clear * 10) + "|" + fk + "|" + ck + "|" + rk; if (m.has(key)) return m.get(key);
  const n = tr.n, X = tr.x, Z = tr.z, H = tr.h, W = tr.w; const nx = new Float64Array(n), nz = new Float64Array(n), lo = new Float64Array(n), hi = new Float64Array(n), u = new Float64Array(n), px = Float64Array.from(X), pz = Float64Array.from(Z);
  const FL = Track.FLAG;
  for (let i = 0; i < n; i++) {
    nx[i] = -Math.cos(H[i]); nz[i] = Math.sin(H[i]);
    const c = (tr.flags[i] & FL.NOWALL) ? Math.max(clear, 1.0) : clear; const L = Math.max(0, W[i] - Car.HALF_W - c); lo[i] = -L; hi[i] = L;
    if (tr.flags[i] & FL.MAG) { lo[i] = 0; hi[i] = 0; }
    const ln = Track.laneAt(tr, i); if (ln) { lo[i] = Math.max(lo[i], ln[0]); hi[i] = Math.min(hi[i], ln[1]); if (lo[i] > hi[i]) { const mid = (lo[i] + hi[i]) / 2; lo[i] = hi[i] = mid; } }
  }
  if (tr.chemin) (tr.brs || []).forEach((B, k) => { if (fk.charAt(k) !== "1") return; for (let i = B.a; i <= B.b; i++) { const q = B.u[i - B.a], hw = Math.max(0.15, (B.deck ? 3.3 - 1.75 : B.w - 1.5)) / Math.max(0.5, B.c[i - B.a]), t = Math.min(1, Math.abs(q) / 3); lo[i] = lo[i] * (1 - t) + (q - hw) * t; hi[i] = hi[i] * (1 - t) + (q + hw) * t; if (lo[i] > hi[i]) lo[i] = hi[i] = q; } });
  // embranchements. Le pilote se place du côté de sa voie avant le butoir, puis reste dans la voie et dans son couloir libre
  (tr.forks || []).forEach((f, k) => {
    const side = fk.charAt(k) === "1" ? 1 : 0; let first = -1;
    for (let i = f.a; i <= f.b && i < n; i++) {
      const g = Track.forkGeo(f, i); const mm = Math.max(g.m, 1.3); const c = clear + 0.25 + (f.lanes[side] && f.lanes[side].nw ? 0.55 : 0);
      let a2, b2; if (side === 0) { a2 = (g.m >= 1.2 ? g.a0 : -W[i]) + Car.HALF_W + c; b2 = -mm - Car.HALF_W - c; } else { a2 = mm + Car.HALF_W + c; b2 = (g.m >= 1.2 ? g.b1 : W[i]) - Car.HALF_W - c; }
      if (f.lnObs === side && f.olo && f.olo[i - f.a] != null && g.m >= 1.2) { a2 = Math.max(a2, f.olo[i - f.a] + 0.1); b2 = Math.min(b2, f.ohi[i - f.a] - 0.1); }
      if (i > (f.a + f.b) / 2 && g.m < 1.2) break;
      if (a2 > b2) { const mid = (a2 + b2) / 2; a2 = b2 = mid; }
      lo[i] = a2; hi[i] = b2; if (first < 0) first = i;
    }
    if (first > 0) for (let d = 1; d <= 18; d++) { const j = first - d; if (j < 0) break; lo[j] = Math.max(lo[j], lo[first] - 0.45 * d); hi[j] = Math.min(hi[j], hi[first] + 0.45 * d); if (lo[j] > hi[j]) { const mid = (lo[j] + hi[j]) / 2; lo[j] = hi[j] = mid; } }
  });
  // raccourcis. Pour sauter on se place sur le tremplin bien avant le bord, sinon on reste de l'autre côté
  (tr.cuts || []).forEach((c, k) => {
    const take = ck.charAt(k) === "1"; const mid = (c.u0 + c.u1) / 2, hl = Math.max(0.2, (c.u1 - c.u0) / 2 - Car.HALF_W * 0.7);
    for (let d = 0; d <= 50; d++) { const j = c.lip - d; if (j < 0) break; const sl = Math.max(0, d - 14) * 0.45;
      if (take) { lo[j] = Math.max(lo[j], mid - hl - sl); hi[j] = Math.min(hi[j], mid + hl + sl); }
      else if (d <= 30) { if (c.u0 > 0) hi[j] = Math.min(hi[j], c.u0 - Car.HALF_W - 0.5 + Math.max(0, d - 16) * 0.5); else lo[j] = Math.max(lo[j], c.u1 + Car.HALF_W + 0.5 - Math.max(0, d - 16) * 0.5); }
      if (lo[j] > hi[j]) { const m2 = (lo[j] + hi[j]) / 2; lo[j] = hi[j] = m2; } }
  });
  // anneaux turbo. Le pilote vise le centre de l'anneau, le couloir se resserre en entonnoir avant et après
  (tr.rings || []).forEach((g, k) => {
    if (rk.charAt(k) !== "1" || g.i < 3 || g.i > n - 4 || (tr.flags[g.i] & FL.MAG)) return;
    const half = Math.max(0.35, Math.sqrt(Math.max(0, g.r * g.r - 1.6 * 1.6)) - 0.9);
    for (let d = -22; d <= 10; d++) { const j = g.i + d; if (j < 0 || j >= n || (tr.flags[j] & FL.MAG)) continue; const sl = Math.max(0, Math.abs(d) - 2) * (d < 0 ? 0.35 : 0.6);
      const a2 = Math.max(lo[j], g.u - half - sl), b2 = Math.min(hi[j], g.u + half + sl); if (a2 <= b2) { lo[j] = a2; hi[j] = b2; } }
  });
  // entonnoir. Avant et après un obstacle le couloir se resserre progressivement, pour avoir le temps de se placer
  { const lo0 = Float64Array.from(lo), hi0 = Float64Array.from(hi);
    for (let i = 0; i < n; i++) {
      const L = Math.max(0, W[i] - Car.HALF_W - clear); if (!(lo0[i] > -L + 0.05 || hi0[i] < L - 0.05) || (tr.flags[i] & FL.MAG)) continue; if (!Track.laneAt(tr, i)) continue;
      for (let d = 1; d <= 16; d++) for (const j of [i - d, i + d]) { if (j < 0 || j >= n || (tr.flags[j] & FL.MAG)) continue; lo[j] = Math.max(lo[j], lo0[i] - 0.4 * d); hi[j] = Math.min(hi[j], hi0[i] + 0.4 * d); }
    }
    for (let i = 0; i < n; i++) if (lo[i] > hi[i]) { const mid = (lo[i] + hi[i]) / 2; lo[i] = hi[i] = mid; } }
  const iters = n > 1500 ? 140 : 220;
  for (let it = 0; it < iters; it++) {
    for (let i = 2; i < n - 2; i++) {
      const dx = (4 * (px[i - 1] + px[i + 1]) - (px[i - 2] + px[i + 2])) / 6, dz = (4 * (pz[i - 1] + pz[i + 1]) - (pz[i - 2] + pz[i + 2])) / 6;
      let t = (dx - X[i]) * nx[i] + (dz - Z[i]) * nz[i]; t = clamp(t, lo[i], hi[i]); u[i] = u[i] * 0.4 + t * 0.6; u[i] = clamp(u[i], lo[i], hi[i]); px[i] = X[i] + nx[i] * u[i]; pz[i] = Z[i] + nz[i] * u[i];
    }
  }
  const res = { u, nx, nz, lo, hi }; m.set(key, res); return res;
}

// inspiration. transforme les images enregistrées d'une course en profil latéral et en vitesse selon l'indice du circuit
function refFromFrames(tr, frames) {
  if (!frames || frames.length < 24) return null; if (tr.piste) return ref3(tr, frames); const n = tr.n; const nF = frames.length / 8;
  const u = new Float32Array(n), v = new Float32Array(n), ok = new Uint8Array(n); let k = 0; let cnt = 0;
  for (let i = 3; i < n - 3; i++) {
    while (k < nF - 1 && frames[(k + 1) * 8 + 7] < i) k++; if (k >= nF - 1) break;
    const a = frames[k * 8 + 7], b = frames[(k + 1) * 8 + 7]; if (b < a || b - a > 12) continue; const t = b > a ? clamp((i - a) / (b - a), 0, 1) : 0;
    const x = frames[k * 8] + (frames[(k + 1) * 8] - frames[k * 8]) * t, z = frames[k * 8 + 2] + (frames[(k + 1) * 8 + 2] - frames[k * 8 + 2]) * t;
    if (tr.flags[i] & Track.FLAG.MAG) continue; const hh = tr.h[i]; u[i] = (x - tr.x[i]) * -Math.cos(hh) + (z - tr.z[i]) * Math.sin(hh);
    v[i] = Math.hypot(frames[(k + 1) * 8] - frames[k * 8], frames[(k + 1) * 8 + 2] - frames[k * 8 + 2]) / 0.1; ok[i] = 1; cnt++;
  }
  if (cnt < n * 0.5) return null;
  // lissage
  const u2 = Float32Array.from(u), v2 = Float32Array.from(v); for (let it = 0; it < 2; it++) for (let i = 4; i < n - 4; i++) if (ok[i]) { u2[i] = (u[i - 1] + 2 * u[i] + u[i + 1]) / 4; v2[i] = (v[i - 2] + v[i - 1] + 2 * v[i] + v[i + 1] + v[i + 2]) / 6; }
  return { u: u2, v: v2, ok };
}

// construit la trajectoire et les vitesses cibles pour un jeu de paramètres
function buildPlan(tr, car, th, ref) {
  if (tr.piste) return plan3(tr, car, th, ref);
  const n = tr.n; const base = baseLine(tr, th.clear, th.fk, th.ck, th.rk); const X = tr.x, Z = tr.z;
  const lx = new Float64Array(n), lz = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    let u = base.u[i] * th.lineK;
    if (ref && th.refBlend > 0 && ref.ok[i]) { u = u * (1 - th.refBlend) + clamp(ref.u[i], base.lo[i] - th.clear * 0.5, base.hi[i] + th.clear * 0.5) * th.refBlend; }
    if (th.lat) u += th.lat * 0.55 * (base.hi[i] - base.lo[i]) / 2;
    u = clamp(u, base.lo[i], base.hi[i]);
    lx[i] = X[i] + base.nx[i] * u; lz[i] = Z[i] + base.nz[i] * u;
  }
  // courbure de la ligne sur 4 m de chaque côté
  const kap = new Float64Array(n);
  for (let i = 2; i < n - 2; i++) {
    const ax = lx[i - 2], az = lz[i - 2], bx = lx[i], bz = lz[i], cx = lx[i + 2], cz = lz[i + 2];
    const cross = Math.abs((bx - ax) * (cz - az) - (bz - az) * (cx - ax)); const d = Math.hypot(bx - ax, bz - az) * Math.hypot(cx - bx, cz - bz) * Math.hypot(cx - ax, cz - az);
    kap[i] = d > 1e-6 ? 2 * cross / d : 0;
  }
  const ks = new Float64Array(n); for (let i = 0; i < n; i++) { const a = kap[Math.max(0, i - 1)], b = kap[i], c = kap[Math.min(n - 1, i + 1)]; ks[i] = (a + 2 * b + c) / 4; }
  // dans une zone sans gravité la ligne en plan ne veut rien dire, on ne freine pas pour elle
  for (let i = 0; i < n; i++) { if (tr.flags[i] & Track.FLAG.MAG) { for (let q = Math.max(0, i - 2); q <= Math.min(n - 1, i + 2); q++) ks[q] = 0; } }
  const vlimA = new Float64Array(n), vlimB = new Float64Array(n);
  const fmap = tr.forks && tr.forks.length ? Track.forkMap(tr) : null; const carB = car.boostTurn ? Object.assign({}, car, { id: car.id + "B", turn: car.turn * car.boostTurn }) : null;
  const bphG = ((Track.BIOMES[tr.biome] || {}).phys || {}).grip || 1; const bphW = ((Track.BIOMES[tr.biome] || {}).phys || {}).wet || 0; const rgk = tr.rally ? (bphG >= 1 ? 1 : 0.35 + 0.65 * bphG) * (1 - 0.1 * bphW) : 1;
  for (let i = 0; i < n; i++) {
    let s = tr.surf[i]; let cap = car.vmax; let cf = 1; let nwL = false;
    if (fmap && fmap[i] >= 0 && (tr.flags[i] & Track.FLAG.FORK)) { const ln = tr.forks[fmap[i]].lanes[(th.fk || "").charAt(fmap[i]) === "1" ? 1 : 0]; if (ln && ln.s) s = ln.s; if (ln && ln.nw) nwL = true; }
    if (tr.chemin && tr.brs) for (let k = 0; k < tr.brs.length; k++) if (i >= tr.brs[k].a && i <= tr.brs[k].b && (th.fk || "").charAt(k) === "1") s = tr.brs[k].surf;
    if (s === 1) { cap *= 0.93; cf = clamp(th.dirtK * (0.72 + 0.3 * car.dirt), 0.4, 1.2); } else if (s === 8) { cap *= 0.97; cf = clamp(th.dirtK * (0.8 + 0.25 * car.dirt), 0.4, 1.2); } else if (s === 9) { cap *= 0.9; cf = clamp(th.dirtK * (0.6 + 0.3 * car.dirt), 0.4, 1.2); } else if (s === 10) { cap *= 0.96; cf = clamp(th.dirtK * (0.7 + 0.3 * car.dirt), 0.4, 1.2); } else if (s === 4) { cap *= 0.62; cf = 0.9; } else if (s === 2) cf = clamp(th.iceK * (0.35 + 1.1 * car.ice), 0.3, 1.1);
    if (tr.rally) { if (s === 7) { cap *= 0.8; cf = 0.78; } let rg = rgk; if (tr.chemin) { const zph = tr.zphys[tr.zn[i]] || {}; const zg = zph.grip || 1; rg = (zg >= 1 ? 1 : 0.35 + 0.65 * zg) * (1 - 0.1 * (zph.wet || 0)); } cf *= rg; }
    const bkI = tr.bank ? Math.abs(tr.bank[i]) : 0; const carK = bkI > 0.02 ? bankCar(car, bkI) : car;
    let vc = ks[i] > 1e-4 ? speedForRadius(carK, 1 / ks[i]) * th.corner * cf : 1e9; if (((tr.flags[i] & Track.FLAG.NOWALL) || nwL) && vc < 1e8) vc *= 0.8;
    // une voiture qui braque moins pendant un turbo (boostTurn) a une vitesse de virage sous turbo plus basse
    let vcB = vc; if (carB && ks[i] > 1e-4) { vcB = speedForRadius(carB, 1 / ks[i]) * th.corner * cf; if (tr.flags[i] & Track.FLAG.NOWALL) vcB *= 0.8; }
    let vr = 1e9; if (ref && th.refSpeed > 0 && ref.ok[i]) vr = th.refSpeed * ref.v[i];
    if (tr.flags[i] & Track.FLAG.NOWALL) cap *= 0.72;
    vlimA[i] = Math.min(cap * 1.02, Math.max(vc, Math.min(vr, vc * 1.35))); vlimB[i] = Math.min(cap * 1.3, Math.max(vcB, Math.min(vr, vcB * 1.35)));
  }
  const dec = car.brake * th.brake; const profA = new Float64Array(n), profB = new Float64Array(n);
  for (const [lim, prof] of [[vlimA, profA], [vlimB, profB]]) {
    prof[n - 1] = lim[n - 1];
    for (let i = n - 2; i >= 0; i--) { const d = Math.hypot(lx[i + 1] - lx[i], lz[i + 1] - lz[i]); prof[i] = Math.min(lim[i], Math.sqrt(prof[i + 1] * prof[i + 1] + 2 * dec * d)); }
  }
  // un saut demande une vitesse minimale au bord. Le pilote ne freine jamais avant la réception
  const gapMin = new Float64Array(n);
  (tr.gaps || []).forEach((g) => { const need = Math.min(car.vmax * 0.97, g.vreq * 1.1 + 1.5); for (let i = Math.max(0, g.cp - 1); i <= Math.min(n - 1, g.land + 8); i++) { gapMin[i] = Math.max(gapMin[i], need); } });
  (tr.ponts || []).forEach((p) => { if (!(p.G > 0) || (p.br >= 0 && (th.fk || "").charAt(p.br) !== "1")) return; for (let i = Math.max(0, Math.floor(p.a) - 6); i <= p.g1; i++) gapMin[i] = Math.max(gapMin[i], 21); });
  (tr.cuts || []).forEach((c, k) => { if ((th.ck || "").charAt(k) !== "1") return; const need = Math.min(car.vmax * 0.985, c.vreq * 1.05 + 0.8); for (let i = Math.max(0, c.lip - 34); i <= Math.min(n - 1, c.lip + 2); i++) gapMin[i] = Math.max(gapMin[i], need); });
  return { lx, lz, profA, profB, gapMin, ck: th.ck || "" };
}

// ---------- pilotage ----------
function pointAt(L, ti) { const i = Math.floor(ti); const t = ti - i; const j = Math.min(L.lx.length - 1, i + 1); return [L.lx[i] + (L.lx[j] - L.lx[i]) * t, L.lz[i] + (L.lz[j] - L.lz[i]) * t]; }
function drive(r, L, th, lv, rnd, mem) {
  if (r.tr.piste) return drive3(r, L, th, lv, rnd, mem);
  // un raccourci raté, le pilote ne le retente plus et reprend le détour
  if (mem.cutK != null && r.cut < 0) { if (r.resets > mem.cutRs) mem.L = buildPlan(r.tr, r.car, Object.assign({}, th, { ck: (th.ck || "").replace(/1/g, "0") }), null); mem.cutK = null; }
  if (r.tr.chemin && th.fk && r.resets > (mem.brR || 0)) { mem.brR = r.resets; const q = (r.tr.brs || []).findIndex((B) => (mem.lastI || 0) > B.a - 4 && (mem.lastI || 0) < B.b + 4); if (q >= 0 && th.fk.charAt(q) === "1") { th = mem.th = Object.assign({}, mem.th || th, { fk: (mem.th || th).fk.slice(0, q) + "0" + (mem.th || th).fk.slice(q + 1) }); mem.L = buildPlan(r.tr, r.car, th, null); } } mem.lastI = r.idx;
  if (mem.L) L = mem.L;
  const tr = r.tr, car = r.car; const n = tr.n; const spd = Math.hypot(r.vx, r.vz); const fx = Math.sin(r.hd), fz = Math.cos(r.hd); const vf = r.vx * fx + r.vz * fz;
  const idx = Math.min(n - 3, Math.max(0, r.idx));
  const Ld = th.look0 + (th.lookK + (car.bike ? 0.07 : 0)) * Math.max(vf, 0);
  const ti = Math.min(n - 2, idx + Ld / STEP); let T = pointAt(L, ti);
  // avant un raccourci qu'il compte prendre, le pilote vise l'axe du saut pour décoller bien droit
  if (L.ck && tr.cuts) for (let q = 0; q < tr.cuts.length; q++) { const c = tr.cuts[q]; if (L.ck.charAt(q) !== "1" || idx < c.lip - 32 || idx > c.lip + 0.6) continue;
    const cfx = Math.sin(c.h), cfz = Math.cos(c.h), crx = -Math.cos(c.h), crz = Math.sin(c.h); const mid = (c.u0 + c.u1) / 2; const along = (r.x - c.ax) * cfx + (r.z - c.az) * cfz; const a2 = along + Math.max(6, Ld);
    T = [c.ax + crx * mid + cfx * a2, c.az + crz * mid + cfz * a2]; }
  // pilotes voisins. Le pilote bloque celui qui le suit, évite de percuter celui qui le précède et sort de sa trajectoire s'il vient d'être touché
  let nbCap = 99, nbShift = 0;
  if (mem.nb && mem.nb.length && !r.rail && !r.air && r.cut < 0 && mem.react > 0) {
    const cx = Math.cos(r.hd), cz = -Math.sin(r.hd); const hw = Math.max(0, (tr.w[Math.min(n - 1, idx)] || 6) - 3.2);
    for (let q = 0; q < mem.nb.length; q++) {
      const o = mem.nb[q]; const rx = o.x - r.x, rz = o.z - r.z; const f = rx * fx + rz * fz, l = rx * cx + rz * cz; const al = Math.abs(l); const sg = l >= 0 ? 1 : -1; const ovf = o.vx * fx + o.vz * fz;
      if (f < -2 && f > -15 && al < 3.6 && ovf > vf - 4) nbShift += sg * Math.min(1.6, 3.8 - al) * mem.react * (mem.block || 0.6);
      else if (f > 1.5 && f < 11 && al < 2.8) { nbShift -= sg * Math.min(1.5, 3 - al) * mem.react; if (vf > ovf + 1 && f < 7) nbCap = Math.min(nbCap, ovf + 3 + f * 0.5); }
    }
    nbShift = clamp(nbShift, -hw, hw) * Math.min(1, hw / 1.4); if (Math.abs(nbShift) > 0.05) { const ux = cx, uz = cz; T = [T[0] + ux * nbShift, T[1] + uz * nbShift]; }
  }
  const dx = T[0] - r.x, dz = T[1] - r.z; const dist = Math.max(2, Math.hypot(dx, dz)); const ang = Math.atan2(dx, dz);
  const hA = wrap(ang - r.hd); const vA = spd > 6 && vf > 0 ? wrap(ang - Math.atan2(r.vx, r.vz)) : hA; const alpha = hA * (1 - th.slipMix) + vA * th.slipMix;
  let steer;
  if (r.cut >= 0) { mem.cutK = r.cut; mem.cutRs = r.resets; const c = tr.cuts[r.cut]; return { steer: clamp(-wrap(c.h - r.hd) * 2.5, -1, 1), thr: 1, brk: 0, rst: 0 }; }
  if (r.rail) { const u = -r.ux; const psiT = clamp(0.12 * u, -0.3, 0.3); steer = clamp(-(psiT - r.hd) * 3, -1, 1); mem.sat = false; }
  else if (vf < 7) steer = clamp(-alpha * 2.2, -1, 1);
  else { const omega = 2 * vf * Math.sin(alpha) / dist; let wmax = car.turn * fallOf(car, vf); if (car.aLat) wmax = Math.min(wmax, car.aLat * 0.97 / Math.max(1, vf)); steer = -th.sg * omega / Math.max(0.15, wmax); mem.sat = Math.abs(steer) > 1.08; if (th.slideK > 0 && vf > 18 && Math.abs(steer) > th.slideOn && !r.air) { steer *= 1 + th.slideK; mem.sat = false; } if (car.bike && !r.air) { steer = clamp(steer, -1, 1); steer += (steer - (r.ln || 0) / car.LM) * 1.1; } else if (car.bike) steer = 0; steer = clamp(steer, -1, 1); }
  mem.noise = mem.noise * 0.96 + (rnd() - 0.5) * lv.noise * 0.5; steer = clamp(steer + mem.noise, -1, 1);
  const ia = Math.min(n - 2, idx + Math.max(0, vf) * 0.12 / STEP); const prof = r.boostT > 0 ? L.profB : L.profA; const k0 = Math.floor(ia); const vt0 = prof[k0] + (prof[k0 + 1] - prof[k0]) * (ia - k0);
  let vt = vt0 * mem.pace; if (mem.sat) vt *= 0.93; if (L.gapMin[k0] > vt) vt = L.gapMin[k0];
  if (nbCap < vt) vt = Math.max(nbCap, vt * 0.7);
  if (mem.stun > 0) { mem.stun--; vt *= 0.8 + 0.2 * (1 - mem.stun / (mem.stunLen || 1)); steer = clamp(steer * (0.6 + 0.4 * (1 - mem.stun / (mem.stunLen || 1))), -1, 1); }
  let thr = 0, brk = 0;
  if (mem.lapse > 0) { mem.lapse--; thr = 0; } else if (lv.lapse && rnd() < lv.lapse) mem.lapse = 12 + Math.floor(rnd() * 30);
  else { if (vf < vt - 0.25) thr = 1; else if (vf > vt + th.dvHi) brk = 1; }
  if (vf < 1.5 && r.tick < 20) thr = 1;
  if (spd < 1.2 && r.tick > 90) mem.stuck++; else if (!mem.rev) mem.stuck = 0;
  // coincé contre un obstacle ou un mur. On recule un instant en braquant de l'autre côté avant de renoncer
  if (mem.rev > 0) { mem.rev--; thr = 0; brk = 1; steer = -mem.revSteer; if (mem.rev === 0) mem.stuck = 20; }
  else if (mem.stuck > 50 && mem.tries < 3) { mem.rev = 50; mem.revSteer = steer; mem.tries++; mem.stuck = 0; }
  let rst = 0; if (mem.stuck > 110) { rst = 1; mem.stuck = 0; mem.tries = 0; }
  const gf = mem.gaffe; if (gf && !r.rail && !r.air) { if (gf.t < 0 && r.idx >= gf.idx && vf > 18) gf.t = r.tick; if (gf.t >= 0 && r.tick - gf.t < gf.len) { steer = clamp(steer + gf.dir * 0.9, -1, 1); if (r.tick - gf.t < gf.len * 0.5) brk = 0, thr = 1; } }
  return { steer, thr, brk, rst };
}

// ============================================================
// MODE COURSE, route en 3D. Le pilote raisonne dans le plan de la route, à plat comme à l'envers
// ============================================================
const FL3 = Track.FLAG; const line3 = new WeakMap(); const SF3 = Piste.newFrame();
// courbures de la ligne centrale. kr vers la droite dans le plan de la route, kn vers le dessus (la route écrase la voiture quand elle est positive)
function geo3(tr) {
  let m = line3.get(tr); if (m) return m; const H = tr.piste.H, n = tr.n; const kr = new Float64Array(n), kn = new Float64Array(n), sy = new Float64Array(n), uy = new Float64Array(n);
  for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), d = (b - a) * STEP; const dx = H.TX[b] - H.TX[a], dy = H.TY[b] - H.TY[a], dz = H.TZ[b] - H.TZ[a]; const rx = H.TY[i] * H.UZ[i] - H.TZ[i] * H.UY[i], ry = H.TZ[i] * H.UX[i] - H.TX[i] * H.UZ[i], rz = H.TX[i] * H.UY[i] - H.TY[i] * H.UX[i]; kr[i] = (dx * rx + dy * ry + dz * rz) / d; kn[i] = (dx * H.UX[i] + dy * H.UY[i] + dz * H.UZ[i]) / d; sy[i] = ry; uy[i] = H.UY[i]; }
  m = { kr, kn, sy, uy, lines: new Map() }; line3.set(tr, m); return m;
}
// tapis et anneaux que le pilote peut viser, un caractère chacun, 1 pour les prendre
const padGuess = (tr, lv) => (tr.pads || []).map((p) => (lv && lv.evals < 10 && Math.abs(p.u0 + p.u1) > 12 ? "0" : "1")).join("");
const fork3 = (tr) => (tr.forks || []).map((f) => { const t = f.lanes[f.side].t; return t === "turbo" || t === "saut" ? String(f.side) : String(1 - f.side); }).join("");
function line3For(tr, clear, fk, ck, rk, pk) {
  const G = geo3(tr); const key = Math.round(clear * 10) + "|" + fk + "|" + ck + "|" + rk + "|" + pk; if (G.lines.has(key)) return G.lines.get(key);
  const n = tr.n, H = tr.piste.H, W = tr.w; const lo = new Float64Array(n), hi = new Float64Array(n), u = new Float64Array(n);
  for (let i = 0; i < n; i++) { const c = tr.flags[i] & FL3.NOWALL ? Math.max(clear, 1.0) : clear; let L = Math.max(0, W[i] - Car.HALF_W - c); if (H.C[i] > 0.0005) L = Math.min(L, 0.85 / H.C[i]); if (tr.flags[i] & FL3.GAP) L *= 0.6; lo[i] = -L; hi[i] = L; }
  (tr.lanes || []).forEach((l) => { for (let q = 0; q < l.lo.length; q++) { const i = l.a + q; if (i >= n) return; lo[i] = Math.max(lo[i], l.lo[q]); hi[i] = Math.min(hi[i], l.hi[q]); if (lo[i] > hi[i]) lo[i] = hi[i] = (lo[i] + hi[i]) / 2; } });
  const funnel = (i0, i1, a, b, back, sl) => { for (let i = Math.max(0, i0 - back); i <= Math.min(n - 1, i1 + 10); i++) { const d = i < i0 ? i0 - i : i > i1 ? i - i1 : 0; const s = Math.max(0, d - 2) * (i < i0 ? sl : 0.7); const x = Math.max(lo[i], a - s), y = Math.min(hi[i], b + s); if (x <= y) { lo[i] = x; hi[i] = y; } else { const m = clamp((a + b) / 2, lo[i], hi[i]); if (d < 3) lo[i] = hi[i] = m; } } };
  (tr.forks || []).forEach((f, k) => { const s = fk.charAt(k) === "1" ? 1 : 0, w = 12.4; const c = Math.max(0.35, clear * 0.7) + (f.lanes[s].nw ? 0.45 : 0); let first = -1, last = -1; for (let i = f.a; i <= f.b; i++) { const m = f.m[i - f.a]; if (m < 0.4) continue; if (first < 0) first = i; last = i; const a = s ? m + Car.HALF_W + c : -(W[i] - Car.HALF_W - c), b = s ? W[i] - Car.HALF_W - c : -(m + Car.HALF_W + c); lo[i] = Math.min(a, b); hi[i] = Math.max(a, b); if (f.lanes[s].t === "obst") { const cc = (s ? 1 : -1) * (2.6 + (w - 2.6) / 2); (tr.obs || []).forEach((o) => { if (!o.fk || Math.abs(o.i - i) > 2) return; if (o.u < cc) lo[i] = Math.max(lo[i], o.u + o.r + 1.3); else hi[i] = Math.min(hi[i], o.u - o.r - 1.3); }); if (lo[i] > hi[i]) lo[i] = hi[i] = (lo[i] + hi[i]) / 2; } }
    if (first > 0) funnel(first, first, lo[first], hi[first], 24, 0.4); if (last > 0) funnel(last, last, lo[last], hi[last], 0, 0.5); });
  (tr.cuts || []).forEach((c, k) => { const m = (c.u0 + c.u1) / 2, h = Math.max(0.3, (c.u1 - c.u0) / 2 - 1.35); if (ck.charAt(k) === "1") funnel(c.lip - c.len - 14, c.lip, m - h, m + h, 26, 0.45); else if (c.u0 > 0 || m > 0) funnel(c.lip - c.len, c.lip, -99, c.u0 - 1.5, 12, 0.5); else funnel(c.lip - c.len, c.lip, c.u1 + 1.5, 99, 12, 0.5); });
  (tr.pads || []).forEach((p, k) => { if (pk.charAt(k) !== "1" || p.u1 - p.u0 > 6.5) return; const m = (p.u0 + p.u1) / 2, h = (p.u1 - p.u0) / 2; if (m > hi[p.a] + 1 || m < lo[p.a] - 1) { if (H.C[p.a] <= 0.0005) return; if (Math.abs(m) * H.C[p.a] > 1.9) return; for (let i = p.a - 24; i <= p.b + 24; i++) if (i >= 0 && i < n && H.C[i] > 0.0005) { const L = Math.min(W[i] - 1.5, 2.0 / H.C[i]); lo[i] = -L; hi[i] = L; } funnel(p.a, p.b, m - h, m + h, 30, 0.42); } else funnel(p.a, p.b, m - h, m + h, 18, 0.32); });
  (tr.rings || []).forEach((g, k) => { if (rk.charAt(k) !== "1") return; const h = Math.max(0.4, g.r - 1.4); if (tr.flags[g.i] & FL3.GAP) funnel(g.i - 12, g.i, g.u - h, g.u + h, 14, 0.3); else funnel(g.i, g.i, g.u - h, g.u + h, 20, 0.32); });
  // rubans dans le vide, on décolle droit
  for (let i = 1; i < n; i++) if (tr.flags[i] & FL3.GAP && !(tr.flags[i - 1] & FL3.GAP)) funnel(i, i, -2.6, 2.6, 16, 0.25);
  for (let i = 0; i < n; i++) if (lo[i] > hi[i]) lo[i] = hi[i] = (lo[i] + hi[i]) / 2;
  // la trajectoire qui tourne le moins, en se servant de toute la largeur
  // calcul du plus grossier au plus fin, sinon la trajectoire reste collée au milieu de la route
  for (let i = 0; i < n; i++) u[i] = (lo[i] + hi[i]) / 2; const krs = new Float64Array(n);
  for (const st of [12, 6, 3, 1]) {
    const m = Math.floor((n - 1) / st) + 1; if (m < 8) continue; const h2 = st * STEP * st * STEP; const U = new Float64Array(m), LO = new Float64Array(m), HI = new Float64Array(m), K2 = new Float64Array(m);
    for (let q = 0; q < m; q++) { const i = q * st; let k = 0, c = 0; for (let e = -(st >> 1); e <= st >> 1; e++) { const j = i + e; if (j < 0 || j >= n) continue; k += G.kr[j]; c++; } krs[q] = k / c; U[q] = u[i]; let a = lo[i], b = hi[i]; for (let e = -(st >> 1); e <= st >> 1; e++) { const j = i + e; if (j < 0 || j >= n) continue; if (lo[j] > a) a = lo[j]; if (hi[j] < b) b = hi[j]; } if (a > b) { a = lo[i]; b = hi[i]; } LO[q] = a; HI[q] = b; }
    for (let q = 1; q < m - 1; q++) K2[q] = (krs[q - 1] - 2 * krs[q] + krs[q + 1]) * h2; const it = st === 12 ? 260 : st === 6 ? 140 : st === 3 ? 90 : 60;
    for (let q = 0; q < it; q++) { const f = q & 1; for (let e = 2; e < m - 2; e++) { const i = f ? m - 1 - e : e; const t = (4 * (U[i - 1] + U[i + 1]) - (U[i - 2] + U[i + 2]) - K2[i]) / 6; const v = U[i] + (t - U[i]) * 1.5; U[i] = v < LO[i] ? LO[i] : v > HI[i] ? HI[i] : v; } }
    for (let i = 0; i < n; i++) { const x = i / st, a = Math.min(m - 1, Math.floor(x)), b = Math.min(m - 1, a + 1), t = x - a; const v = U[a] + (U[b] - U[a]) * t; u[i] = v < lo[i] ? lo[i] : v > hi[i] ? hi[i] : v; }
  }
  const r = { u, lo, hi }; if (G.lines.size > 60) G.lines.clear(); G.lines.set(key, r); return r;
}
function ref3(tr, frames) {
  const H = tr.piste.H, n = tr.n, nF = frames.length / 8; const u = new Float32Array(n), v = new Float32Array(n), ok = new Uint8Array(n); let cnt = 0, pi = -1, pu = 0, pv = 0;
  for (let k = 0; k < nF - 1; k++) { const x = frames[k * 8], y = frames[k * 8 + 1], z = frames[k * 8 + 2], id = frames[k * 8 + 7]; Piste.locate(tr, H, x, y, z, id, k * 6, SF3); const vv = Math.hypot(frames[k * 8 + 8] - x, frames[k * 8 + 9] - y, frames[k * 8 + 10] - z) / 0.1; const uu = SF3.u; if (pi >= 0 && id > pi && id - pi < 14) for (let i = Math.ceil(pi); i <= id && i < n; i++) { const t = (i - pi) / (id - pi); u[i] = pu + (uu - pu) * t; v[i] = pv + (vv - pv) * t; if (!ok[i]) cnt++; ok[i] = 1; } pi = id; pu = uu; pv = vv; }
  return cnt < n * 0.5 ? null : { u, v, ok };
}
// vitesse la plus haute tenable avec cette courbure, compte tenu du poids que la route donne à la voiture
function cornerSpeed(car, k, kn, uy, sy, g, grip) {
  const ak = Math.abs(k); if (ak < 1e-4) return 1e9; const side = -g * sy * (k > 0 ? 1 : -1); let best = 7;
  for (let v = 9; v < 98; v += 2.5) { const ld = clamp((g * uy + v * v * (kn + Piste.DF)) / g, 0, 3); const cap = car.aLat * grip * Car.gripOf(ld) * 0.97; const tk = Math.max(0.4, 1 + 0.32 * (ld - 1) * (ld > 1 ? 1 : 0.8)); const q = v / (car.vmax * (car.cv || 0.68) * tk); const w = car.turn / (1 + q * Math.sqrt(q) * (0.93 + 0.07 * q) * 0.85); if (v * v * ak - side > cap || v * ak > w * 0.97) break; best = v; }
  return best;
}
function plan3(tr, car, th, ref) {
  const n = tr.n, G = geo3(tr), H = tr.piste.H, g = tr.piste.g; const base = line3For(tr, th.clear, th.fk || "", th.ck || "", th.rk || "", th.pk || ""); const u = new Float64Array(n);
  for (let i = 0; i < n; i++) { let a = base.u[i] * th.lineK; if (ref && th.refBlend > 0 && ref.ok[i]) a = a * (1 - th.refBlend) + clamp(ref.u[i], base.lo[i] - th.clear * 0.5, base.hi[i] + th.clear * 0.5) * th.refBlend; if (th.lat) a += th.lat * 0.5 * (base.hi[i] - base.lo[i]) / 2; u[i] = clamp(a, base.lo[i], base.hi[i]); }
  // un pilote qui coupe moins large doit quand même se décaler à temps devant un obstacle
  (tr.obs || []).forEach((o) => { if (o.fk) return; const R = o.r + 1.55; for (let e = -2; e <= 2; e++) { const j = o.i + e; if (j < 0 || j >= n || Math.abs(u[j] - o.u) >= R) continue; const sd = Math.abs(base.u[j] - o.u) > 0.3 ? (base.u[j] > o.u ? 1 : -1) : u[j] > o.u ? 1 : -1; u[j] = clamp(o.u + sd * R, -tr.w[j] + 1.6, tr.w[j] - 1.6); } for (const dir of [-1, 1]) for (let q = 1; q < 16; q++) { const j = o.i + dir * (2 + q), p = j - dir; if (j < 0 || j >= n) break; const m = 0.42; if (u[j] > u[p] + m) u[j] = u[p] + m; else if (u[j] < u[p] - m) u[j] = u[p] - m; else break; } });
  const A = new Float64Array(n), B = new Float64Array(n); const ph = (Track.BIOMES[tr.biome] || {}).phys || {}; const pg = ph.grip || 1; const D2 = 2 * STEP;
  for (let i = 0; i < n; i++) {
    const a = Math.max(0, i - 2), b = Math.min(n - 1, i + 2); const upp = i > 1 && i < n - 2 ? (u[b] - 2 * u[i] + u[a]) / (D2 * D2) : 0; const k = (G.kr[a] + 2 * G.kr[i] + G.kr[b]) / 4 / (1 - clamp(u[i] * G.kr[i], -0.5, 0.5)) + upp;
    let cap = car.vmax * 1.02, gr = pg; const s = tr.surf[i]; if (s === 1) { gr = clamp(th.dirtK * (0.35 + 0.65 * car.dirt), 0.4, 1.1); cap *= 0.93; } else if (s === 2) gr = clamp(th.iceK * (0.35 + 0.65 * car.ice), 0.25, 0.9); else if (s === 4) { cap *= 0.62; gr = 0.93; }
    const kn = (G.kn[a] + 2 * G.kn[i] + G.kn[b]) / 4; let vc = cornerSpeed(car, k, kn, G.uy[i], G.sy[i], g, gr) * th.corner; if (tr.flags[i] & FL3.NOWALL && vc < 1e8) vc *= 0.86; if (tr.flags[i] & FL3.GAP) vc = 1e9;
    let vr = 0; if (ref && th.refSpeed > 0 && ref.ok[i]) vr = th.refSpeed * ref.v[i]; const lim = Math.max(vc, Math.min(vr, vc * 1.3)); A[i] = Math.min(cap * (H.TY[i] < -0.12 ? 1.7 : 1), lim); B[i] = Math.min(cap * 1.75, lim);
  }
  const dec = car.brake * th.brake; for (const P of [A, B]) for (let i = n - 2; i >= 0; i--) { const d = Math.max(6, dec * clamp(0.7 + 0.3 * (G.uy[i] + P[i] * P[i] * G.kn[i] / g), 0.3, 1.5) + g * H.TY[i]); P[i] = Math.min(P[i], Math.sqrt(P[i + 1] * P[i + 1] + 2 * d * STEP)); }
  // l'élan demandé par un bloc. Le pilote garde le pied dedans depuis la ligne d'élan jusqu'à la fin du bloc
  const need = new Float64Array(n); const bl = tr.piste.blocs; bl.forEach((b, q) => { if (!b.vreq) return; const v = Math.min(Math.max(b.vreq * 1.1 + 2, b.k === "vide" ? 0 : 40), 74); let a = b.a; for (let e = q - 1; e >= 0 && q - e < 4; e--) if (bl[e].k === "elan" || bl[e].k === "rampe") a = bl[e].a; const end = b.k === "vide" ? b.b + 4 : Math.floor(b.a + (b.b - b.a) * (b.k === "mur" ? 0.75 : b.k === "vrille" ? 0.9 : 0.6)); for (let i = a; i <= Math.min(n - 1, end); i++) need[i] = Math.max(need[i], v); });
  (tr.cuts || []).forEach((c, k) => { if ((th.ck || "").charAt(k) === "1") for (let i = Math.max(0, c.lip - 40); i <= c.lip; i++) need[i] = Math.max(need[i], 80); });
  return { u, A, B, need, p3: true, ck: th.ck || "" };
}
// le rythme d'un pilote joue à plein dans les virages, moins en ligne droite où tout le monde sait garder le pied dedans
// un couple par niveau, l'effet en virage puis en ligne droite
const PACE_X = { debutant: [0.1, 0.4], moyen: [0.3, 0.52], champion: [0.06, 0.22], prodige: [0.1, 0.3] };
function drive3(r, L, th, lv, rnd, mem) {
  const tr = r.tr, H = tr.piste.H, car = r.car, n = tr.n; if (mem.cutK != null && r.resets > mem.cutRs) { mem.L = plan3(tr, car, Object.assign({}, th, { ck: (th.ck || "").replace(/1/g, "0") }), null); mem.cutK = null; } if (mem.L) L = mem.L;
  if (L.ck && tr.cuts.length && r.air) tr.cuts.forEach((c, k) => { if (L.ck.charAt(k) === "1" && Math.abs(r.idx - c.lip) < 4) { mem.cutK = k; mem.cutRs = r.resets; } });
  const spd = Math.sqrt(r.vx * r.vx + r.vy * r.vy + r.vz * r.vz); const vf = r.vx * r.fx + r.vy * r.fy + r.vz * r.fz; const rx = r.fy * r.nz - r.fz * r.ny, ry = r.fz * r.nx - r.fx * r.nz, rz = r.fx * r.ny - r.fy * r.nx;
  const idx = clamp(r.idx, 0, n - 3); const Ld = th.look0 + (th.lookK + (car.bike ? 0.1 : 0)) * Math.max(vf, 0); // une moto se prépare plus tôt
  const ti = Math.min(n - 2, idx + Ld / STEP), k = Math.floor(ti); let ut = L.u[k] + (L.u[k + 1] - L.u[k]) * (ti - k);
  let nbCap = 99; if (mem.nb && mem.nb.length && !r.rail && !r.air && mem.react > 0) { const hw = Math.max(0, tr.w[Math.floor(idx)] - 3.2); let sh = 0; for (const o of mem.nb) { const dx = o.x - r.x, dz = o.z - r.z; const f = dx * r.fx + dz * r.fz, l = dx * rx + dz * rz, al = Math.abs(l), sg = l >= 0 ? 1 : -1, ov = o.vx * r.fx + o.vz * r.fz; if (f < -2 && f > -15 && al < 3.6 && ov > vf - 4) sh += sg * Math.min(1.6, 3.8 - al) * mem.react * (mem.block || 0.6); else if (f > 1.5 && f < 11 && al < 2.8) { sh -= sg * Math.min(1.5, 3 - al) * mem.react; if (vf > ov + 1 && f < 7) nbCap = Math.min(nbCap, ov + 3 + f * 0.5); } } ut = clamp(ut + clamp(sh, -hw, hw) * Math.min(1, hw / 1.4), -tr.w[k] + 1.5, tr.w[k] - 1.5); }
  Piste.surface(tr, H, ti, ut, r.tick, SF3); const dx = SF3.px - r.x, dy = SF3.py - r.y, dz = SF3.pz - r.z; const lat = dx * rx + dy * ry + dz * rz, fw = dx * r.fx + dy * r.fy + dz * r.fz, dist = Math.max(2, Math.hypot(lat, fw)); const sinH = lat / dist, vl = r.vx * rx + r.vy * ry + r.vz * rz, sinV = spd > 6 && vf > 0 ? sinH - vl / spd : sinH; const al = fw < 0 ? (lat >= 0 ? 1 : -1) : sinH * (1 - th.slipMix) + sinV * th.slipMix;
  let steer; if (vf < 7) steer = clamp(al * 2.4, -1, 1);
  else { const ld = clamp(r.loadG, 0, 3), tk = Math.max(0.4, 1 + 0.32 * (ld - 1) * (ld > 1 ? 1 : 0.8)), q = vf / (car.vmax * (car.cv || 0.68) * tk); let wm = car.turn / (1 + q * Math.sqrt(q) * (0.93 + 0.07 * q) * 0.85); wm = Math.min(wm, car.aLat * Car.gripOf(ld) / vf); steer = th.sg * 2 * vf * al / dist / Math.max(0.15, wm); if (r.magK) steer -= Piste.curveAt(H, r.idx, r.u) * vf / Math.max(0.15, wm); mem.sat = Math.abs(steer) > 1.12; if (th.slideK > 0 && vf > 18 && Math.abs(steer) > th.slideOn && !r.air) { steer *= 1 + th.slideK; mem.sat = false; } if (car.bike) { steer = clamp(steer, -1, 1); steer += (steer - (r.ln || 0) / car.LM) * 1.5; } steer = clamp(steer, -1, 1); }
  mem.noise = mem.noise * 0.96 + (rnd() - 0.5) * Math.min(0.32, lv.noise) * (r.rail ? 0.25 : 0.5); steer = clamp(steer + mem.noise, -1, 1);
  const ia = Math.min(n - 2, idx + Math.max(0, vf) * 0.1 / STEP), k0 = Math.floor(ia), pr = r.boostT > 0 || vf > car.vmax ? L.B : L.A; let vt = pr[k0] + (pr[k0 + 1] - pr[k0]) * (ia - k0); { const px = PACE_X[lv.id] || PACE_X.moyen, s = clamp((vt / car.vmax - 0.72) / 0.26, 0, 1); vt *= Math.pow(mem.pace, px[0] + (px[1] - px[0]) * s); } if (mem.sat) vt *= 0.94; const nd = L.need[k0]; if (nd > vt) vt = nd; if (nbCap < vt && !nd) vt = Math.max(nbCap, vt * 0.7);
  if (mem.stun > 0) { mem.stun--; const q = mem.stun / (mem.stunLen || 1); vt *= 1 - 0.2 * q; steer *= 1 - 0.4 * q; }
  let thr = 0, brk = 0; if (mem.lapse > 0 && !nd) { mem.lapse--; } else if (lv.lapse && !nd && rnd() < lv.lapse) mem.lapse = 12 + Math.floor(rnd() * 30); else if (vf < vt - 0.25) thr = 1; else if (vf > vt + th.dvHi) brk = 1; if (r.air) { thr = 1; brk = 0; }
  // la Toupie se conduit en glisse. Un petit coup de frein à l'entrée d'une vraie courbe, puis le volant règle l'angle et la courbe suivie par la voiture
  if ((r.drD || (car.driftCar && lv.id !== "debutant" && !(mem.stun > 0))) && !r.air && !r.magK) {
    const want = 2 * spd * (sinH - vl / Math.max(1, spd)) / dist; // rotation voulue de la trajectoire, vers la droite
    if (r.drD) { const d = r.drD, need = -want * d, ab = clamp(Math.atan2(vl, vf) * d, 0, 0.8), full = car.aLat * Car.gripOf(clamp(r.loadG, 0, 3)) * (0.92 + 0.5 * ab) / Math.max(13, spd); let into = (need / full - 0.42) / 0.58; if (Math.abs(want) < 0.34) into = 0; else if (into < 0.14) into = need < full * 0.16 ? (need < -0.5 ? -1 : need < -0.12 ? -0.5 : 0) : 0.16; steer = clamp(-d * clamp(into, -1, 1) + mem.noise * 0.4, -1, 1); thr = spd < vt * 1.06 ? 1 : 0; brk = spd > vt * 1.2 ? 1 : 0; }
    else if (!nd && spd > 21 && r.tick - (mem.drT || -99) > 50) { let c = 0, m = 0; for (let q = 3; q < 12; q++) { const j = Math.min(n - 3, k0 + Math.round(q * spd / 24)); c += Piste.curveAt(H, j, 0); m++; } c /= m; const c0 = Piste.curveAt(H, Math.min(n - 3, k0 + 3), 0); const lat2 = spd * spd * Math.abs(c); if (lat2 > car.aLat * 0.72 && Math.abs(r.u) < tr.w[Math.floor(idx)] - 2.6 && c * c0 > 0 && Math.abs(want) > 0.45 && !Car.noDrift(tr, k0 + 14) && !Car.noDrift(tr, k0)) { mem.drK = 5; mem.drT = r.tick; mem.drS = want > 0 ? 1 : -1; } }
    if (mem.drK > 0) { mem.drK--; if (!r.drD) { steer = mem.drS; brk = 1; thr = 0; } }
  }
  if (vf < 1.5 && r.tick < 20) thr = 1; if (spd < 1.2 && r.tick > 90) mem.stuck++; else if (!mem.rev) mem.stuck = 0;
  if (r.tick % 45 === 0) { if (mem.pi != null && r.tick > 200 && !mem.rev && Math.abs(r.idx - mem.pi) < 2.2) { mem.jam = (mem.jam || 0) + 1; if (mem.jam === 1) mem.stuck = 45; else if (mem.jam >= 3) { mem.jam = 0; mem.stuck = 70; mem.tries = 1; } } else mem.jam = 0; mem.pi = r.idx; }
  if (mem.rev > 0) { mem.rev--; thr = 0; brk = 1; steer = -mem.revSteer; if (mem.rev === 0) mem.stuck = 20; } else if (mem.stuck > 40 && mem.tries < 1) { mem.rev = 50; mem.revSteer = steer; mem.tries++; mem.stuck = 0; } let rst = 0; if (mem.stuck > 64) { rst = 1; mem.stuck = 0; mem.tries = 0; }
  const gf = mem.gaffe; if (gf && !r.rail && !r.air) { if (gf.t < 0 && r.idx >= gf.idx && vf > 18 && !nd) gf.t = r.tick; if (gf.t >= 0 && r.tick - gf.t < gf.len) { steer = clamp(steer + gf.dir * 0.9, -1, 1); if (r.tick - gf.t < gf.len * 0.5) { brk = 0; thr = 1; } } }
  return { steer, thr, brk, rst };
}

// ---------- réglage par essais ----------
const TH0 = { corner: 1.0, clear: 0.7, lineK: 0.9, look0: 5, lookK: 0.22, sg: 1.1, brake: 0.85, dvHi: 1.5, slipMix: 0.4, iceK: 1, dirtK: 1, refBlend: 0, refSpeed: 0, slideK: 0, slideOn: 0.6 };
const RANGE = { corner: [0.7, 1.45], clear: [0.1, 2.4], lineK: [0.35, 1.0], look0: [2.5, 9], lookK: [0.06, 0.5], sg: [0.6, 2.2], brake: [0.4, 1.15], dvHi: [0.3, 4], slipMix: [0, 1], iceK: [0.4, 1.8], dirtK: [0.5, 1.5], refBlend: [0, 1], refSpeed: [0, 1.1], slideK: [0, 1.4], slideOn: [0.15, 0.95] };
const gauss = (rnd) => { let s = 0; for (let i = 0; i < 4; i++) s += rnd(); return (s - 2) * 1.7; };

// simule une course avec les paramètres donnés. renvoie la course et les commandes
function run(tr, carId, th, lv, seed, opts) {
  opts = opts || {}; const car = Car.carOn(tr, carId); const rnd = Track.mulberry32(Track.hashSeed("bot" + seed));
  const L = opts.plan || buildPlan(tr, car, th, opts.ref); const r = Car.newRun(tr, carId, { slot: opts.slot || 0, launch: opts.launch, launchFix: opts.launchFix });
  const mem = { noise: 0, stuck: 0, lapse: 0, sat: false, rev: 0, revSteer: 0, tries: 0, pace: opts.pace == null ? 1 : opts.pace, gaffe: gaffeOf(tr, opts.form) }; const maxT = Math.floor((opts.maxSeconds || 240) * 60); const bytes = opts.noBytes ? null : [];
  while (!r.finished && !r.stuck && r.tick < maxT) { const inp = Car.quant(drive(r, L, th, lv, rnd, mem)); if (bytes) bytes.push(Car.packInput(inp)); Car.step(r, inp); }
  return { r, bytes };
}
// une faute franche à un endroit du circuit, seulement les jours sans
function gaffeOf(tr, form) { if (!form || !form.gaffe) return null; return { idx: Math.floor(tr.n * (0.15 + form.gaffe * 0.7)), dir: form.gDir, len: form.gLen, t: -1 }; }
function cost(res, tr) { const r = res.r; if (r.finished) return r.finishTime + r.resets * 6 + r.hits * 0.01; return 400 + (tr.n - r.idx) * 0.5 + r.resets * 6; }

const cacheOf = new WeakMap();
const keyOf = (carId, levelId, refTag) => carId + "|" + levelId + "|" + (refTag || "");
function entry(tr, key) { let m = cacheOf.get(tr); if (!m) { m = new Map(); cacheOf.set(tr, m); } return { get: () => m.get(key), set: (v) => m.set(key, v) }; }
function startTheta(lv, tr, car) { return Object.assign({}, TH0, { corner: TH0.corner * lv.corner, clear: lv.clear, lineK: lv.lineK, fk: tr ? (tr.piste ? fork3(tr) : forkGuess(tr)) : "", ck: tr ? (tr.piste ? tr.cuts.map(() => "1").join("") : cutGuess(tr, car || Car.CARS.bolide)) : "", rk: tr && lv.evals > 0 ? ringGuess(tr) : "", pk: tr && tr.piste ? padGuess(tr, lv) : "" }); }

// état de recherche, avancé par petites étapes pour ne pas bloquer le serveur
function newSearch(tr, carId, lv, ref) {
  const th = startTheta(lv, tr, Car.carOn(tr, carId)); const s = { tr, carId, lv, ref, best: th, bestCost: Infinity, it: 0, t0: Date.now(), done: false, rnd: Track.mulberry32(Track.hashSeed(tr.name + carId + lv.id + tr.n)), grid: [] };
  const evalTh = (t) => cost(run(tr, carId, t, Object.assign({}, lv, { noise: 0, lapse: 0 }), "ev", { ref, noBytes: true }), tr);
  s.evalTh = evalTh;
  if (lv.evals > 0) { s.grid = [0.85, 1.0, 1.12, 1.25].map((c) => Object.assign({}, th, { corner: th.corner * c })); if (lv.slide) [[0.35, 0.5], [0.7, 0.4], [1.0, 0.3]].forEach((q) => s.grid.push(Object.assign({}, th, { corner: th.corner * 1.08, slideK: q[0], slideOn: q[1] }))); if (th.rk) s.grid.push(Object.assign({}, th, { rk: th.rk.replace(/1/g, "0") })); if (ref && lv.useRef) { s.grid.push(Object.assign({}, th, { refBlend: 1 }), Object.assign({}, th, { refBlend: 0.5 }), Object.assign({}, th, { refBlend: 1, refSpeed: 0.95 })); } }
  s.bestCost = lv.evals > 0 ? Infinity : 0;
  return s;
}
function stepSearch(s) {
  if (s.done) return;
  const lv = s.lv; const over = s.it >= lv.evals || Date.now() - s.t0 > lv.ms; if (lv.evals <= 0 || over) { s.done = true; return; }
  let cand;
  const polishAt = lv.polish ? Math.floor(lv.evals * (1 - lv.polish)) : Infinity;
  if (s.it < s.grid.length) cand = s.grid[s.it];
  else if (s.it >= polishAt) {
    // finition, on pousse chaque réglage d'un petit pas dans un sens puis dans l'autre autour du meilleur
    const PK = ["corner", "brake", "lookK", "look0", "sg", "clear", "dvHi", "slipMix", "slideK", "slideOn"]; const j = s.it - polishAt; const k = PK[Math.floor(j / 2) % PK.length]; const [a, b] = RANGE[k];
    const stepK = (Math.floor(j / (2 * PK.length)) % 2 ? 0.012 : 0.03) * (b - a); cand = Object.assign({}, s.best); cand[k] = clamp(cand[k] + (j % 2 ? -stepK : stepK), a, b);
  }
  else {
    const prog = (s.it - s.grid.length) / Math.max(1, lv.evals - s.grid.length); const sigma = 0.3 * (1 - prog) + 0.05; cand = Object.assign({}, s.best); const keys = Object.keys(RANGE).filter((k) => ((k !== "refBlend" && k !== "refSpeed") || (s.ref && lv.useRef)) && ((k !== "slideK" && k !== "slideOn") || lv.slide));
    const m = 1 + Math.floor(s.rnd() * 3); for (let q = 0; q < m; q++) { const k = keys[Math.floor(s.rnd() * keys.length)]; const [a, b] = RANGE[k]; cand[k] = clamp(cand[k] + gauss(s.rnd) * sigma * (b - a), a, b); }
    // de temps en temps on essaie l'autre voie d'un embranchement
    if (cand.ck && s.rnd() < 0.25) { const q = Math.floor(s.rnd() * cand.ck.length); cand.ck = cand.ck.slice(0, q) + (cand.ck.charAt(q) === "1" ? "0" : "1") + cand.ck.slice(q + 1); }
    if (cand.rk && s.rnd() < 0.2) { const q = Math.floor(s.rnd() * cand.rk.length); cand.rk = cand.rk.slice(0, q) + (cand.rk.charAt(q) === "1" ? "0" : "1") + cand.rk.slice(q + 1); }
    if (cand.pk && s.rnd() < 0.25) { const q = Math.floor(s.rnd() * cand.pk.length); cand.pk = cand.pk.slice(0, q) + (cand.pk.charAt(q) === "1" ? "0" : "1") + cand.pk.slice(q + 1); }
    if (cand.fk && s.rnd() < 0.3) { const q = Math.floor(s.rnd() * cand.fk.length); cand.fk = cand.fk.slice(0, q) + (cand.fk.charAt(q) === "1" ? "0" : "1") + cand.fk.slice(q + 1); }
  }
  const c = s.evalTh(cand); s.it++; if (c < s.bestCost) { s.bestCost = c; s.best = cand; }
}
function finalize(tr, key, s) { entry(tr, key).set({ th: s.best, cost: s.bestCost, done: true, evals: s.it }); }

// calcule les réglages d'un niveau pour un circuit, tout de suite
function prepareSync(tr, carId, levelId, frames, refTag) {
  const lv0 = LEVELS[levelId] || LEVELS.moyen; const ref = frames && lv0.useRef ? refFromFrames(tr, frames) : null; if (!ref) refTag = "";
  const key = keyOf(carId, levelId, refTag); const e = entry(tr, key); const have = e.get(); if (have && have.done) return have;
  const lv = LEVELS[levelId] || LEVELS.moyen; const s = newSearch(tr, carId, lv, ref); while (!s.done) stepSearch(s); finalize(tr, key, s); return e.get();
}
// même chose sans bloquer, rappelle cb quand c'est prêt
function prepare(tr, carId, levelId, frames, refTag, cb) {
  const lv0 = LEVELS[levelId] || LEVELS.moyen; const ref = frames && lv0.useRef ? refFromFrames(tr, frames) : null; if (!ref) refTag = "";
  const key = keyOf(carId, levelId, refTag); const e = entry(tr, key); const have = e.get(); if (have && have.done) { if (cb) cb(have); return; }
  if (have && have.pending) { have.pending.push(cb); return; }
  const lv = LEVELS[levelId] || LEVELS.moyen; const s = newSearch(tr, carId, lv, ref); const waiters = cb ? [cb] : []; e.set({ pending: waiters, done: false, th: startTheta(lv, tr, Car.carOn(tr, carId)) });
  const tick = () => { const t0 = Date.now(); while (!s.done && Date.now() - t0 < 25) stepSearch(s); if (s.done) { finalize(tr, key, s); const v = e.get(); waiters.forEach((f) => { try { f(v); } catch (er) { console.error(er); } }); } else setImmediate(tick); };
  setImmediate(tick);
}
function thetaFor(tr, carId, levelId, frames, refTag) {
  const have = entry(tr, keyOf(carId, levelId, refTag)).get(); if (have && have.done) return have.th;
  if (have && have.pending) return have.th; // réglage en cours, on prend la base
  return prepareSync(tr, carId, levelId, frames, refTag).th;
}

// forme du jour. Un bon pilote a parfois un jour sans (rythme plus lent, plus d'erreurs et une vraie faute de pilotage) et parfois un jour de grâce
const FORM = { debutant: [0, 0], moyen: [0.1, 0.1], champion: [0.15, 0.1], prodige: [0, 0.15] };
function formOf(levelId, seed) {
  const r = Track.mulberry32(Track.hashSeed("forme" + seed)); const f = FORM[levelId] || [0, 0]; const x = r();
  // un prodige n'a que de petits jours sans, sans vraie faute de pilotage
  if (x < f[0] && levelId === "prodige") return { k: "sans", pace: 0.985, noise: 2, lapse: 0, gaffe: 0 };
  if (x < f[0]) return { k: "sans", pace: 0.93 - r() * 0.03, noise: 5, lapse: 0.0015, gaffe: 0.25 + r() * 0.5, gDir: r() < 0.5 ? -1 : 1, gLen: 22 + Math.floor(r() * 18) };
  if (x < f[0] + f[1]) return { k: "grace", pace: 1.012, noise: 0.5, lapse: 0, gaffe: 0 };
  return null;
}
function applyForm(lv, form) { if (!form) return lv; return Object.assign({}, lv, { noise: Math.max(lv.noise * form.noise, form.k === "sans" ? 0.03 : 0), lapse: lv.lapse + form.lapse, pace: lv.pace * form.pace }); }

// simule un essai complet d'un pilote automatique. opts.ref images d'inspiration, opts.refTag leur nom, opts.slot départ, opts.push essais précédents ratés
function simulateRun(tr, carId, levelId, seed, maxSeconds, opts) {
  opts = opts || {}; let lv = LEVELS[levelId] || LEVELS.moyen; const rnd = Track.mulberry32(Track.hashSeed("per" + seed));
  const ref = opts.ref && lv.useRef ? refFromFrames(tr, opts.ref) : null; const refTag = ref ? opts.refTag || "ref" : "";
  const th = Object.assign({}, thetaFor(tr, carId, levelId, ref ? opts.ref : null, refTag)); const k = opts.push || 0;
  th.corner *= 1 + lv.push * k + (rnd() - 0.5) * lv.paceJit; th.brake *= 1 + (rnd() - 0.5) * lv.paceJit;
  lv = applyPersona(th, lv, opts.persona ? personaOf(opts.persona) : null);
  const form = opts.noForm ? null : formOf(levelId, seed); lv = applyForm(lv, form);
  if (th.ck && (levelId === "debutant" || levelId === "moyen")) th.ck = th.ck.split("").map((c) => (c === "1" && rnd() < (levelId === "debutant" ? 0.45 : 0.2) ? "0" : c)).join("");
  if (th.fk && (levelId === "debutant" || levelId === "moyen")) th.fk = th.fk.split("").map((c) => (rnd() < (levelId === "debutant" ? 0.5 : 0.25) ? (c === "1" ? "0" : "1") : c)).join("");
  const pace = clamp(lv.pace * (1 + (rnd() - 0.5) * lv.paceJit * 2), 0.5, 1.05);
  const res = run(tr, carId, th, lv, seed, { ref, slot: opts.slot, pace, maxSeconds: maxSeconds || 240, form });
  const r = res.r; return { bytes: Uint8Array.from(res.bytes), finished: r.finished, time: r.finishTime, resets: r.resets, stuck: !!r.stuck, hits: r.hits, ticks: r.tick, maxSpeed: r.maxSpeed, form: form ? form.k : "" };
}
// pilote automatique qui roule en direct, un pas à la fois, avec le même réglage que simulateRun. Il réagit à tout ce qui le pousse
function createLive(tr, carId, levelId, seed, opts) {
  opts = opts || {}; let lv = LEVELS[levelId] || LEVELS.moyen; const rnd = Track.mulberry32(Track.hashSeed("per" + seed));
  const ref = opts.ref && lv.useRef ? refFromFrames(tr, opts.ref) : null; const refTag = ref ? opts.refTag || "ref" : "";
  const th = Object.assign({}, thetaFor(tr, carId, levelId, ref ? opts.ref : null, refTag)); const k = opts.push || 0;
  th.corner *= 1 + lv.push * k + (rnd() - 0.5) * lv.paceJit; th.brake *= 1 + (rnd() - 0.5) * lv.paceJit;
  lv = applyPersona(th, lv, opts.persona ? personaOf(opts.persona) : null);
  const form = opts.noForm ? null : formOf(levelId, seed); lv = applyForm(lv, form);
  if (th.ck && (levelId === "debutant" || levelId === "moyen")) th.ck = th.ck.split("").map((c) => (c === "1" && rnd() < (levelId === "debutant" ? 0.45 : 0.2) ? "0" : c)).join("");
  if (th.fk && (levelId === "debutant" || levelId === "moyen")) th.fk = th.fk.split("").map((c) => (rnd() < (levelId === "debutant" ? 0.5 : 0.25) ? (c === "1" ? "0" : "1") : c)).join("");
  const pace = clamp(lv.pace * (1 + (rnd() - 0.5) * lv.paceJit * 2), 0.5, 1.05);
  const car = Car.carOn(tr, carId); const L = buildPlan(tr, car, th, ref); const r = Car.newRun(tr, carId, { slot: opts.slot || 0, launch: opts.launch, launchFix: opts.launchFix });
  const mem = { noise: 0, stuck: 0, lapse: 0, sat: false, rev: 0, revSteer: 0, tries: 0, pace, gaffe: gaffeOf(tr, form), react: levelId === "debutant" ? 0.35 : levelId === "moyen" ? 0.7 : 1, block: levelId === "expert" ? 0.9 : levelId === "difficile" ? 0.75 : 0.55, stun: 0, stunLen: 1, nb: null };
  return { r, form: form ? form.k : "", mem, maxTicks: Math.floor((opts.maxSeconds || 240) * 60), neighbours(l) { mem.nb = l; }, bumped(sev) { const n = Math.min(70, Math.round(14 + sev * 7)); if (n > mem.stun) { mem.stun = n; mem.stunLen = n; } }, step() { Car.step(r, Car.quant(drive(r, L, th, lv, rnd, mem))); } };
}
module.exports = { personaOf, ARCH, LEVELS, simulateRun, createLive, prepare, prepareSync, refFromFrames, formOf, forkGuess };
