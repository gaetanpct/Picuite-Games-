// ============================================================
// GRAND LARGUE — Plans d'eau et parcours (générés par le serveur, envoyés tels quels aux joueurs)
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(require("./glsim.js"), require("./glrules.js")); else root.GlCourse = factory(root.GlSim, root.GlRules); })(typeof self !== "undefined" ? self : this, function (S, Rules) {
  const { TAU, mulberry32, hashSeed, D2R } = S;
  const r2 = (v) => Math.round(v * 100) / 100;
  const P = (x, z) => ({ x: r2(x), z: r2(z) });

  // ligne entre deux points, normale (sens de passage) donnée
  function line(a, b, nx, nz, kind, name) { return { a: P(a.x, a.z), b: P(b.x, b.z), nx: r2(nx), nz: r2(nz), kind, name }; }

  // île avec un contour irrégulier
  function makeIsland(r, x, z, R, style) {
    const n = 28; const rs = []; const ph = [r() * TAU, r() * TAU, r() * TAU]; const amp = [0.16 + r() * 0.1, 0.08 + r() * 0.06, 0.04];
    for (let i = 0; i < n; i++) { const a = i / n * TAU; rs.push(r2(R * (1 + amp[0] * Math.sin(2 * a + ph[0]) + amp[1] * Math.sin(3 * a + ph[1]) + amp[2] * Math.sin(5 * a + ph[2])))); }
    const rmax = Math.max.apply(null, rs);
    return { x: r2(x), z: r2(z), r: r2(R), rs, rmax: r2(rmax), h: r2(R * (0.12 + r() * 0.16) + 4), style, seed: Math.floor(r() * 1e9) };
  }
  const clearOf = (isl, x, z, R) => isl.every((I) => Math.hypot(I.x - x, I.z - z) > I.rmax + R);
  // distance d'un point à un segment
  function segDist(px, pz, ax, az, bx, bz) { const vx = bx - ax, vz = bz - az; const L2 = vx * vx + vz * vz; let t = L2 ? ((px - ax) * vx + (pz - az) * vz) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - ax - vx * t, pz - az - vz * t); }

  function pickAmb(s, r) { const a = s.ambiances && s.ambiances.length ? s.ambiances : Rules.AMBIANCES.map((x) => x.value); return a[Math.floor(r() * a.length)]; }
  function pickKn(s, r) { const k = s.wind === "hasard" ? ["leger", "moyen", "fort"][Math.floor(r() * 3)] : s.wind; return { id: k, kn: Rules.WIND_KN[k] || 13 }; }

  // ---------- régate, aller et retour face au vent ----------
  function regate(s, r, n) {
    const wf0 = r() * TAU; const ux = Math.sin(wf0), uz = Math.cos(wf0); const px = Math.cos(wf0), pz = -Math.sin(wf0);
    const L = Rules.LEG[s.size] || 470; const hs = 30 + 4.5 * n;
    const at = (a, b) => ({ x: ux * a + px * b, z: uz * a + pz * b });
    const legs = [], marks = [];
    // ligne de départ, bouée à gauche et bateau comité à droite
    const sA = at(0, -hs), sB = at(0, hs); legs.push(line(sA, sB, ux, uz, "start", "Ligne de départ"));
    marks.push(Object.assign(P(sA.x, sA.z), { r: 1.6, kind: "pin", leg: [0] })); marks.push(Object.assign(P(sB.x, sB.z), { r: 4.2, kind: "committee", leg: [0] }));
    const gw = 24; const tA = at(L, -gw), tB = at(L, gw); const bA = at(72, -gw), bB = at(72, gw);
    const fA = at(-42, -40), fB = at(-42, 40);
    const laps = s.mode === "iles" ? 1 : (s.laps || 2);
    for (let k = 0; k < laps; k++) {
      legs.push(line(tA, tB, ux, uz, "gate", "Porte au vent"));
      if (k < laps - 1) legs.push(line(bA, bB, -ux, -uz, "gate", "Porte sous le vent"));
    }
    legs.push(line(fA, fB, -ux, -uz, "finish", "Ligne d'arrivée"));
    const idx = (kind, name) => legs.map((l, i) => (l.kind === kind && (!name || l.name === name) ? i : -1)).filter((i) => i >= 0);
    marks.push(Object.assign(P(tA.x, tA.z), { r: 1.6, kind: "gate", leg: idx("gate", "Porte au vent") }), Object.assign(P(tB.x, tB.z), { r: 1.6, kind: "gate", leg: idx("gate", "Porte au vent") }));
    if (laps > 1) marks.push(Object.assign(P(bA.x, bA.z), { r: 1.6, kind: "gate", leg: idx("gate", "Porte sous le vent") }), Object.assign(P(bB.x, bB.z), { r: 1.6, kind: "gate", leg: idx("gate", "Porte sous le vent") }));
    marks.push(Object.assign(P(fA.x, fA.z), { r: 1.6, kind: "finishpin", leg: idx("finish") }), Object.assign(P(fB.x, fB.z), { r: 4.2, kind: "finishboat", leg: idx("finish") }));
    // îles de décor, hors du couloir de course
    const islands = []; const nI = 4 + Math.floor(r() * 3); let tries = 0;
    while (islands.length < nI && tries++ < 400) {
      const along = -260 + r() * (L + 560); const side = (r() < 0.5 ? -1 : 1) * (L * 0.62 + hs + 70 + r() * 360); const R = 40 + r() * 90;
      const c = at(along, side);
      if (Math.abs(side) - R < L * 0.55 + hs + 50) continue;
      if (!clearOf(islands, c.x, c.z, R + 60)) continue;
      islands.push(makeIsland(r, c.x, c.z, R));
    }
    // quelques îles au loin derrière la porte au vent et sous l'arrivée
    for (let k = 0; k < 2; k++) { const c = at(k ? L + 330 + r() * 200 : -330 - r() * 200, (r() - 0.5) * 500); const R = 50 + r() * 80; if (clearOf(islands, c.x, c.z, R + 60)) islands.push(makeIsland(r, c.x, c.z, R)); }
    // positions de départ, sous la ligne, réparties sur sa longueur
    const spawns = []; for (let i = 0; i < n; i++) { const b = (n === 1 ? 0 : (i / (n - 1) - 0.5)) * hs * 1.5; const p0 = at(-55 - (i % 2) * 14, b); spawns.push({ x: r2(p0.x), z: r2(p0.z), h: r2(wf0 + Math.PI / 2 * (i % 2 ? 1 : -1) * 0.95) }); }
    return { wf0, legs, marks, islands, spawns, center: at(L / 2, 0), span: L + 300 };
  }

  // ---------- tour des îles ----------
  function iles(s, r, n) {
    const wf0 = r() * TAU; const size = { court: 0.78, moyen: 1, long: 1.25 }[s.size] || 1;
    const islands = []; const nI = 4 + Math.floor(r() * 3); let tries = 0; const spread = 150 * size;
    while (islands.length < nI && tries++ < 600) {
      const a = r() * TAU, d = Math.sqrt(r()) * spread; const R = 35 + r() * 65 * size; const x = Math.sin(a) * d, z = Math.cos(a) * d;
      if (!clearOf(islands, x, z, R + 46)) continue; islands.push(makeIsland(r, x, z, R));
    }
    let ext = 0; islands.forEach((I) => { ext = Math.max(ext, Math.hypot(I.x, I.z) + I.rmax); });
    const K = 5; const dir = r() < 0.5 ? 1 : -1; const a0 = r() * TAU;
    let Rc = Math.max(ext + 120, 255 * size); let pts = null;
    for (let t = 0; t < 30; t++) {
      pts = []; for (let i = 0; i < K; i++) { const a = a0 + dir * i / K * TAU + (r() - 0.5) * 0.35; const rr = Rc * (0.92 + r() * 0.2); pts.push({ x: Math.sin(a) * rr, z: Math.cos(a) * rr }); }
      // chaque bord doit rester loin des îles, sinon on élargit la boucle
      let ok = true; for (let i = 0; i < K && ok; i++) { const A = pts[i], B = pts[(i + 1) % K]; islands.forEach((I) => { if (segDist(I.x, I.z, A.x, A.z, B.x, B.z) < I.rmax + 55) ok = false; }); }
      if (ok) break; Rc += 30;
    }
    const legs = [], marks = []; const gw = 26;
    // porte i, perpendiculaire à la direction de la boucle à cet endroit
    const gate = (i, kind, name, half) => {
      const A = pts[(i - 1 + K) % K], M = pts[i], B = pts[(i + 1) % K];
      let tx = B.x - A.x, tz = B.z - A.z; const tl = Math.hypot(tx, tz); tx /= tl; tz /= tl;
      const qx = tz, qz = -tx;
      return line({ x: M.x - qx * half, z: M.z - qz * half }, { x: M.x + qx * half, z: M.z + qz * half }, tx, tz, kind, name);
    };
    const hs = 30 + 4.5 * n; const st = gate(0, "start", "Ligne de départ", hs); legs.push(st);
    marks.push(Object.assign(P(st.a.x, st.a.z), { r: 1.6, kind: "pin", leg: [0] }), Object.assign(P(st.b.x, st.b.z), { r: 4.2, kind: "committee", leg: [0] }));
    for (let i = 1; i < K; i++) { const g = gate(i, "gate", "Porte " + i, gw); g.name = "Porte " + i; legs.push(g); marks.push(Object.assign(P(g.a.x, g.a.z), { r: 1.6, kind: "gate", leg: [legs.length - 1] }), Object.assign(P(g.b.x, g.b.z), { r: 1.6, kind: "gate", leg: [legs.length - 1] })); }
    const fin = Object.assign({}, st, { kind: "finish", name: "Ligne d'arrivée" }); legs.push(fin);
    marks[0].leg = [0, legs.length - 1]; marks[1].leg = [0, legs.length - 1];
    // îles du large pour le décor
    for (let k = 0; k < 5; k++) { const a = r() * TAU, d = Rc + 200 + r() * 260; const R = 45 + r() * 85; const x = Math.sin(a) * d, z = Math.cos(a) * d; if (clearOf(islands, x, z, R + 60) && pts.every((p, i) => segDist(x, z, p.x, p.z, pts[(i + 1) % K].x, pts[(i + 1) % K].z) > R * 1.4 + 70)) islands.push(makeIsland(r, x, z, R)); }
    const spawns = []; const tx = st.nx, tz = st.nz; const qx = tz, qz = -tx; const mx = (st.a.x + st.b.x) / 2, mz = (st.a.z + st.b.z) / 2;
    for (let i = 0; i < n; i++) { const b = (n === 1 ? 0 : (i / (n - 1) - 0.5)) * hs * 1.5; const back = 55 + (i % 2) * 14; spawns.push({ x: r2(mx - tx * back + qx * b), z: r2(mz - tz * back + qz * b), h: r2(Math.atan2(tx, tz)) }); }
    return { wf0, legs, marks, islands, spawns, center: { x: 0, z: 0 }, span: Rc * 2 + 200 };
  }

  // parcours complet pour une manche
  function generate(s, raceIdx, n, baseSeed, salt) {
    const seed = (s.seed || baseSeed || "mer") + "#" + raceIdx + (salt ? "~" + salt : "");
    const r = mulberry32(hashSeed(seed));
    const mode = s.mode === "alterne" ? (raceIdx % 2 === 0 ? "regate" : "iles") : s.mode;
    const base = mode === "iles" ? iles(Object.assign({}, s, { mode }), r, n) : regate(Object.assign({}, s, { mode }), r, n);
    const amb = pickAmb(s, r); const w = pickKn(s, r);
    const C = Object.assign(base, { seed, mode, amb, windId: w.id, kn: w.kn, shift: Rules.SHIFT_DEG[s.shifts] == null ? 8 : Rules.SHIFT_DEG[s.shifts], nGusts: Rules.GUSTS[s.gusts] || 24, help: s.help !== "non", ghost: s.collisions === "non", raceIdx });
    C.wf0 = r2(C.wf0);
    C.islands.forEach((I, i) => { I.id = i; I.style = amb; });
    let R = 0; C.marks.concat(C.spawns).forEach((m) => { R = Math.max(R, Math.hypot(m.x - C.center.x, m.z - C.center.z)); });
    C.bounds = { cx: r2(C.center.x), cz: r2(C.center.z), R: r2(R + 260) };
    return C;
  }
  // vent de la manche à partir du parcours
  function windOf(C) { const W = S.makeWind(C.seed, C.wf0, C.kn, C.shift, C.nGusts, C.center.x, C.center.z); W.islands = C.islands.map((I) => ({ x: I.x, z: I.z, r: I.r })); return W; }
  const markLegs = (m) => m.leg || [];
  return { generate, windOf, segDist, markLegs };
});
