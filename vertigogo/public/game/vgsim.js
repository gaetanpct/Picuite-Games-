// ============================================================
// VERTIGOGO — Contrôleur de personnage et monde (partagé client, serveur et tests)
// Tout le monde est fait de boîtes alignées sur les axes. Les éléments mobiles sont des fonctions pures du temps.
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(); else root.VgSim = factory(); })(typeof self !== "undefined" ? self : this, function () {
  const DT = 1 / 60;
  const K = {
    R: 0.32, H: 1.7, RUN: 6.0, ACC: 46, DEC: 52, AIR_ACC: 22, AIR_MAX: 6.8, G: 27, JV: 9.6, CUT: 0.42, COY: 0.11, BUF: 0.13, VMAX: -34,
    ICE_ACC: 6, ICE_DEC: 1.3, LEAF_ACC: 15, LEAF_DEC: 4.5, SPRING_V: 17.5, STEP: 0.3, REACH_LO: 0.95, REACH_HI: 1.8, HANG_DY: 1.55, CLIMB_T: 0.52, REGRAB: 0.35, TURN: 16,
  };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

  // ---------- monde ----------
  // box : {id, x0,x1,y0,y1,z0,z1, k:"solid|ice|crumble|spring|mover|lift", mv:{ax,amp,per,ph}, cr:{delay,back}}
  // sweep : {x,y,z, len, w (rad/s), ph, h, th} barre qui tourne
  function makeWorld(course) {
    const W = { t: 0, boxes: course.boxes.map((b) => Object.assign({}, b)), sweeps: course.sweeps || [], drops: course.drops || [], grav: course.grav || [], cr: {}, cell: 6, grid: new Map(), movers: [], dyn: [], ramps: [] };
    W.boxes.forEach((b, i) => {
      b.i = i; b.ox = 0; b.oy = 0; b.oz = 0; b.px = 0; b.py = 0; b.pz = 0; b.live = true;
      b.X0 = b.x0; b.X1 = b.x1; b.Y0 = b.y0; b.Y1 = b.y1; b.Z0 = b.z0; b.Z1 = b.z1;
      // planche inclinée, gérée à part avec sa propre collision par plan penché
      if (b.k === "ramp") { W.ramps.push(b); addRamp(W, b); return; }
      if (b.mv) { W.movers.push(b); } else addGrid(W, b);
    });
    return W;
  }
  // les rampes ont leur propre grille, on ne teste que celles qui sont proches
  function addRamp(W, b) { const c = W.cell; if (!W.rgrid) W.rgrid = new Map(); for (let gx = Math.floor((b.x0 - 1.5) / c); gx <= Math.floor((b.x1 + 1.5) / c); gx++) for (let gz = Math.floor((b.z0 - 1.5) / c); gz <= Math.floor((b.z1 + 1.5) / c); gz++) { const k = gx * 4096 + gz; let a = W.rgrid.get(k); if (!a) { a = []; W.rgrid.set(k, a); } a.push(b); } }
  function addGrid(W, b) {
    const c = W.cell; for (let gx = Math.floor(b.x0 / c); gx <= Math.floor(b.x1 / c); gx++) for (let gz = Math.floor(b.z0 / c); gz <= Math.floor(b.z1 / c); gz++) { const k = gx * 4096 + gz; let a = W.grid.get(k); if (!a) { a = []; W.grid.set(k, a); } a.push(b); }
  }
  function off(mv, t) { return mv.amp * Math.sin(((t / mv.per) + mv.ph) * Math.PI * 2); }
  // décalage d'un objet mobile : va-et-vient sur un axe, ou tour complet comme une grande roue (cx dans le plan x y, cz dans le plan z y)
  const MO = [0, 0, 0];
  function movOff(mv, t) { const a = ((t / mv.per) + mv.ph) * Math.PI * 2; MO[0] = 0; MO[1] = 0; MO[2] = 0;
    if (mv.ax === "cx" || mv.ax === "cz") { const h = mv.amp * Math.sin(a), v = -mv.amp * Math.cos(a); MO[1] = v; if (mv.ax === "cx") MO[0] = h; else MO[2] = h; }
    else { const o = mv.amp * Math.sin(a); if (mv.ax === "x") MO[0] = o; else if (mv.ax === "y") MO[1] = o; else MO[2] = o; } return MO; }
  // clignotant : l'objet n'existe qu'une partie du temps
  function blinkOn(b, t) { const q = ((t / b.bl.per) + b.bl.ph) % 1; return (q < 0 ? q + 1 : q) < b.bl.on; }
  // met à jour les boîtes mobiles et l'état d'effondrement à l'instant W.t
  function prepare(W) {
    const t = W.t;
    for (let i = 0; i < W.movers.length; i++) {
      const b = W.movers[i]; b.px = b.ox; b.py = b.oy; b.pz = b.oz; const m = movOff(b.mv, t); b.ox = m[0]; b.oy = m[1]; b.oz = m[2];
      b.X0 = b.x0 + b.ox; b.X1 = b.x1 + b.ox; b.Y0 = b.y0 + b.oy; b.Y1 = b.y1 + b.oy; b.Z0 = b.z0 + b.oz; b.Z1 = b.z1 + b.oz;
    }
  }
  // ---------- planches inclinées ----------
  // rp {cx, cz, ux, uz (sens de la montée), len, wid, hc (hauteur du milieu), a0 (pente), oa, per, ph (balancement), th}
  const STEEP = 0.42; // au-delà d'environ 24 degrés, on glisse
  function rampA(rp, t) { return rp.oa ? rp.a0 + rp.oa * Math.sin(((t / rp.per) + rp.ph) * Math.PI * 2) : rp.a0; }
  function rampTop(b, t, x, z) { const rp = b.rp; const u = (x - rp.cx) * rp.ux + (z - rp.cz) * rp.uz, v = -(x - rp.cx) * rp.uz + (z - rp.cz) * rp.ux; return { u, v, h: rp.hc + u * Math.tan(rampA(rp, t)) }; }
  function stepRamps(W, P, ev) {
    if (!W.ramps.length || P.st === "hang" || P.st === "climb") return; const R = K.R, H = K.H;
    const list = W.rgrid ? (W.rgrid.get(Math.floor(P.x / W.cell) * 4096 + Math.floor(P.z / W.cell)) || []) : W.ramps;
    for (let i = 0; i < list.length; i++) {
      const b = list[i]; if (P.x < b.X0 - 1 || P.x > b.X1 + 1 || P.z < b.Z0 - 1 || P.z > b.Z1 + 1 || P.y > b.Y1 + 2 || P.y + H < b.Y0 - 1) continue;
      const rp = b.rp; const q = rampTop(b, W.t, P.x, P.z); const hl = rp.len / 2, hw = rp.wid / 2; if (Math.abs(q.u) > hl + R * 0.4 || Math.abs(q.v) > hw + R * 0.4) continue;
      const onIt = P.on === b.i && P.st === "ground"; const feet = P.y; const inside = Math.abs(q.u) <= hl && Math.abs(q.v) <= hw;
      const prevFeet = feet - Math.min(0, P.vy) * DT; // chute rapide, la planche ne doit pas être traversée en une image
      if (P.vy <= 0.5 && feet <= q.h + (onIt ? 0.4 : 0.14) && (feet >= q.h - (onIt ? 0.45 : 0.3) || prevFeet >= q.h - 0.05) && inside) {
        const impact = -P.vy; const was = P.st; P.y = q.h; P.vy = 0; P.st = "ground"; P.on = b.i; P.jumped = false; P.coy = K.COY;
        if (was === "air" && impact > 3) ev.push({ e: "land", v: impact, x: P.x, y: P.y, z: P.z, k: "ramp" });
        // pente forte, on glisse vers le bas
        const a = rampA(rp, W.t); if (a > STEEP) { const g = K.G * Math.sin(a) * Math.cos(a) * 0.95; P.vx -= rp.ux * g * DT; P.vz -= rp.uz * g * DT; P.slip = true; }
        return;
      }
      // corps dans l'épaisseur de la planche, on ressort par le côté le plus proche ou on se cogne la tête
      const nearIt = Math.abs(q.u) <= hl + R * 0.95 && Math.abs(q.v) <= hw + R * 0.95;
      if (feet < q.h - 0.3 && feet + H > q.h - rp.th && nearIt) {
        if (P.vy > 0 && feet + H < q.h - rp.th + 0.35) { P.vy = 0; P.y = q.h - rp.th - H - 1e-3; continue; }
        const du = hl - Math.abs(q.u), dv = hw - Math.abs(q.v); if (du < dv) { const s = q.u >= 0 ? 1 : -1; P.x += rp.ux * s * (du + R * 1.02); P.z += rp.uz * s * (du + R * 1.02); } else { const s = q.v >= 0 ? 1 : -1; P.x += -rp.uz * s * (dv + R * 1.02); P.z += rp.ux * s * (dv + R * 1.02); }
      }
    }
  }
  function crumbleLive(W, b) { const c = W.cr[b.i]; if (!c) return true; const e = c.t0 + b.cr.delay; if (W.t < e) return true; if (W.t < e + b.cr.back) return false; delete W.cr[b.i]; return true; }
  // boîtes proches (rapide), mobiles toujours incluses
  // une seule fois chaque boîte (marque de passage), et seulement celles qui touchent vraiment la zone
  let STAMP = 1;
  function near(W, x0, x1, z0, z1, out) {
    out.length = 0; const c = W.cell; const st = ++STAMP;
    for (let gx = Math.floor(x0 / c); gx <= Math.floor(x1 / c); gx++) for (let gz = Math.floor(z0 / c); gz <= Math.floor(z1 / c); gz++) { const a = W.grid.get(gx * 4096 + gz); if (a) for (let i = 0; i < a.length; i++) { const b = a[i]; if (b._st === st) continue; b._st = st; if (b.X1 < x0 || b.X0 > x1 || b.Z1 < z0 || b.Z0 > z1) continue; out.push(b); } }
    for (let i = 0; i < W.movers.length; i++) { const b = W.movers[i]; if (b.X1 < x0 - 1 || b.X0 > x1 + 1 || b.Z1 < z0 - 1 || b.Z0 > z1 + 1) continue; out.push(b); }
    return out;
  }
  const solid = (W, b) => (b.bl ? blinkOn(b, W.t) : b.k === "crumble" ? crumbleLive(W, b) : true);

  // le corps ne doit jamais rester dans une boîte, on ressort par le chemin le plus court qui mène à une place libre
  const tmpU = [];
  function unstick(W, P, list) {
    const R = K.R, H = K.H; if (!list) { near(W, P.x - R - 1.5, P.x + R + 1.5, P.z - R - 1.5, P.z + R + 1.5, tmpU); list = tmpU.slice(); }
    for (let it = 0; it < 5; it++) {
      let b = null; const e = 1e-3; for (let i = 0; i < list.length; i++) { const q = list[i]; if (!solid(W, q)) continue; if (P.x + R > q.X0 + e && P.x - R < q.X1 - e && P.z + R > q.Z0 + e && P.z - R < q.Z1 - e && P.y + H > q.Y0 + e && P.y < q.Y1 - e) { b = q; break; } }
      if (!b) return; const up = b.Y1 - P.y, dn = b.Y0 - H - P.y - 1e-3;
      const opts = [[0, up, 0, up <= 0.65 ? up : up * 3 + 2], [b.X0 - R - P.x - 1e-3, 0, 0, 0], [b.X1 + R - P.x + 1e-3, 0, 0, 0], [0, 0, b.Z0 - R - P.z - 1e-3, 0], [0, 0, b.Z1 + R - P.z + 1e-3, 0], [0, dn, 0, -dn * 2.5 + (P.vy > 0 ? 0 : 1)]];
      opts.forEach((o) => { if (!o[3]) o[3] = Math.abs(o[0]) + Math.abs(o[2]); }); opts.sort((a, c) => a[3] - c[3]);
      let pk = opts[0]; for (const o of opts) { if (!overlapAny(W, P.x + o[0], P.y + o[1] + 0.002, P.z + o[2], H - 0.004, R * 0.99)) { pk = o; break; } }
      P.x += pk[0]; P.y += pk[1]; P.z += pk[2]; if (pk[0]) P.vx = 0; if (pk[2]) P.vz = 0; if (pk[1] > 0 && P.vy < 0) P.vy = 0; if (pk[1] < 0 && P.vy > 0) P.vy = 0;
      if (pk[1] > 0 && P.st === "ground") P.on = b.i;
    }
  }
  function newPlayer(x, y, z, ry) {
    return { x, y, z, vx: 0, vz: 0, vy: 0, fx: Math.sin(ry || 0), fz: Math.cos(ry || 0), st: "ground", on: -1, coy: 0, buf: 0, jprev: false, jheld: false, grabLock: 0, hang: null, climbT: 0, climb: null, air: 0, slip: false, lastLand: 0, tAir: 0 };
  }
  const tmp = [];

  // ---------- collision ----------
  function overlapAny(W, x, y, z, hh, r, ignore) { // pour la place libre
    near(W, x - r, x + r, z - r, z + r, tmp);
    for (let i = 0; i < tmp.length; i++) { const b = tmp[i]; if (b === ignore || !solid(W, b)) continue; if (x + r > b.X0 && x - r < b.X1 && z + r > b.Z0 && z - r < b.Z1 && y + hh > b.Y0 && y < b.Y1) return b; }
    return null;
  }

  function stepPlayer(W, P, inp, ev) {
    const dt = DT, R = K.R, H = K.H; ev = ev || [];
    // entrées
    let mx = inp.mx || 0, mz = inp.mz || 0; const ml = Math.hypot(mx, mz); if (ml > 1) { mx /= ml; mz /= ml; }
    const jpress = !!inp.jump && !P.jprev; P.jprev = !!inp.jump; P.jheld = !!inp.jump;
    if (jpress) P.buf = K.BUF; else P.buf = Math.max(0, P.buf - dt);
    P.grabLock = Math.max(0, P.grabLock - dt);

    // porté par une plateforme mobile, un tapis roulant ou une plaque tournante
    if (P.on >= 0) { const b = W.boxes[P.on]; if (b && b.mv) { P.x += b.ox - b.px; P.y += b.oy - b.py; P.z += b.oz - b.pz; } else if (b && b.cv && P.st === "ground") { P.x += b.cv[0] * dt; P.z += b.cv[1] * dt; }
      if (b && b.spin && P.st === "ground") { const cx = (b.X0 + b.X1) / 2, cz = (b.Z0 + b.Z1) / 2, a = b.spin * dt, ca = Math.cos(a), sa = Math.sin(a); const rx = P.x - cx, rz = P.z - cz; P.x = cx + rx * ca - rz * sa; P.z = cz + rx * sa + rz * ca; const fx = P.fx * ca - P.fz * sa, fz = P.fx * sa + P.fz * ca; P.fx = fx; P.fz = fz; } }

    // ---- escalade ----
    if (P.st === "climb") {
      P.climbT += dt; const c = P.climb, k = clamp(P.climbT / K.CLIMB_T, 0, 1);
      const b = W.boxes[c.box]; const dx = b.mv ? b.ox : 0, dy = b.mv ? b.oy : 0, dz = b.mv ? b.oz : 0;
      const ky = clamp(k / 0.62, 0, 1), kx = clamp((k - 0.5) / 0.5, 0, 1); const e = (v) => v * v * (3 - 2 * v);
      P.y = c.y0 + (c.ty - c.y0) * e(ky) + dy; P.x = c.x0 + (c.tx - c.x0) * e(kx) + dx; P.z = c.z0 + (c.tz - c.z0) * e(kx) + dz; P.vx = P.vz = P.vy = 0;
      if (k >= 1) { P.st = "ground"; P.on = c.box; P.climb = null; P.vx = c.nx * 1.2; P.vz = c.nz * 1.2; unstick(W, P); ev.push({ e: "mantle", x: P.x, y: P.y, z: P.z }); }
      return ev;
    }
    // ---- suspendu ----
    if (P.st === "hang") {
      const h = P.hang, b = W.boxes[h.box]; const dx = b.mv ? b.ox : 0, dy = b.mv ? b.oy : 0, dz = b.mv ? b.oz : 0;
      P.x = h.x + dx; P.z = h.z + dz; P.y = h.y + dy; P.vx = P.vz = P.vy = 0;
      const toward = mx * -h.nx + mz * -h.nz; const away = mx * h.nx + mz * h.nz;
      if (!solid(W, b)) { P.st = "air"; P.hang = null; P.grabLock = K.REGRAB; return ev; }
      if (jpress || toward > 0.5) { const ex = h.x - h.nx * (R + 0.28), ez = h.z - h.nz * (R + 0.28); P.climb = { box: h.box, x0: P.x - dx, y0: P.y - dy, z0: P.z - dz, tx: ex, ty: b.y1, tz: ez, nx: -h.nx, nz: -h.nz }; P.st = "climb"; P.climbT = 0; P.hang = null; ev.push({ e: "climb" }); return ev; }
      if (inp.drop || away > 0.6) { P.st = "air"; P.hang = null; P.grabLock = K.REGRAB; P.vx = h.nx * 1.5; P.vz = h.nz * 1.5; P.vy = 0; ev.push({ e: "release" }); return ev; }
      // petit déplacement latéral sur le rebord
      const tx = -h.nz, tz = h.nx; const side = mx * tx + mz * tz;
      if (Math.abs(side) > 0.3) { const nx = h.x + tx * side * 1.5 * dt, nz = h.z + tz * side * 1.5 * dt, lim = 0.15; if (h.nx !== 0 ? (nz > b.z0 + lim && nz < b.z1 - lim) : (nx > b.x0 + lim && nx < b.x1 - lim)) { h.x = nx; h.z = nz; } }
      P.fx = -h.nx; P.fz = -h.nz; return ev;
    }

    // ---- sol ou air ----
    const grounded = P.st === "ground";
    if (grounded) { P.coy = K.COY; P.tAir = 0; } else { P.coy = Math.max(0, P.coy - dt); P.tAir += dt; }
    // surface
    let ice = false, leaf = false; if (grounded && P.on >= 0) { const b = W.boxes[P.on]; ice = b && (b.k === "ice" || (b.k === "ramp" && rampA(b.rp, W.t) > STEEP)); leaf = b && b.k === "leaf"; }
    const wantL = Math.hypot(mx, mz); const sp = K.RUN * wantL;
    if (grounded) {
      const tvx = mx * K.RUN, tvz = mz * K.RUN; const a = ice ? (wantL > 0.05 ? K.ICE_ACC : K.ICE_DEC) : leaf ? (wantL > 0.05 ? K.LEAF_ACC : K.LEAF_DEC) : (wantL > 0.05 ? K.ACC : K.DEC);
      const dx = tvx - P.vx, dz = tvz - P.vz, dl = Math.hypot(dx, dz), s = Math.min(dl, a * dt); if (dl > 1e-6) { P.vx += dx / dl * s; P.vz += dz / dl * s; }
    } else {
      // contrôle aérien, on ne brake pas, on infléchit
      // mode sans filet : en chute, on se dirige bien mieux pour se rattraper sur un objet plus bas
      const fall = P.glide && P.vy < -3; const sp0 = Math.hypot(P.vx, P.vz), cap = Math.max(fall ? K.AIR_MAX * 1.25 : K.AIR_MAX, sp0);
      P.vx += mx * K.AIR_ACC * (fall ? 1.7 : 1) * dt; P.vz += mz * K.AIR_ACC * (fall ? 1.7 : 1) * dt; const sp1 = Math.hypot(P.vx, P.vz); if (sp1 > cap) { P.vx *= cap / sp1; P.vz *= cap / sp1; }
      if (wantL < 0.05) { const f = Math.max(0, 1 - 1.2 * dt); P.vx *= f; P.vz *= f; }
    }
    if (wantL > 0.1) { const k = Math.min(1, K.TURN * dt); P.fx += (mx / wantL - P.fx) * k; P.fz += (mz / wantL - P.fz) * k; const fl = Math.hypot(P.fx, P.fz) || 1; P.fx /= fl; P.fz /= fl; }

    // saut
    if (P.buf > 0 && P.coy > 0) { P.vy = K.JV; P.st = "air"; P.on = -1; P.coy = 0; P.buf = 0; P.jumped = true; ev.push({ e: "jump", x: P.x, y: P.y, z: P.z }); }
    if (!P.jheld && P.vy > 0 && P.jumped) { P.vy *= Math.pow(K.CUT, dt * 12); }
    let gk = 1; for (let i = 0; i < W.grav.length; i++) { const q = W.grav[i]; if (P.y >= q.y0 && P.y <= q.y1) { gk = q.g; break; } }
    P.vy -= K.G * gk * dt; if (P.vy < K.VMAX * (gk < 1 ? 0.75 : 1)) P.vy = K.VMAX * (gk < 1 ? 0.75 : 1);
    // chute ralentie en mode sans filet, une fois la chute bien engagée
    if (P.glide && P.vy < -9) P.vy += (-9 - P.vy) * Math.min(1, 6 * dt);

    // déplacement par axes
    const box = tmp; let hit = null;
    const x1 = P.x + P.vx * dt, z1 = P.z + P.vz * dt;
    near(W, Math.min(P.x, x1) - R - 1, Math.max(P.x, x1) + R + 1, Math.min(P.z, z1) - R - 1, Math.max(P.z, z1) + R + 1, box);
    const list = box.slice(); // copie, car overlapAny réutilise tmp
    // X
    P.x = x1; for (let i = 0; i < list.length; i++) { const b = list[i]; if (!solid(W, b)) continue; if (P.x + R > b.X0 && P.x - R < b.X1 && P.z + R > b.Z0 && P.z - R < b.Z1 && P.y + H > b.Y0 && P.y < b.Y1) { if (b.Y1 - P.y <= K.STEP && P.vy <= 0.5 && !overlapAny(W, P.x, b.Y1 + 0.02, P.z, H - 0.02, R * 0.98, b)) { P.y = b.Y1; continue; } if (P.vx > 0 || (P.vx === 0 && P.x < (b.X0 + b.X1) / 2)) P.x = b.X0 - R - 1e-4; else P.x = b.X1 + R + 1e-4; P.vx = 0; } }
    // Z
    P.z = z1; for (let i = 0; i < list.length; i++) { const b = list[i]; if (!solid(W, b)) continue; if (P.x + R > b.X0 && P.x - R < b.X1 && P.z + R > b.Z0 && P.z - R < b.Z1 && P.y + H > b.Y0 && P.y < b.Y1) { if (b.Y1 - P.y <= K.STEP && P.vy <= 0.5 && !overlapAny(W, P.x, b.Y1 + 0.02, P.z, H - 0.02, R * 0.98, b)) { P.y = b.Y1; continue; } if (P.vz > 0 || (P.vz === 0 && P.z < (b.Z0 + b.Z1) / 2)) P.z = b.Z0 - R - 1e-4; else P.z = b.Z1 + R + 1e-4; P.vz = 0; } }
    // Y
    const yPrev = P.y; P.y += P.vy * dt; let landed = null;
    for (let i = 0; i < list.length; i++) { const b = list[i]; if (!solid(W, b)) continue; if (P.x + R > b.X0 && P.x - R < b.X1 && P.z + R > b.Z0 && P.z - R < b.Z1 && P.y + H > b.Y0 && P.y < b.Y1) {
      if (P.vy <= 0 && yPrev >= b.Y1 - 0.12 + (b.mv ? Math.min(0, b.oy - b.py) : 0) - 0.02) { P.y = b.Y1; if (!landed || b.Y1 > landed.Y1) landed = b; }
      else if (P.vy > 0 && yPrev + H <= b.Y0 + 0.12) { P.y = b.Y0 - H - 1e-4; P.vy = Math.min(P.vy, 0); }
      else { // enfoncé de côté par une boîte mobile, on ressort par la plus courte distance
        const dxl = b.X0 - R - P.x, dxr = b.X1 + R - P.x, dzl = b.Z0 - R - P.z, dzr = b.Z1 + R - P.z; const m = Math.min(Math.abs(dxl), Math.abs(dxr), Math.abs(dzl), Math.abs(dzr));
        if (m === Math.abs(dxl)) P.x += dxl; else if (m === Math.abs(dxr)) P.x += dxr; else if (m === Math.abs(dzl)) P.z += dzl; else P.z += dzr; } } }
    unstick(W, P, list);
    // appui au sol (sonde étroite)
    let stand = null;
    if (landed) { stand = landed; } else if (P.vy <= 0.01) {
      const r2 = R * 0.6; for (let i = 0; i < list.length; i++) { const b = list[i]; if (!solid(W, b)) continue; if (P.x + r2 > b.X0 && P.x - r2 < b.X1 && P.z + r2 > b.Z0 && P.z - r2 < b.Z1 && Math.abs(P.y - b.Y1) < 0.045 && P.vy <= 0.01) { if (!stand || b.Y1 > stand.Y1) stand = b; } }
    }
    if (stand && P.vy <= 0.01) {
      const impact = -P.vy; const was = P.st; P.y = stand.Y1; P.vy = 0; P.st = "ground"; P.on = stand.i; P.jumped = false;
      if (was === "air" && impact > 3) ev.push({ e: "land", v: impact, x: P.x, y: P.y, z: P.z, k: stand.k });
      if (stand.k === "spring") { P.vy = stand.sv || K.SPRING_V; P.st = "air"; P.on = -1; P.spr = stand.i; P.jumped = false; P.coy = 0; P.buf = 0; ev.push({ e: "spring", x: P.x, y: P.y, z: P.z, i: stand.i }); }
      else if (stand.k === "crumble" && !W.cr[stand.i]) { W.cr[stand.i] = { t0: W.t }; ev.push({ e: "crumble", i: stand.i }); }
    } else if (P.st === "ground") { P.st = "air"; P.on = -1; }
    if (P.st === "air") P.on = -1;
    { const px = P.x, pz = P.z, py = P.y; stepRamps(W, P, ev); if (P.x !== px || P.z !== pz || P.y < py - 1e-6) unstick(W, P); }

    // ---- barres tournantes ----
    for (let i = 0; i < W.sweeps.length; i++) {
      const s = W.sweeps[i]; if (P.y + H < s.y || P.y > s.y + s.h) continue; const a = s.w * W.t + s.ph; const ca = Math.cos(a), sa = Math.sin(a);
      const rx = P.x - s.x, rz = P.z - s.z; const u = rx * ca + rz * sa, v = -rx * sa + rz * ca; // repère de la barre
      const lim = s.len; if (Math.abs(u) > lim + R) continue; const hw = s.th + R; if (Math.abs(v) < hw) { const sg = v >= 0 ? 1 : -1; const push = (hw - Math.abs(v)) + 0.02; P.x += -sa * sg * push; P.z += ca * sg * push; const ws = s.w * Math.abs(u); P.vx += -sa * sg * Math.min(8, ws * 0.6 + 2); P.vz += ca * sg * Math.min(8, ws * 0.6 + 2); ev.push({ e: "sweep", i }); }
    }

    // ---- stalactites qui tombent ----
    for (let i = 0; i < W.drops.length; i++) {
      const d = W.drops[i]; const y = dropY(d, W.t); if (y == null) continue; if (P.y > y + 0.2 || P.y + H < y - 1.2) continue; const rx = P.x - d.x, rz = P.z - d.z, dist = Math.hypot(rx, rz); if (dist > d.r + R) continue;
      const nx = dist > 0.01 ? rx / dist : 1, nz = dist > 0.01 ? rz / dist : 0; P.vx = nx * 5.5; P.vz = nz * 5.5; if (P.st === "ground") { P.vy = 4; P.st = "air"; P.on = -1; } if (P.st === "hang") { P.st = "air"; P.hang = null; P.grabLock = K.REGRAB; } ev.push({ e: "drop", i });
    }

    // ---- accroche de rebord ----
    if (P.st === "air" && P.vy < 2.5 && P.vy > -7.5 && P.grabLock <= 0 && !P.noGrab) {
      let gx = mx, gz = mz; if (Math.hypot(gx, gz) < 0.2) { gx = P.fx; gz = P.fz; } const gl = Math.hypot(gx, gz) || 1; gx /= gl; gz /= gl;
      const qx = P.x + gx * (R + 0.34), qz = P.z + gz * (R + 0.34);
      near(W, qx - 1, qx + 1, qz - 1, qz + 1, tmp); const cand = tmp.slice(); let best = null, bd = 9;
      for (let i = 0; i < cand.length; i++) { const b = cand[i]; if (!solid(W, b) || b.k === "spring") continue; const dy = b.Y1 - P.y; if (dy < K.REACH_LO || dy > K.REACH_HI) continue; if (qx < b.X0 || qx > b.X1 || qz < b.Z0 || qz > b.Z1) continue;
        // le joueur doit être dehors
        const dxo = Math.max(b.X0 - P.x, P.x - b.X1), dzo = Math.max(b.Z0 - P.z, P.z - b.Z1); if (Math.max(dxo, dzo) < R * 0.4) continue;
        let nx = 0, nz = 0; if (dxo >= dzo) nx = P.x < b.X0 ? -1 : 1; else nz = P.z < b.Z0 ? -1 : 1;
        if (gx * nx + gz * nz > -0.2) continue; // il faut regarder vers la paroi
        // place libre au dessus du rebord
        const hx0 = nx !== 0 ? (nx < 0 ? b.X0 - R - 0.03 : b.X1 + R + 0.03) : clamp(P.x, b.X0 + 0.12, b.X1 - 0.12), hz0 = nz !== 0 ? (nz < 0 ? b.Z0 - R - 0.03 : b.Z1 + R + 0.03) : clamp(P.z, b.Z0 + 0.12, b.Z1 - 0.12);
        const ex = hx0 - nx * (R + 0.28), ez = hz0 - nz * (R + 0.28); if (overlapAny(W, ex, b.Y1 + 0.03, ez, H - 0.06, R, b)) continue;
        // et le corps suspendu ne doit rien traverser
        if (overlapAny(W, hx0, b.Y1 - K.HANG_DY + 0.02, hz0, H - 0.04, R * 0.95)) continue;
        const d = Math.abs(dy - 1.4); if (d < bd) { bd = d; best = { b, nx, nz }; } }
      if (best) {
        const b = best.b; const hx = best.nx !== 0 ? (best.nx < 0 ? b.X0 - R - 0.03 : b.X1 + R + 0.03) : clamp(P.x, b.X0 + 0.12, b.X1 - 0.12); const hz = best.nz !== 0 ? (best.nz < 0 ? b.Z0 - R - 0.03 : b.Z1 + R + 0.03) : clamp(P.z, b.Z0 + 0.12, b.Z1 - 0.12);
        const dx = b.mv ? b.ox : 0, dy2 = b.mv ? b.oy : 0, dz = b.mv ? b.oz : 0;
        P.st = "hang"; P.hang = { box: b.i, x: hx - dx, y: b.Y1 - K.HANG_DY - dy2, z: hz - dz, nx: best.nx, nz: best.nz }; P.x = hx; P.y = b.Y1 - K.HANG_DY; P.z = hz; P.vx = P.vz = P.vy = 0; P.on = -1; P.fx = -best.nx; P.fz = -best.nz; ev.push({ e: "grab", x: P.x, y: P.y, z: P.z });
      }
    }
    return ev;
  }

  // hauteur de la pointe d'une stalactite, ou rien quand elle remonte. Elle pend, tremble, tombe en 0,45 s puis réapparaît en haut
  function dropY(d, t) { const k = ((t / d.per + d.ph) % 1 + 1) % 1; if (k < 0.62) return null; if (k < 0.8) return d.y + d.h; const f = (k - 0.8) / 0.2; return d.y + d.h * (1 - f * f); }
  const dropState = (d, t) => { const k = ((t / d.per + d.ph) % 1 + 1) % 1; return k; };
  // avance le monde d'un pas
  function tick(W) { W.t += DT; prepare(W); }

  function clonePlayer(P) { const c = Object.assign({}, P); if (P.hang) c.hang = Object.assign({}, P.hang); if (P.climb) c.climb = Object.assign({}, P.climb); return c; }
  function cloneWorldState(W) { return { t: W.t, cr: JSON.parse(JSON.stringify(W.cr)) }; }

  // ---------- corde entre deux grimpeurs ----------
  // q est la position du partenaire, firm s'il est posé ou accroché. Chacun corrige seulement son propre personnage,
  // celui qui tient une plateforme ne bouge presque pas, celui qui pend fait le pendule autour de lui
  function ropePull(P, q, firm, L) {
    const dx = P.x - q.x, dy = P.y - q.y, dz = P.z - q.z; const d = Math.sqrt(dx * dx + dy * dy + dz * dz); if (d <= L || d < 1e-6) return 0;
    const meFirm = P.st === "ground" || P.st === "hang" || P.st === "climb"; if (P.st === "hang" || P.st === "climb") return d - L;
    const share = meFirm && !firm ? 0.06 : !meFirm && firm ? 1 : 0.5; const ex = d - L, nx = dx / d, ny = dy / d, nz = dz / d;
    // corde élastique, elle rattrape une partie de l'écart à chaque pas et freine l'éloignement
    const k = Math.min(1, 0.35 + ex * 0.25); P.x -= nx * ex * share * k; P.z -= nz * ex * share * k; if (!meFirm) P.y -= ny * ex * share * k;
    const vr = P.vx * nx + (meFirm ? 0 : P.vy * ny) + P.vz * nz; if (vr > 0) { const kv = Math.min(1, 0.45 + ex * 0.3) * share; P.vx -= nx * vr * kv; P.vz -= nz * vr * kv; if (!meFirm) P.vy -= ny * vr * kv; }
    // tiré vers le bas depuis le bord, on finit par décoller
    if (meFirm && share < 1 && ex > 1.2 && ny > 0.6) { P.st = "air"; P.on = -1; }
    return ex;
  }
  return { movOff, blinkOn, ropePull, rampA, rampTop, STEEP, dropY, dropState, DT, K, clamp, makeWorld, prepare, tick, newPlayer, stepPlayer, clonePlayer, cloneWorldState, near, solid, overlapAny };
});
