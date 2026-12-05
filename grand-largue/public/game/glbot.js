// ============================================================
// GRAND LARGUE — Skippers automatiques
// Ils lisent le vent comme un joueur, virent quand l'autre bord paie mieux, envoient le spi au portant,
// évitent les îles et les autres bateaux. Quatre niveaux, du moussaillon à l'amiral.
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(require("./glsim.js")); else root.GlBot = factory(root.GlSim); })(typeof self !== "undefined" ? self : this, function (S) {
const { D2R, angDiff, clamp, wrapA } = S;

const LEVEL = {
  moussaillon: { close: 53, noise: 7, hyst: 0.45, cool: 22, spi: 0.3, margin: 5, gusts: 0, lay: 7 },
  matelot: { close: 49, noise: 4, hyst: 0.3, cool: 17, spi: 0.7, margin: 3, gusts: 0, lay: 3.5 },
  skipper: { close: 46.5, noise: 2, hyst: 0.22, cool: 14, spi: 1, margin: 1.5, gusts: 0.6, lay: 1.5 },
  amiral: { close: 45.5, noise: 0.8, hyst: 0.17, cool: 12, spi: 1, margin: 0.6, gusts: 1, lay: 0.5 },
};

function makeBot(level, seed) {
  const L = LEVEL[level] || LEVEL.matelot; const r = S.mulberry32(S.hashSeed(String(seed)));
  return { L, r, ph: r() * 10, lastTack: -99, desired: null, spiLeg: -1, spiOk: false, stuck: 0, think: 0, avoid: 0, wantSpi: false, brake: false, lateBias: (r() - 0.5) };
}

// point visé pour franchir une ligne entre ses deux bouées, dans le bon sens
function aimOf(C, leg, B) {
  const L = C.legs[Math.min(leg, C.legs.length - 1)];
  const mx = (L.a.x + L.b.x) / 2, mz = (L.a.z + L.b.z) / 2;
  const ax = L.a.x - mx, az = L.a.z - mz; const half = Math.hypot(ax, az) || 1; const qx = ax / half, qz = az / half;
  const lat = (B.x - mx) * qx + (B.z - mz) * qz; const side = (B.x - mx) * L.nx + (B.z - mz) * L.nz;
  const lc = clamp(lat, -half * 0.6, half * 0.6);
  // déjà de l'autre côté sans être passé entre les bouées, on revient par devant
  if (side > 0.5) {
    if (Math.abs(lat) < half * 0.85 && side < 12) return { x: mx + qx * lc - L.nx * 30, z: mz + qz * lc - L.nz * 30, lx: mx, lz: mz };
    const out = Math.sign(lat || 1) * (half + 22);
    if (side > 10) return { x: mx + qx * out + L.nx * 2, z: mz + qz * out + L.nz * 2, lx: mx, lz: mz };
    return { x: mx + qx * lc - L.nx * 30, z: mz + qz * lc - L.nz * 30, lx: mx, lz: mz };
  }
  // bien en face de la porte, on file droit au travers
  if (Math.abs(lat) < half * 0.8) return { x: mx + qx * lc + L.nx * 16, z: mz + qz * lc + L.nz * 16, lx: mx, lz: mz };
  // sur le côté, on vise d'abord l'entrée de la porte, un peu devant la ligne
  const back = Math.min(-side, 18);
  return { x: mx + qx * lc - L.nx * back * 0.5, z: mz + qz * lc - L.nz * back * 0.5, lx: mx, lz: mz };
}

// vitesse estimée sur un cap donné
function vEst(W, wf, kn, h, spi) { const twa = Math.abs(angDiff(h, wf)) / D2R; return S.polar(twa) * S.baseSpeed(kn) * (1 + (spi ? S.spiGain(twa) : 0)); }

// une île bloque-t-elle la route sur ce cap
function blocked(C, x, z, h, dist) {
  for (let d = 12; d <= dist; d += 12) {
    const px = x + Math.sin(h) * d, pz = z + Math.cos(h) * d;
    for (const I of C.islands) { if (Math.hypot(px - I.x, pz - I.z) > I.rmax + 40) continue; if (Math.hypot(px - I.x, pz - I.z) < S.islandRadius(I, px, pz) + 9) return d; }
  }
  return 0;
}

// décision, renvoie les commandes { steer, brake, spi, tack }
function decide(bot, B, ctx) {
  const { C, W, t, leg, boats, selfId, cells, started, ocs, gunIn } = ctx; const L = bot.L;
  const w = S.windAt(W, B.x, B.z, t, cells, boats, selfId); const wf = w.wf;
  let T;
  let brake = false;
  if (!started) {
    const SL = C.legs[0]; const mx = (SL.a.x + SL.b.x) / 2, mz = (SL.a.z + SL.b.z) / 2;
    const side = S.sideOf(SL, B.x, B.z);
    if (ocs) { T = { x: B.x - SL.nx * 40, z: B.z - SL.nz * 40 }; }
    else if (gunIn > 0) {
      // attente sous la ligne, voiles choquées, puis lancée pour la couper au coup de canon
      // vitesse d'approche vers la ligne selon l'allure qu'il faudra tenir
      const dist = -side; const hn = Math.atan2(SL.nx, SL.nz); const twaN = Math.abs(angDiff(hn, wf)) / D2R;
      const vApp = twaN < L.close ? S.polar(L.close) * S.baseSpeed(w.kn) * Math.cos((L.close - twaN) * D2R) : S.polar(twaN) * S.baseSpeed(w.kn);
      const need = dist / Math.max(1.5, vApp * 0.92) + 2.2 + L.margin + bot.lateBias * 1.5;
      if (gunIn > need) {
        const ax = SL.a.x - mx, az = SL.a.z - mz; const half = Math.hypot(ax, az) || 1; const qx = ax / half, qz = az / half;
        const lat = clamp((B.x - mx) * qx + (B.z - mz) * qz, -half * 0.7, half * 0.7);
        const hx = mx + qx * lat - SL.nx * 28, hz = mz + qz * lat - SL.nz * 28;
        if (Math.hypot(B.x - hx, B.z - hz) > 12 && !bot.holding) T = { x: hx, z: hz };
        else {
          bot.holding = Math.hypot(B.x - hx, B.z - hz) < 30;
          // au travers, en freinant, en revenant vers le milieu de la ligne
          const s = (B.x - mx) * qx + (B.z - mz) * qz > half * 0.5 ? -1 : (B.x - mx) * qx + (B.z - mz) * qz < -half * 0.5 ? 1 : 0;
          let hb = wrapA(wf + B.side * Math.PI / 2);
          if (s) { const h1 = wrapA(wf + Math.PI / 2), h2 = wrapA(wf - Math.PI / 2); hb = (Math.sin(h1) * qx + Math.cos(h1) * qz) * s > 0 ? h1 : h2; }
          brake = true; bot.desired = hb;
          return { steer: clamp(angDiff(hb, B.h) * 2.4, -1, 1), brake, spi: false, tack: false };
        }
      } else { bot.holding = false; T = aimOf(C, 0, B); }    } else T = aimOf(C, 0, B);
  } else T = aimOf(C, leg, B);
  const brg = Math.atan2(T.x - B.x, T.z - B.z); const relB = angDiff(brg, wf); const dist = Math.hypot(T.x - B.x, T.z - B.z);
  const close = L.close * D2R; let desired;
  if (Math.abs(relB) < close + 2 * D2R && dist > 8) {
    // au près, on louvoie, on garde son bord tant que l'autre ne paie pas mieux
    const s = B.side; const hCur = wrapA(wf + s * close), hOth = wrapA(wf - s * close);
    const vmg = (h) => vEst(W, wf, w.kn, h, false) * Math.cos(angDiff(h, brg));
    const cur = vmg(hCur), oth = vmg(hOth);
    const sinceTack = t - bot.lastTack;
    let tack = false;
    // la porte est passée de l'autre côté de l'axe du vent, la ligne de louvoyage est atteinte
    if (Math.sign(relB) === -s && Math.abs(relB) > close - L.lay * D2R) tack = true;
    if (oth > cur * (1 + L.hyst) && sinceTack > L.cool) tack = true;
    if (blocked(C, B.x, B.z, hCur, 70)) tack = true;
    if (Math.hypot(B.x - W.cx, B.z - W.cz) > C.bounds.R - 80 && Math.cos(angDiff(hCur, Math.atan2(W.cx - B.x, W.cz - B.z))) < 0) tack = true;
    if (tack && sinceTack > 2.5) { bot.lastTack = t; desired = hOth; } else desired = sinceTack < 2.5 && bot.desired != null ? bot.desired : hCur;
    // un bon skipper lofe un peu dans les risées
    if (L.gusts && w.gust > 0.1) desired = wrapA(desired - B.side * 2 * D2R * L.gusts);
  } else desired = brg;
  // contournement d'une île
  const bl = blocked(C, B.x, B.z, desired, 60);
  if (bl) {
    for (let k = 1; k <= 8; k++) {
      let found = null;
      for (const sg of [1, -1]) { const h2 = wrapA(desired + sg * k * 14 * D2R); if (Math.abs(angDiff(h2, wf)) < close) continue; if (!blocked(C, B.x, B.z, h2, 60)) { found = h2; break; } }
      if (found != null) { desired = found; break; }
    }
  }
  // contourne les bouées et les bateaux comité
  for (const m of C.marks) {
    const ex = m.x - B.x, ez = m.z - B.z; const d = Math.hypot(ex, ez); if (d > 32 || d < 0.1) continue;
    const bm = Math.atan2(ex, ez); const a = angDiff(desired, bm); const clr = Math.atan((m.r + S.BOAT.R + 3.5) / Math.max(d, m.r + 3));
    if (Math.abs(a) < clr) { let h2 = wrapA(bm + Math.sign(a || 1) * clr); if (Math.abs(angDiff(h2, wf)) < close) h2 = wrapA(bm - Math.sign(a || 1) * clr); desired = h2; }
  }
  // évite les autres bateaux juste devant
  if (!C.ghost && boats) for (const o of boats) {
    if (!o || o.id === selfId || o.done) continue; const ex = o.x - B.x, ez = o.z - B.z; const d = Math.hypot(ex, ez); if (d > 14 || d < 0.1) continue;
    const a = angDiff(Math.atan2(ex, ez), B.h); if (Math.abs(a) < 0.6) { const h2 = wrapA(desired - Math.sign(a || 1) * 0.35); if (Math.abs(angDiff(h2, wf)) >= close) desired = h2; }
  }
  // un peu d'imprécision selon le niveau
  desired = wrapA(desired + Math.sin(t * 0.63 + bot.ph) * L.noise * D2R);
  bot.desired = desired;
  // spi
  const twaD = Math.abs(angDiff(desired, wf)) / D2R;
  if (bot.spiLeg !== leg) { bot.spiLeg = leg; bot.spiOk = bot.r() < L.spi; }
  let spi = bot.spiOk && started && twaD > 125 && dist > 45;
  if (B.spiOn && (twaD < 112 || dist < 32)) spi = false; else if (B.spiOn && twaD >= 112 && dist >= 32) spi = bot.spiOk;
  // coincé face au vent, on abat franchement
  if (B.v < 0.9 && B.twa < 40) bot.stuck += 0.1; else bot.stuck = 0;
  let steer = clamp(angDiff(desired, B.h) * 2.4, -1, 1);
  if (bot.stuck > 2) steer = B.side > 0 ? 1 : -1;
  return { steer, brake, spi, tack: false };
}

return { LEVEL, makeBot, decide, aimOf };
});
