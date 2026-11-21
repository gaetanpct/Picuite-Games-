// ============================================================
// VERTIGOGO — Pilote automatique (bots et vérification des parcours)
// Il joue avec le même contrôleur que les humains. Avant chaque saut il simule le saut avec la vraie physique.
// ============================================================
(function (root, factory) { if (typeof module === "object" && module.exports) module.exports = factory(require("./vgsim.js")); else root.VgPilot = factory(root.VgSim); })(typeof self !== "undefined" ? self : this, function (S) {
  const LEVELS = {
    debutant: { id: "debutant", label: "Apprenti", err: 0.2, pace: 0.8, lag: 0.35, noise: 0.35 },
    moyen: { id: "moyen", label: "Habitué", err: 0.1, pace: 0.9, lag: 0.18, noise: 0.18 },
    champion: { id: "champion", label: "Champion", err: 0.04, pace: 1, lag: 0.06, noise: 0.06 },
    prodige: { id: "prodige", label: "Prodige", err: 0, pace: 1, lag: 0, noise: 0 },
  };
  const LEVEL_LIST = Object.values(LEVELS).map((l) => ({ id: l.id, label: l.label }));
  const tmpEv = [];

  function topCenter(b) { return [(b.X0 + b.X1) / 2, (b.Z0 + b.Z1) / 2]; }
  // point visé sur la cible : le plus proche de soi, à bonne distance des bords (milieu pour les planches et les cibles étroites)
  function aimAt(b, x, z) { if (b.k === "ramp") return topCenter(b); const mx = Math.min(0.85, (b.X1 - b.X0) / 2), mz = Math.min(0.85, (b.Z1 - b.Z0) / 2); return [Math.max(b.X0 + mx, Math.min(b.X1 - mx, x)), Math.max(b.Z0 + mz, Math.min(b.Z1 - mz, z))]; }
  // nœud de la route correspondant à une boîte
  function mapNodes(C) {
    const m = new Map(); C.nodes.forEach((bi, k) => m.set(bi, k));
    // toutes les boîtes d'un objet comptent pour le nœud de son dessus (on peut atterrir sur le capot puis monter sur le toit)
    (C.objs || []).forEach((o) => { if (o.sb == null || !m.has(o.sb)) return; const k = m.get(o.sb); for (let i = o.b0; i < o.b0 + o.nb; i++) if (!m.has(i)) m.set(i, k); });
    return m;
  }

  function create(W, C, level, rnd) {
    const L = LEVELS[level] || LEVELS.moyen; const nodeOf = mapNodes(C); rnd = rnd || Math.random;
    return { W, C, L, rnd, nodeOf, cur: 0, run: false, wait: 0, tick: 0, ok: false, edge: null, lagT: 0, mistake: false, since: 0, last: -1, drop: false };
  }

  // essai de saut complet avec la vraie physique, renvoie vrai si l'on se réceptionne sur la boîte cible
  // portée maximale d'un saut depuis ce point, calcul prudent (gravité la plus faible, vitesse maximale, accroche comprise)
  function outOfReach(W, P, b) {
    const am = b.mv ? b.mv.amp : 0; const gx = Math.max(0, b.X0 - am - P.x, P.x - b.X1 - am), gz = Math.max(0, b.Z0 - am - P.z, P.z - b.Z1 - am); const gap = Math.hypot(gx, gz);
    const g = S.K.G * 0.6, vy = Math.max(P.vy, S.K.JV); const dh = b.Y1 + (b.mv && b.mv.ax === "y" ? am : 0) - P.y; if (dh > (vy * vy) / (2 * g) + S.K.REACH_HI + 0.2) return true;
    const t = Math.min(1.7, (vy + Math.sqrt(Math.max(0, vy * vy - 2 * g * Math.min(dh, (vy * vy) / (2 * g))))) / g + 0.7); const v = Math.max(S.K.AIR_MAX, Math.hypot(P.vx, P.vz)) + 0.5; return gap > v * t + 1.2;
  }
  function trialJump(st, P, target, jumpNow, lenient) {
    if (outOfReach(st.W, P, st.W.boxes[target])) return false;
    const W = st.W; const t0 = W.t; const c = S.clonePlayer(P); const crSave = JSON.stringify(W.cr); let ok = false; let jumped = false;
    for (let i = 0; i < 100; i++) {
      W.t = t0 + (i + 1) * S.DT; S.prepare(W); const b = W.boxes[target]; const am = aimAt(b, c.x, c.z); const gx = am[0] - c.x, gz = am[1] - c.z; const gl = Math.hypot(gx, gz) || 1;
      let jump = true; if (!jumpNow && !jumped) jump = false; jumped = true;
      tmpEv.length = 0; S.stepPlayer(W, c, { mx: gx / gl, mz: gz / gl, jump }, tmpEv);
      if (b.k === "spring" && tmpEv.some((e) => e.e === "spring" && e.i === target)) { ok = true; break; }
      if (c.st === "ground" && c.on !== target && st.nodeOf.has(c.on) && st.nodeOf.get(c.on) > st.nodeOf.get(target)) { ok = true; break; } if (c.st === "ground" && c.on === target) { ok = c.x > b.X0 + 0.3 && c.x < b.X1 - 0.3 && c.z > b.Z0 + 0.3 && c.z < b.Z1 - 0.3; if (lenient || b.X1 - b.X0 < 1.4 || b.Z1 - b.Z0 < 1.4) ok = true; break; } const later = (bx) => bx === target || (st.nodeOf.has(bx) && st.nodeOf.get(bx) > st.nodeOf.get(target)); if (c.st === "hang" && later(c.hang.box)) { ok = true; break; } if (c.st === "climb") { ok = later(c.climb.box); break; }
      if (c.y < b.Y1 - 6 && c.vy < 0) break; if (c.st === "ground" && i > 3) break;
    }
    W.cr = JSON.parse(crSave); W.t = t0 - S.DT; S.prepare(W); W.t = t0; S.prepare(W); return ok;
  }

  // l'essai doit aussi réussir avec un petit décalage de départ, pour éviter les réussites de justesse
  function nudge(P, ux, uz) { const c = S.clonePlayer(P); c.x -= ux * 0.06; c.z -= uz * 0.06; return c; }

  // entrée du pilote à cet instant
  function step(st, P) {
    const W = st.W, C = st.C, L = st.L; st.tick++; const inp = { mx: 0, mz: 0, jump: false, drop: false };
    // où sommes nous dans la route
    let here = -1; if (P.st === "ground" && P.on >= 0) here = st.nodeOf.has(P.on) ? st.nodeOf.get(P.on) : -1;
    if (P.st === "hang") { const k = st.nodeOf.get(P.hang.box); inp.jump = (st.tick % 12) < 2; if (k !== undefined && k + 1 < st.cur) inp.drop = true; return inp; }
    if (P.st === "climb") return inp;
    if (here >= 0) { if (here !== st.cur) { st.cur = here; st.run = false; st.wait = 0; st.mistake = false; st.lagT = 0; st.stay = 0; st.lostT = 0; } st.since = 0; } else st.since += S.DT;
    // un bot coincé trop longtemps saute dans le vide pour repartir de son point de reprise
    st.stay = (st.stay || 0) + S.DT; if (P.st === "ground" && here < 0) st.lostT = (st.lostT || 0) + S.DT; else st.lostT = 0;
    if (st.giveUp && P.st === "ground" && (st.stay > 18 || st.lostT > 7)) {
      // on quitte l'objet par son bord le plus proche, puis on tourne autour si quelque chose bloque
      const b = W.boxes[P.on] || { X0: P.x - 1, X1: P.x + 1, Z0: P.z - 1, Z1: P.z + 1 }; const d = [[P.x - b.X0, -1, 0], [b.X1 - P.x, 1, 0], [P.z - b.Z0, 0, -1], [b.Z1 - P.z, 0, 1]].sort((a, c) => a[0] - c[0]);
      const k = Math.floor(((st.stay > 18 ? st.stay - 18 : st.lostT - 7)) / 2) % 4; inp.mx = d[k][1]; inp.mz = d[k][2]; inp.jump = st.tick % 40 < 2; if (st.stay > 30) st.stay = 0; if (st.lostT > 19) st.lostT = 0; return inp;
    }
    // un plot de ressort relance dans la même image, on le compte comme franchi
    if (P.spr != null) { const ks = st.nodeOf.get(P.spr); P.spr = null; if (ks !== undefined && ks >= st.cur) { st.cur = ks; st.run = false; st.wait = 0; st.mistake = false; st.lagT = 0; st.since = 0; } }
    const nextN = st.cur + 1; if (nextN >= C.nodes.length) { st.ok = true; return inp; }
    let target = C.nodes[nextN]; let tb = W.boxes[target]; const lost = P.st === "ground" && here < 0 && P.on >= 0 && W.boxes[P.on]; let here0 = lost ? W.boxes[P.on] : W.boxes[C.nodes[st.cur]];
    // posé sur une partie basse de l'objet (capot, marche) : on remonte d'abord sur son dessus
    if (P.st === "ground" && here >= 0 && P.on !== C.nodes[here] && P.y < W.boxes[C.nodes[here]].Y1 - 0.3) { here0 = W.boxes[P.on]; target = C.nodes[here]; tb = W.boxes[target]; }
    const tc = topCenter(tb);
    if (P.st === "air") { // en l'air, on vise la cible
      const am = aimAt(tb, P.x, P.z); const gx = am[0] - P.x, gz = am[1] - P.z, gl = Math.hypot(gx, gz) || 1; inp.mx = gx / gl; inp.mz = gz / gl; inp.jump = true;
      if (L.noise > 0) { inp.mx += (st.rnd() - 0.5) * L.noise; inp.mz += (st.rnd() - 0.5) * L.noise; } return inp;
    }
    // posé sur un objet hors de la route (appui, chemin de traverse) : on vise directement le prochain nœud depuis là
    if (P.st !== "ground" || (here < 0 && !lost)) return inp;
    // ressort : on marche sur le plot, c'est lui qui lance
    if (tb.k === "spring" && tb.Y1 < here0.Y1 + 0.25) { const gx = tc[0] - P.x, gz = tc[1] - P.z, gl = Math.hypot(gx, gz) || 1; inp.mx = gx / gl * L.pace; inp.mz = gz / gl * L.pace; return inp; }
    // le nœud courant est un plot de ressort : il a déjà lancé
    if (here0.k === "spring") { inp.mx = 0; inp.mz = 0; return inp; }
    // saut vers la cible : on court vers le milieu du bord qui regarde la cible
    const ac = topCenter(here0); const ddx = tc[0] - ac[0], ddz = tc[1] - ac[1]; let ex, ez;
    // cible collée ou emboîtée dans la plateforme actuelle (étages d'un pin, toit d'une voiture) : on saute depuis son pied
    const nearT = here0.k !== "ramp" && tb.k !== "ramp" && !(tb.X0 > here0.X1 + 0.6 || tb.X1 < here0.X0 - 0.6 || tb.Z0 > here0.Z1 + 0.6 || tb.Z1 < here0.Z0 - 0.6);
    if (nearT) {
      if (st.lpNode !== st.cur || !st.lps) {
        st.lpNode = st.cur; st.lpi = 0; st.lpT = 0; const out = [];
        for (let x = here0.X0 + 0.35; x <= here0.X1 - 0.35 + 1e-6; x += 0.25) for (let z = here0.Z0 + 0.35; z <= here0.Z1 - 0.35 + 1e-6; z += 0.25) {
          const d = Math.hypot(Math.max(0, tb.X0 - x, x - tb.X1), Math.max(0, tb.Z0 - z, z - tb.Z1)); if (d < S.K.R + 0.08 || d > 1.9) continue;
          if (S.overlapAny(W, x, here0.Y1 + 0.04, z, S.K.H - 0.08, S.K.R + 0.04, here0)) continue; out.push([x, z, d]);
        }
        out.sort((p, q) => p[2] - q[2]); st.lps = out.slice(0, 10);
      }
      st.lp = st.lps[st.lpi] || null; if (st.lp) { st.lpT += S.DT; if (st.lpT > 1.6) { st.lpi++; st.lpT = 0; } }
      if (st.lp) {
        const dx = st.lp[0] - P.x, dz = st.lp[1] - P.z, d = Math.hypot(dx, dz);
        if (d > 0.18) { inp.mx = dx / d * L.pace; inp.mz = dz / d * L.pace; return inp; }
        const gx = tc[0] - P.x, gz = tc[1] - P.z, gl = Math.hypot(gx, gz) || 1; inp.mx = gx / gl * 0.05; inp.mz = gz / gl * 0.05;
        const ready = st.tick % 2 === 0 && trialJump(st, P, target, true, true); if (ready) { if (st.lagT < L.lag * st.rnd()) { st.lagT += S.DT; return inp; } inp.jump = true; } return inp;
      }
    }
    // planche ou objet orienté : on court vers le bout qui regarde la cible, en restant sur la planche
    if (here0.k === "ramp") {
      const rp = here0.rp; const tx = tc[0] - rp.cx, tz = tc[1] - rp.cz; const tu = tx * rp.ux + tz * rp.uz, tv = -tx * rp.uz + tz * rp.ux; const hl = Math.max(0.2, rp.len / 2 - 0.35), hw = Math.max(0.1, rp.wid / 2 - 0.35);
      let eu, ev; if (Math.abs(tu) / rp.len >= Math.abs(tv) / rp.wid) { eu = Math.sign(tu) * hl; ev = Math.max(-hw, Math.min(hw, tv)); } else { ev = Math.sign(tv) * hw; eu = Math.max(-hl, Math.min(hl, tu)); }
      const rx = rp.cx + eu * rp.ux - ev * rp.uz, rz = rp.cz + eu * rp.uz + ev * rp.ux; const dd = Math.hypot(rx - P.x, rz - P.z); const vx = dd > 0.05 ? (rx - P.x) / dd : tx / (Math.hypot(tx, tz) || 1), vz = dd > 0.05 ? (rz - P.z) / dd : tz / (Math.hypot(tx, tz) || 1);
      inp.mx = vx * L.pace; inp.mz = vz * L.pace; if (dd < 0.2) { inp.mx *= 0.1; inp.mz *= 0.1; }
      const ready = st.tick % 2 === 0 && trialJump(st, P, target, true, false) && trialJump(st, nudge(P, vx, vz), target, true, false);
      if (ready || (dd < 0.25 && st.tick % 2 === 0 && trialJump(st, P, target, true, true))) { if (st.lagT < L.lag * st.rnd()) { st.lagT += S.DT; return inp; } inp.jump = true; }
      return inp;
    }
    { const cl = (v, a, b) => Math.max(a, Math.min(b, v)); ex = tb.X0 > here0.X1 ? here0.X1 - 0.15 : tb.X1 < here0.X0 ? here0.X0 + 0.15 : cl(tc[0], here0.X0 + 0.25, here0.X1 - 0.25); ez = tb.Z0 > here0.Z1 ? here0.Z1 - 0.15 : tb.Z1 < here0.Z0 ? here0.Z0 + 0.15 : cl(tc[1], here0.Z0 + 0.25, here0.Z1 - 0.25); }
    // bloqué depuis un moment : on essaie d'autres points d'appel tout autour, les plus proches de la cible d'abord
    if (st.sNode !== st.cur) { st.sNode = st.cur; st.sT = 0; st.sC = null; st.sK = -1; } st.sT += S.DT;
    if (st.sT > 2.2) {
      if (!st.sC) { const out = []; const ins = 0.22; const add = (x, z) => { const d = Math.hypot(Math.max(0, tb.X0 - x, x - tb.X1), Math.max(0, tb.Z0 - z, z - tb.Z1)); out.push([x, z, d]); };
        for (let x = here0.X0 + ins; x <= here0.X1 - ins + 1e-6; x += 0.45) { add(x, here0.Z0 + ins); add(x, here0.Z1 - ins); } for (let z = here0.Z0 + ins; z <= here0.Z1 - ins + 1e-6; z += 0.45) { add(here0.X0 + ins, z); add(here0.X1 - ins, z); }
        out.sort((a, b) => a[2] - b[2]); st.sC = out.slice(0, 10); }
      const k = Math.floor((st.sT - 2.2) / 2.2); const c = st.sC[k % Math.max(1, st.sC.length)]; if (c) { ex = c[0]; ez = c[1]; if (k !== st.sK) { st.sK = k; st.run = false; st.wait = 0; } }
    }
    // direction du saut, du point d'appel vers le milieu de la cible (les sauts en diagonale comptent aussi)
    const amE = aimAt(tb, ex, ez); let jdx = amE[0] - ex, jdz = amE[1] - ez; { const l = Math.hypot(jdx, jdz) || 1; jdx /= l; jdz /= l; }
    const toEdge = Math.hypot(ex - P.x, ez - P.z); let ux = (ex - P.x) / (toEdge || 1), uz = (ez - P.z) / (toEdge || 1); if (toEdge < 0.05) { ux = jdx; uz = jdz; }
    // marche arrière pour prendre de l'élan
    if (here0.mv) st.run = true; // sur un objet qui bouge, pas d'élan, on guette le bon moment au bord
    if (!st.run) { const back = 2.4; const sx = Math.max(here0.X0 + 0.5, Math.min(here0.X1 - 0.5, ex - jdx * (back + 0.3))), sz = Math.max(here0.Z0 + 0.5, Math.min(here0.Z1 - 0.5, ez - jdz * (back + 0.3))); const d2 = Math.hypot(sx - P.x, sz - P.z); if (d2 > 0.5 && st.wait <= 0) { inp.mx = (sx - P.x) / d2 * L.pace; inp.mz = (sz - P.z) / d2 * L.pace; if (d2 < 0.8) st.run = true; return inp; } st.run = true; }
    if (st.wait > 0) { st.wait -= S.DT; if (st.wait <= 0) st.run = false; return inp; }
    inp.mx = ux * L.pace; inp.mz = uz * L.pace;
    const ready = st.tick % 2 === 0 && trialJump(st, P, target, true, nearT) && trialJump(st, nudge(P, ux, uz), target, true, nearT);
    if (st.mistake === false && L.err > 0 && st.rnd() < L.err && toEdge < 1.2) { st.mistake = "go"; }
    if (ready || st.mistake === "go" && toEdge < 0.5) { if (st.lagT < L.lag * st.rnd()) { st.lagT += S.DT; return inp; } inp.jump = true; return inp; }
    if (toEdge < 0.28) { inp.mx = 0; inp.mz = 0; if (!here0.mv) st.wait = 0.5 + st.rnd() * 0.6; }
    return inp;
  }

  // Vérifie un lien de la route : le pilote doit arriver du nœud k au nœud k+1 dans le temps imparti
  function checkLink(C, k, t0, maxT) {
    // le monde est construit une fois par parcours, puis remis à zéro pour chaque lien
    let W = C._W; if (!W || W._nb !== C.boxes.length) { W = S.makeWorld(C); W._nb = C.boxes.length; try { Object.defineProperty(C, "_W", { value: W, writable: true, configurable: true, enumerable: false }); } catch (e) { /* rien */ } }
    W.cr = {}; W.t = t0; S.prepare(W); const nb = W.boxes[C.nodes[k]]; const c = startSpot(W, nb); const P = S.newPlayer(c[0], nb.Y1, c[1], 0); P.on = nb.i; P.st = "ground";
    if (nb.k === "ramp") { P.x = nb.rp.cx; P.z = nb.rp.cz; P.y = S.rampTop(nb, W.t, P.x, P.z).h; }
    if (nb.k === "spring") { // on arrive sur le ressort en courant, comme en vrai
      const tb0 = W.boxes[C.nodes[k + 1]], pb = k > 0 ? W.boxes[C.nodes[k - 1]] : null; const tcx = (tb0.X0 + tb0.X1) / 2, tcz = (tb0.Z0 + tb0.Z1) / 2; let dx = tcx - c[0], dz = tcz - c[1]; const dl = Math.hypot(dx, dz) || 1; dx /= dl; dz /= dl;
      if (pb) { const px = (pb.X0 + pb.X1) / 2, pz = (pb.Z0 + pb.Z1) / 2; const q = S.K.R + 0.08; P.x = Math.max(nb.X0 + q, Math.min(nb.X1 - q, px)); P.z = Math.max(nb.Z0 + q, Math.min(nb.Z1 - q, pz)); }
      P.st = "air"; P.on = -1; P.y = nb.Y1 + 0.04; P.vy = -1.5; P.vx = dx * 5.4; P.vz = dz * 5.4;
    }
    const st = create(W, C, "prodige", () => 0.5); st.cur = k; const ev = [];
    for (let i = 0; i < Math.round(maxT * 60); i++) { W.t += S.DT; S.prepare(W); const inp = step(st, P); S.stepPlayer(W, P, inp, ev); const sp = ev.some((e) => e.e === "spring"); ev.length = 0; if (sp && C.boxes[C.nodes[k + 1]].k === "spring") return { ok: true, t: i / 60 }; if (P.st === "ground" && P.on >= 0 && st.nodeOf.get(P.on) > k) { const nk = st.nodeOf.get(P.on); const nbx = W.boxes[C.nodes[nk]]; if (C.nodes[nk] === P.on || P.y > nbx.Y1 - 1.0) return { ok: true, t: i / 60 }; } if (P.y < nb.Y1 - 12) return { ok: false, why: "chute", t: i / 60 }; }
    return { ok: false, why: "temps", t: maxT };
  }
  // point libre sur le dessus d'une plateforme, le plus proche du centre (des étages peuvent occuper le milieu)
  function startSpot(W, b) {
    const c = topCenter(b); if (!S.overlapAny(W, c[0], b.Y1 + 0.03, c[1], S.K.H - 0.05, S.K.R, b)) return c; let best = null, bd = 1e9;
    for (let x = b.X0 + 0.45; x <= b.X1 - 0.45 + 1e-6; x += 0.3) for (let z = b.Z0 + 0.45; z <= b.Z1 - 0.45 + 1e-6; z += 0.3) { if (S.overlapAny(W, x, b.Y1 + 0.03, z, S.K.H - 0.05, S.K.R, b)) continue; const d = Math.hypot(x - c[0], z - c[1]); if (d < bd) { bd = d; best = [x, z]; } }
    return best || c;
  }
  // memo : résultats déjà connus pour des liens identiques (même géométrie autour), maxT : temps maximum par lien
  // clé d'un lien, relative au point de départ : un lien identique ailleurs dans le parcours garde son résultat
  let LAST_DYN = true;
  function linkKey(C, k) {
    const W = C._W; const a = C.boxes[C.nodes[k]], b = C.boxes[C.nodes[k + 1]]; const ox = a.x0, oy = a.y1, oz = a.z0; const r = (v, o) => Math.round((v - o) * 100);
    const enc = (q) => [r(q.x0, ox), r(q.x1, ox), r(q.y0, oy), r(q.y1, oy), r(q.z0, oz), r(q.z1, oz)].join(",") + q.k + (q.mv ? "m" + q.mv.ax + q.mv.amp.toFixed(2) + q.mv.per.toFixed(2) + q.mv.ph.toFixed(3) : "") + (q.spin ? "s" + q.spin.toFixed(3) : "") + (q.rp ? "r" + [q.rp.ux, q.rp.uz, q.rp.a0, q.rp.len, q.rp.wid].map((v) => v.toFixed(3)).join(",") : "") + (q.sv ? "v" + q.sv : "") + (q.cv ? "c" + q.cv.join(",") : "");
    const x0 = Math.min(a.x0, b.x0) - 3, x1 = Math.max(a.x1, b.x1) + 3, z0 = Math.min(a.z0, b.z0) - 3, z1 = Math.max(a.z1, b.z1) + 3, y0 = Math.min(a.y0, b.y0) - 3, y1 = Math.max(a.y1, b.y1) + 4;
    const near = []; if (W) S.near(W, x0, x1, z0, z1, near); let dyn = !!(a.mv || b.mv || a.k === "crumble" || b.k === "crumble" || a.spin || b.spin); const parts = [enc(a), enc(b)];
    near.forEach((q) => { if (q === a || q === b) return; const qy0 = q.y0 - (q.mv && q.mv.ax === "y" ? q.mv.amp : 0), qy1 = q.y1 + (q.mv && q.mv.ax === "y" ? q.mv.amp : 0); if (qy1 < y0 || qy0 > y1) return; if (q.mv) { const am = q.mv.amp; if (q.x1 + am < x0 || q.x0 - am > x1 || q.z1 + am < z0 || q.z0 - am > z1) return; dyn = true; } else if (q.x1 < x0 || q.x0 > x1 || q.z1 < z0 || q.z0 > z1) return; if (q.k === "crumble" || q.spin) dyn = true; parts.push(enc(q)); });
    (W ? W.ramps : []).forEach((q) => { if (q === a || q === b || q.x1 < x0 || q.x0 > x1 || q.z1 < z0 || q.z0 > z1 || q.y1 < y0 || q.y0 > y1) return; parts.push(enc(q)); });
    (C.sweeps || []).concat(C.drops || []).forEach((q) => { if (q.x < x0 || q.x > x1 || q.z < z0 || q.z > z1 || q.y < y0 || q.y > y1) return; dyn = true; parts.push("d" + [r(q.x, ox), r(q.y, oy), r(q.z, oz), q.per || q.w, q.ph].join(",")); });
    parts.sort(); LAST_DYN = dyn; return (dyn ? "s" + a.step + "|" : "") + parts.join("|");
  }
  function validate(C, memo, maxT0, stopFirst) {
    const bad = []; const spans = [0, 2.3]; let maxT = 0; const lim = maxT0 || 26;
    if (memo && !C._W) checkLink(C, 0, 0, 0.05);
    for (let k = 0; k + 1 < C.nodes.length; k++) {
      const key = memo ? linkKey(C, k) : null; if (memo && memo.has(key)) { const m = memo.get(key); if (!m.ok) { bad.push(m.b); if (stopFirst) break; } continue; }
      // sans rien qui bouge autour, un second essai à un autre instant donnerait exactement le même résultat
      const sp = memo && !LAST_DYN ? [0] : spans;
      let ok = false, last = null; for (const t0 of sp) { const r = checkLink(C, k, t0 + (C.boxes[C.nodes[k]].step != null ? (C.boxes[C.nodes[k]].step * 0.37) % 9 : k * 0.37), lim); last = r; if (r.ok) { ok = true; maxT = Math.max(maxT, r.t); break; } }
      const b = { k, why: last.why, kind: C.boxes[C.nodes[k + 1]].k }; if (!ok) bad.push(b); if (memo) memo.set(key, { ok, b });
      // le premier saut raté suffit, la suite du parcours changera de toute façon une fois l'étape remplacée
      if (!ok && stopFirst) break;
    }
    return { ok: bad.length === 0, bad, maxT };
  }
  // chemin court (raccourci secret ou chemin de traverse) : chaque saut doit passer
  function chainOk(C, list) {
    const C2 = Object.assign({}, C, { nodes: list }); try { Object.defineProperty(C2, "_W", { value: C._W, writable: true, configurable: true, enumerable: false }); } catch (e) { /* rien */ }
    for (let k = 0; k + 1 < list.length; k++) { let good = false; for (const t0 of [0, 2.3]) { if (checkLink(C2, k, t0, 14).ok) { good = true; break; } } if (!good) return false; }
    return true;
  }
  // construit un parcours entièrement vérifié : les étapes dont un saut échoue sont remplacées par un repli sûr, puis on revérifie
  function build(Cr, opts, log) {
    let best = null; const t0 = Date.now();
    for (let salt = 0; salt < 6; salt++) {
      let skip = [], noAlt = [], noSc = [], C = null, r = null; const memo = new Map(); const altOk = new Set(), scOk = new Set(); let ok = false;
      for (let it = 0; it < 40; it++) {
        const ti = Date.now(); C = Cr.generate(Object.assign({}, opts, { salt, skip, noAlt, noSc })); r = validate(C, memo, 11, true);
        if (log && opts.verbose) log("  essai " + it + " " + (Date.now() - ti) + " ms, " + r.bad.length + " douteux");
        if (!r.ok) {
          const add = []; r.bad.forEach((x) => { const tb = C.boxes[C.nodes[x.k + 1]], sb = C.boxes[C.nodes[x.k]]; let st = tb.step; if (st == null || skip.indexOf(st) >= 0 || add.indexOf(st) >= 0) st = sb.step; if (st != null && skip.indexOf(st) < 0 && add.indexOf(st) < 0) add.push(st); });
          if (!add.length) break; skip = skip.concat(add); continue;
        }
        // la route passe, on vérifie les chemins de traverse et les raccourcis, ceux qui ne passent pas sont retirés et on revérifie
        const key = (a) => JSON.stringify([a.from, a.to, a.pads.map((i) => [C.boxes[i].x0, C.boxes[i].z0, C.boxes[i].y1].map((v) => Math.round(v * 100)))]);
        const badA = C.alts.filter((a) => { const k = key(a); if (altOk.has(k)) return false; const g = chainOk(C, [a.from].concat(a.pads, [a.to])); if (g) altOk.add(k); return !g; }).map((a) => a.id);
        const badS = C.secrets.filter((sc) => { const k = key(sc); if (scOk.has(k)) return false; const g = chainOk(C, [sc.from].concat(sc.pads, [sc.to])); if (g) scOk.add(k); return !g; }).map((sc) => sc.id);
        if (!badA.length && !badS.length) { ok = true; break; }
        noAlt = noAlt.concat(badA); noSc = noSc.concat(badS);
      }
      if (ok) { best = { C, salt, skip, noAlt, noSc, ok: true, bad: 0, ms: Date.now() - t0 }; break; }
      if (!best || r.bad.length < best.bad) best = { C, salt, skip, noAlt, noSc, ok: false, bad: r.bad.length, ms: Date.now() - t0 };
      if (log) log("vertigogo, graine " + opts.seed + " sel " + salt + " encore " + r.bad.length + " sauts douteux");
    }
    return best;
  }
  return { LEVELS, LEVEL_LIST, create, step, trialJump, checkLink, validate, startSpot, chainOk, build };
});
