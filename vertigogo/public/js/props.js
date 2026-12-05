// ============================================================
// VERTIGOGO — Objets du parcours (arbres, voitures, meubles, trampolines...)
// Les modèles viennent de assets/props.glb (CC0, KayKit et Kenney).
// Les arbres, champignons, trampolines et tapis roulants sont dessinés par le code.
// Si le fichier ne charge pas, la scène garde des plateformes simples.
// ============================================================
(function () {
  const T = THREE; const TAU = Math.PI * 2;
  const P3 = { state: 0, P: {}, Q: {}, Z: {}, zState: 0, zWait: [], waiters: [] }; window.VgProps3D = P3;
  const compat = () => !!(window.PicuiteGL && PicuiteGL.compat && PicuiteGL.compat());
  P3.ok = () => P3.state === 2 && !compat();
  P3.pending = () => P3.state === 1;
  P3.load = function (cb) {
    if (P3.state === 2 || P3.state === 3) return cb && cb();
    if (cb) P3.waiters.push(cb); if (P3.state === 1) return;
    const done = (ok) => { P3.state = ok ? 2 : 3; const w = P3.waiters; P3.waiters = []; w.forEach((f) => { try { f(); } catch (e) { /* rien */ } }); };
    if (compat() || !T.GLTFLoader) { P3.state = 3; return cb && cb(); }
    P3.state = 1;
    // deux bibliothèques, les objets historiques (props.glb) et les nouveaux objets du grand assemblage (parts.glb)
    const get = (f) => fetch(f).then((r) => { if (!r.ok) throw new Error(f); return r.arrayBuffer(); });
    const parse = (b) => new Promise((res, rej) => new T.GLTFLoader().parse(b, "", res, rej));
    Promise.all([get("assets/props.glb").then(parse), get("assets/parts.glb").then(parse).catch(() => null)]).then(([a, b]) => {
      a.scene.children.forEach((n) => { P3.P[n.name] = lambert(n); }); if (b) b.scene.children.forEach((n) => { P3.Q[n.name] = lambert(n); });
      done(Object.keys(P3.P).length > 20);
    }).catch(() => done(false));
  };
  // la bibliothèque du grand bazar, chargée seulement quand une partie en a besoin
  P3.loadBazar = function (cb) {
    if (P3.zState === 2) return cb(true); P3.zWait.push(cb); if (P3.zState === 1) return; P3.zState = 1;
    fetch("assets/bazar.glb").then((r) => { if (!r.ok) throw new Error("bazar"); return r.arrayBuffer(); }).then((b) => new Promise((res, rej) => new T.GLTFLoader().parse(b, "", res, rej))).then((g) => { g.scene.children.forEach((n) => { P3.Z[n.name] = lambert(n); }); P3.zState = 2; const w = P3.zWait; P3.zWait = []; w.forEach((f) => f(true)); })
      .catch(() => { P3.zState = 0; const w = P3.zWait; P3.zWait = []; w.forEach((f) => f(false)); });
  };
  // matériaux mats et légers, sans reflets métalliques qui noircissent sans carte d'environnement
  const LCACHE = new Map();
  function lambert(root) {
    root.traverse((o) => {
      if (!o.isMesh) return; const conv = (m) => { if (!m || m.isMeshLambertMaterial) return m; let L = LCACHE.get(m); if (!L) { L = new T.MeshLambertMaterial({ color: m.color ? m.color.clone() : 0xffffff, map: m.map || null, vertexColors: !!m.vertexColors, emissive: m.emissive ? m.emissive.clone() : 0x000000, emissiveMap: m.emissiveMap || null, transparent: !!m.transparent, opacity: m.opacity != null ? m.opacity : 1, side: m.side, alphaTest: m.alphaTest || 0 }); LCACHE.set(m, L); } return L; };
      o.material = Array.isArray(o.material) ? o.material.map(conv) : conv(o.material);
    });
    return root;
  }

  // ---------- petites textures ----------
  const cache = {}; let seed = 4242; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function tex(key, w, h, draw) {
    if (cache[key]) return cache[key]; const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); draw(g, w, h);
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; if (T.sRGBEncoding) t.encoding = T.sRGBEncoding; cache[key] = t; return t;
  }
  const bark = (dead) => tex("bark" + dead, 128, 128, (g, s) => {
    g.fillStyle = dead ? "#5a4c46" : "#7a5230"; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 46; i++) { const x = rnd() * s, w = 2 + rnd() * 5; g.fillStyle = dead ? (rnd() < 0.5 ? "#3a302c" : "#6e605a") : (rnd() < 0.5 ? "#4e3320" : "#9a6a3e"); g.globalAlpha = 0.55; g.fillRect(x, 0, w, s); }
    g.globalAlpha = 0.5; g.strokeStyle = dead ? "#241c1a" : "#3a2414"; g.lineWidth = 2; for (let i = 0; i < 9; i++) { const y = rnd() * s; g.beginPath(); g.moveTo(0, y); g.lineTo(s, y + rnd() * 10 - 5); g.stroke(); } g.globalAlpha = 1;
  });
  const netTex = () => tex("net", 64, 64, (g, s) => { g.fillStyle = "#2f6bd8"; g.fillRect(0, 0, s, s); g.strokeStyle = "#8fb8ff"; g.lineWidth = 3; for (let i = 0; i <= s; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, s); g.moveTo(0, i); g.lineTo(s, i); g.stroke(); } });
  const beltTex = () => tex("belt", 128, 64, (g, w, h) => {
    g.fillStyle = "#34383e"; g.fillRect(0, 0, w, h); g.fillStyle = "#ffcf1a";
    for (let k = 0; k < 2; k++) { const x = k * 64 + 12; g.beginPath(); g.moveTo(x, 8); g.lineTo(x + 26, 8); g.lineTo(x + 44, h / 2); g.lineTo(x + 26, h - 8); g.lineTo(x, h - 8); g.lineTo(x + 18, h / 2); g.closePath(); g.fill(); }
    g.fillStyle = "rgba(255,255,255,0.08)"; for (let i = 0; i < 80; i++) g.fillRect(rnd() * w, rnd() * h, 2, 2);
  });
  const dotTex = () => tex("dots", 64, 64, (g, s) => { g.fillStyle = "#fff"; g.fillRect(0, 0, s, s); });

  const lin = (c) => { const k = new T.Color(c); if (T.sRGBEncoding && k.convertSRGBToLinear) k.convertSRGBToLinear(); return k; };
  const lam = (c, o) => new T.MeshLambertMaterial(Object.assign({}, o || {}, { color: lin(c) }));
  const MAT = {};
  const mat = (k, f) => MAT[k] || (MAT[k] = f());
  const shade = (o, on) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = !!on; m.receiveShadow = !!on; } }); return o; };
  const mesh = (geo, m, x, y, z) => { const o = new T.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); return o; };
  const G = {}; const geo = (k, f) => G[k] || (G[k] = f());

  // ---------- modèles ----------
  function modelPart(p) {
    const src = P3.P[p.m]; if (!src) return null; const inner = src.clone(true); inner.scale.setScalar(p.s); inner.position.set(-p.piv[0] * p.s, -p.piv[1] * p.s, -p.piv[2] * p.s);
    const piv = new T.Group(); piv.add(inner); return piv;
  }
  function buildModels(obj, sh) {
    const g = new T.Group(); const ca = Math.cos(obj.ang), sa = Math.sin(obj.ang); const fx = ca, fz = -sa, nx = sa, nz = ca; let n = 0;
    for (const p of obj.parts) {
      const m = modelPart(p); if (!m) continue; m.rotation.y = obj.ang + p.ry * Math.PI / 2;
      m.position.set(fx * p.p[0] + nx * p.p[2], p.p[1], fz * p.p[0] + nz * p.p[2]); g.add(m); n++;
    }
    if (!n) return null; g.position.set(obj.px, obj.py, obj.pz); shade(g, sh); return g;
  }

  // ---------- arbre ----------
  function limb(from, to, top, h, wid, dead) {
    // octogone aplati, dessus plat à la hauteur exacte de la boîte, un peu plus épais vers le tronc
    const dx = to[0] - from[0], dz = to[1] - from[1]; const len = Math.hypot(dx, dz); const H = Math.max(h * 1.9, 0.7);
    const g = new T.CylinderGeometry(0.92, 1.0, len, 8, 1); g.rotateY(Math.PI / 8); g.rotateZ(-Math.PI / 2);
    const m = new T.Mesh(g, mat("bark" + dead, () => lam(0xffffff, { map: bark(dead) }))); m.scale.set(1, H / 1.848, Math.max(wid, 0.8) * 1.1 / 1.848);
    const grp = new T.Group(); grp.add(m); grp.position.set((from[0] + to[0]) / 2, top - H / 2, (from[1] + to[1]) / 2); grp.rotation.y = -Math.atan2(dz, dx); return grp;
  }
  function leafClump(r, c) { const o = new T.Mesh(geo("clump", () => new T.IcosahedronGeometry(1, 1)), lam(c, { flatShading: true })); o.scale.set(r, r * 0.82, r); o.rotation.set(rnd() * 3, rnd() * 3, rnd() * 3); return o; }
  function buildTree(obj, C, ctx) {
    const bs = C.boxes.slice(obj.b0, obj.b0 + obj.nb); const dead = obj.style === "mort"; const g = new T.Group();
    const tb = bs[1]; const cx = (tb.x0 + tb.x1) / 2, cz = (tb.z0 + tb.z1) / 2;
    // tronc
    const th = tb.y1 - tb.y0; const trunk = mesh(new T.CylinderGeometry(0.42, 0.62, th, 9), mat("bark" + dead, () => lam(0xffffff, { map: bark(dead) })), cx, (tb.y0 + tb.y1) / 2, cz); trunk.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = v * th / 3; });
    g.add(trunk);
    const root = mesh(new T.CylinderGeometry(0.62, 1.5, 1.6, 9), trunk.material, cx, tb.y0 + 0.8, cz); g.add(root);
    // grosses branches
    [bs[0], bs[2], bs[3]].forEach((b, i) => {
      const w = b.x1 - b.x0, d = b.z1 - b.z0; const alongX = w >= d; const h = b.y1 - b.y0; const wid = alongX ? d : w;
      const tipDir = alongX ? ((b.x0 + b.x1) / 2 > cx ? 1 : -1) : ((b.z0 + b.z1) / 2 > cz ? 1 : -1);
      const tip = alongX ? (tipDir > 0 ? b.x1 : b.x0) : (tipDir > 0 ? b.z1 : b.z0);
      const from = [cx, cz], to = alongX ? [tip, (b.z0 + b.z1) / 2] : [(b.x0 + b.x1) / 2, tip];
      const grp = limb(from, to, b.y1, h, wid, dead); g.add(grp);
      // petites brindilles sous la branche
      const mx = (b.x0 + b.x1) / 2, mz = (b.z0 + b.z1) / 2;
      for (let k = 0; k < 3; k++) { const tw = mesh(new T.ConeGeometry(0.12, 1.1 + rnd() * 0.7, 5), trunk.material, mx + (alongX ? (rnd() - 0.5) * w * 0.7 : (rnd() - 0.5) * 0.5), b.y0 - 0.35, mz + (alongX ? (rnd() - 0.5) * 0.5 : (rnd() - 0.5) * d * 0.7)); tw.rotation.set(rnd() * 0.8 + 2.6, 0, rnd() * 0.8 - 0.4); g.add(tw); }
      if (!dead && i === 0) { // feuillage sous la branche la plus basse seulement, pour ne jamais pendre dans la tête de quelqu'un posé plus bas
        const cols = obj.style === "automne" ? [0xe8902a, 0xd85a1a, 0xf0c040, 0xb8401a] : [0x3f9a47, 0x58b457, 0x2f8a45, 0x7ccc5a];
        for (let k = 0; k < 3; k++) { const c = leafClump(0.75 + rnd() * 0.6, cols[(i + k) % 4]); const t = (k + 0.5) / 3; c.position.set(alongX ? from[0] + (to[0] - from[0]) * (0.35 + t * 0.65) : mx + (rnd() - 0.5) * 0.7, b.y0 - 0.25 - rnd() * 0.5, alongX ? mz + (rnd() - 0.5) * 0.7 : from[1] + (to[1] - from[1]) * (0.35 + t * 0.65)); g.add(c); }
      } else if (i === 2) { const tw = mesh(new T.ConeGeometry(0.16, 2.2, 5), trunk.material, to[0] + (alongX ? tipDir * 0.4 : 0), b.y1 + 1.0, to[1] + (alongX ? 0 : tipDir * 0.4)); tw.rotation.z = 0.5; g.add(tw); }
    });
    // couronne
    if (!dead) { const cols = obj.style === "automne" ? [0xe8902a, 0xd85a1a, 0xf0c040, 0xb8401a, 0xe8b040] : [0x3f9a47, 0x58b457, 0x2f8a45, 0x7ccc5a, 0x4aa84e]; const yc = tb.y1 + 1.3; [[0, 1.2, 0, 2.5], [1.5, 0.6, 0.5, 1.9], [-1.4, 0.7, -0.6, 1.9], [0.3, 0.5, 1.6, 1.8], [-0.2, 2.5, -0.3, 1.6]].forEach((q, i) => { const c = leafClump(q[3], cols[i % 5]); c.position.set(cx + q[0], yc + q[1] + 0.9, cz + q[2]); g.add(c); }); }
    else { for (let k = 0; k < 3; k++) { const tw = mesh(new T.ConeGeometry(0.18, 2.6, 5), trunk.material, cx + (k - 1) * 0.5, tb.y1 + 1.0, cz + (k % 2 ? 0.4 : -0.4)); tw.rotation.z = (k - 1) * 0.5; g.add(tw); } }
    shade(g, ctx.sh); return g;
  }

  // ---------- sapin ----------
  // Chaque étage de feuillage est un plateau à dessus plat, exactement à la taille de sa boîte de collision.
  // On voit donc toujours où l'on peut se poser, et rien ne dépasse au-dessus du dessus d'un étage.
  function buildSapin(obj, C, ctx) {
    const bs = C.boxes.slice(obj.b0, obj.b0 + obj.nb); if (!bs.length) return null; const g = new T.Group();
    const cols = [[0x2f8a52, 0x4fb46a], [0x2a7d4b, 0x47a862], [0x2f8a52, 0x58bd70]];
    const b0 = bs[0]; const cx = (b0.x0 + b0.x1) / 2, cz = (b0.z0 + b0.z1) / 2; const ground = obj.py;
    if (b0.y0 > ground + 0.05) { const h = b0.y0 - ground + 0.3; const tr = mesh(new T.CylinderGeometry(0.35, 0.55, h, 8), mat("bark0", () => lam(0xffffff, { map: bark(false) })), cx, ground + h / 2, cz); g.add(tr); }
    bs.forEach((b, i) => {
      const w = b.x1 - b.x0, d = b.z1 - b.z0, h = Math.max(0.3, b.y1 - b.y0); const c = cols[i % 3];
      const body = new T.Mesh(geo("tier", () => { const q = new T.CylinderGeometry(0.5, 0.62, 1, 8, 1); q.rotateY(Math.PI / 8); return q; }), mat("tier" + i, () => lam(c[0], { flatShading: true })));
      body.scale.set(w / Math.cos(Math.PI / 8), h, d / Math.cos(Math.PI / 8)); body.position.set((b.x0 + b.x1) / 2, b.y0 + h / 2, (b.z0 + b.z1) / 2); g.add(body);
      const top = new T.Mesh(geo("tierTop", () => { const q = new T.CylinderGeometry(0.5, 0.5, 0.08, 8, 1); q.rotateY(Math.PI / 8); return q; }), mat("tierTop" + i, () => lam(c[1], { flatShading: true })));
      top.scale.set((w - 0.1) / Math.cos(Math.PI / 8), 1, (d - 0.1) / Math.cos(Math.PI / 8)); top.position.set((b.x0 + b.x1) / 2, b.y1 - 0.03, (b.z0 + b.z1) / 2); g.add(top);
    });
    shade(g, ctx.sh); return g;
  }

  // ---------- champignon ----------
  function dome(rx, ry, rz, c, dots) {
    const g = new T.Group(); const cap = new T.Mesh(geo("dome", () => new T.SphereGeometry(1, 20, 10, 0, TAU, 0, Math.PI / 2)), lam(c)); cap.scale.set(rx, ry, rz); g.add(cap);
    const under = new T.Mesh(geo("disc", () => new T.CircleGeometry(1, 20)), lam(0xf0e4cc, { side: T.DoubleSide })); under.rotation.x = Math.PI / 2; under.scale.set(rx, rz, 1); g.add(under);
    if (dots) for (let i = 0; i < dots; i++) { const a = rnd() * TAU, r = 0.15 + rnd() * 0.6; const d = new T.Mesh(geo("dot", () => new T.SphereGeometry(1, 8, 6)), lam(0xffffff)); const x = Math.cos(a) * r, z = Math.sin(a) * r, y = Math.sqrt(Math.max(0, 1 - x * x - z * z)); d.position.set(x * rx, y * ry * 0.98, z * rz); d.scale.set(0.2 * rx * 0.55, 0.06 * rx, 0.2 * rz * 0.55); d.lookAt(d.position.x * 2, d.position.y * 2 + 1, d.position.z * 2); g.add(d); }
    return g;
  }
  function buildMush(obj, C, ctx) {
    const a = C.boxes[obj.b0], b = C.boxes[obj.b0 + 1]; const g = new T.Group();
    const stemM = lam(0xf3e7cf);
    const ax = (a.x0 + a.x1) / 2, az = (a.z0 + a.z1) / 2, bx = (b.x0 + b.x1) / 2, bz = (b.z0 + b.z1) / 2;
    const cap = dome((a.x1 - a.x0) / 2 + 0.05, (a.y1 - a.y0) * 1.25, (a.z1 - a.z0) / 2 + 0.05, 0xe8453c, 9); cap.position.set(ax, a.y0 - 0.02, az); g.add(cap);
    g.add(mesh(new T.CylinderGeometry(0.75, 0.95, 5, 12), stemM, ax, a.y0 - 2.5, az));
    const cap2 = dome((b.x1 - b.x0) / 2 + 0.05, (b.y1 - b.y0) * 1.1, (b.z1 - b.z0) / 2 + 0.05, 0xff9a3d, 7); cap2.position.set(bx, b.y0 - 0.02, bz); g.add(cap2);
    g.add(mesh(new T.CylinderGeometry(0.6, 0.85, 9, 12), stemM, bx, b.y0 - 4.5, bz));
    ctx.spring(obj.b0, cap, 0.45); shade(g, ctx.sh); return g;
  }

  // ---------- trampoline ----------
  function buildTramp(obj, C, ctx) {
    const a = C.boxes[obj.b0], b = C.boxes[obj.b0 + 1]; const g = new T.Group(); const cx = (a.x0 + a.x1) / 2, cz = (a.z0 + a.z1) / 2, w = a.x1 - a.x0, d = a.z1 - a.z0;
    const frameM = lam(0xe8453c), legM = lam(0x8a929c);
    const net = new T.Group(); net.position.set(cx, a.y1 - 0.08, cz);
    const nm = lam(0xffffff, { map: netTex() }); const nt = nm.map.clone(); nt.repeat.set(3, 3); nt.needsUpdate = true; nm.map = nt;
    net.add(mesh(new T.BoxGeometry(w - 0.3, 0.1, d - 0.3), nm)); g.add(net);
    [[0, d / 2 - 0.12, w, 0.32], [0, -d / 2 + 0.12, w, 0.32]].forEach((q) => g.add(mesh(new T.BoxGeometry(q[2], 0.34, q[3]), frameM, cx + q[0], a.y1 - 0.05, cz + q[1])));
    [[w / 2 - 0.12, 0], [-w / 2 + 0.12, 0]].forEach((q) => g.add(mesh(new T.BoxGeometry(0.32, 0.34, d), frameM, cx + q[0], a.y1 - 0.05, cz + q[1])));
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach((q) => g.add(mesh(new T.CylinderGeometry(0.1, 0.1, 1.2, 6), legM, cx + q[0] * (w / 2 - 0.2), a.y1 - 0.65, cz + q[1] * (d / 2 - 0.2))));
    // plateau d'arrivée sur pilotis
    const bw = b.x1 - b.x0, bd = b.z1 - b.z0, bh = b.y1 - b.y0; const bxm = (b.x0 + b.x1) / 2, bzm = (b.z0 + b.z1) / 2;
    const slab = new T.Mesh(new T.BoxGeometry(bw, bh, bd), [ctx.M.side, ctx.M.side, ctx.M.top, ctx.M.side, ctx.M.side, ctx.M.side]); slab.position.set(bxm, (b.y0 + b.y1) / 2, bzm); g.add(slab);
    g.add(mesh(new T.CylinderGeometry(0.28, 0.4, 9, 8), legM, bxm, b.y0 - 4.5, bzm));
    const rim = mesh(new T.TorusGeometry(Math.min(bw, bd) * 0.34, 0.07, 6, 24), new T.MeshBasicMaterial({ color: 0xffd23d }), bxm, b.y1 + 0.03, bzm); rim.rotation.x = Math.PI / 2; g.add(rim);
    ctx.spring(obj.b0, net, 0.28); shade(g, ctx.sh); return g;
  }

  // ---------- tapis roulant ----------
  function buildBelt(obj, C, ctx) {
    const b = C.boxes[obj.b0]; const cv = b.cv || [1, 0]; const g = new T.Group(); const ang = Math.atan2(-cv[1], cv[0]);
    const w = b.x1 - b.x0, d = b.z1 - b.z0, h = b.y1 - b.y0; const L = Math.max(w, d), Wd = Math.min(w, d);
    const grp = new T.Group(); grp.position.set((b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2); grp.rotation.y = ang;
    grp.add(mesh(new T.BoxGeometry(L, h * 0.96, Wd), lam(0x30343a)));
    const tm = lam(0xffffff, { map: beltTex().clone() }); tm.map.needsUpdate = true; tm.map.repeat.set(L / 1.9, Wd / 1.9 * 0.5); const top = new T.Mesh(new T.PlaneGeometry(L - 0.2, Wd - 0.5), tm); top.rotation.x = -Math.PI / 2; top.position.y = h / 2 + 0.012; grp.add(top);
    [1, -1].forEach((s) => { grp.add(mesh(new T.BoxGeometry(L, h * 0.5, 0.18), lam(0xffc21a), 0, h * 0.25 + 0.02, s * (Wd / 2 - 0.02))); const r = mesh(new T.CylinderGeometry(h * 0.52, h * 0.52, Wd, 12), lam(0x777d86), s * (L / 2 - 0.02), 0, 0); r.rotation.x = Math.PI / 2; grp.add(r); });
    g.add(grp); ctx.belts.push({ map: tm.map, rep: L / 1.9 }); shade(g, ctx.sh); return g;
  }

  // ---------- objets des nouveaux mondes, dessinés exactement sur leurs boîtes ----------
  const BX = (C, obj, k) => C.boxes[obj.b0 + k];
  const ctr = (b) => [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, (b.z0 + b.z1) / 2];
  const sz = (b) => [b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0];
  function boxMesh(b, c, o) { const s3 = sz(b), c3 = ctr(b); return mesh(new T.BoxGeometry(s3[0], s3[1], s3[2]), lam(c, o), c3[0], c3[1], c3[2]); }
  function stripeTex(a, b2, n) { return tex("st" + a + b2 + n, 64, 64, (g, s) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b2 : a; g.fillRect(i * s / n, 0, s / n, s); } }); }
  const P = {
    parasol(obj, C, ctx) { const pole = BX(C, obj, 0), top = BX(C, obj, 1); const g = new T.Group(); const c = ctr(top), s3 = sz(top); const r = Math.min(s3[0], s3[2]) / 2 + 0.2;
      g.add(mesh(new T.CylinderGeometry(0.12, 0.12, top.y1 - obj.py + 5, 8), lam(0xf4f4f4), c[0], (top.y1 + obj.py - 5) / 2, c[2]));
      const cone = new T.Mesh(new T.ConeGeometry(r, 0.9, 16, 1, true), lam(0xffffff, { map: stripeTex("#ff4a6a", "#ffffff", 8), side: T.DoubleSide })); cone.position.set(c[0], top.y1 + 0.35, c[2]); g.add(cone);
      const disc = new T.Mesh(new T.CylinderGeometry(r * 0.98, r * 0.98, 0.3, 16), lam(0xff4a6a)); disc.position.set(c[0], top.y1 - 0.15, c[2]); g.add(disc); return shade(g, ctx.sh); },
    chateau(obj, C, ctx) { const g = new T.Group(); [0, 1].forEach((k) => { const b = BX(C, obj, k); g.add(boxMesh(b, k ? 0xe8c878 : 0xf0d898)); const c = ctr(b), s3 = sz(b); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((q) => g.add(mesh(new T.CylinderGeometry(0.28, 0.32, 0.5, 8), lam(0xe0c070), c[0] + q[0] * (s3[0] / 2 - 0.3), b.y1 + 0.2, c[2] + q[1] * (s3[2] / 2 - 0.3)))); }); const t = BX(C, obj, 1), c = ctr(t); const fl = mesh(new T.PlaneGeometry(0.8, 0.5), new T.MeshBasicMaterial({ color: 0xff4a4a, side: T.DoubleSide }), c[0] + 0.4, t.y1 + 1.4, c[2]); g.add(fl); g.add(mesh(new T.CylinderGeometry(0.03, 0.03, 1.4, 4), lam(0xffffff), c[0], t.y1 + 0.9, c[2])); return shade(g, ctx.sh); },
    transat(obj, C, ctx) { const b = BX(C, obj, 0); const g = new T.Group(); g.add(boxMesh(b, 0xffffff, { map: stripeTex("#2ab0e8", "#ffffff", 6) })); return shade(g, ctx.sh); },
    glaciere(obj, C, ctx) { const b = BX(C, obj, 0); const g = new T.Group(); g.add(boxMesh(b, 0x3a8ae8)); const c = ctr(b), s3 = sz(b); g.add(mesh(new T.BoxGeometry(s3[0] + 0.06, 0.3, s3[2] + 0.06), lam(0xffffff), c[0], b.y1 - 0.15, c[2])); return shade(g, ctx.sh); },
    feuilles(obj, C, ctx) { const b = BX(C, obj, 0); const g = new T.Group(); const c = ctr(b), s3 = sz(b); const base = new T.Mesh(new T.CylinderGeometry(Math.min(s3[0], s3[2]) / 2, Math.min(s3[0], s3[2]) / 2 + 0.3, s3[1], 14), lam(0xc8742a)); base.position.set(c[0], c[1], c[2]); g.add(base);
      const cs = [0xe8b040, 0xd85a1a, 0xc8742a, 0x9a3a1a]; for (let i = 0; i < 26; i++) { const a = rnd() * TAU, r = rnd() * Math.min(s3[0], s3[2]) / 2 * 0.9; const l = mesh(new T.CircleGeometry(0.28, 5), lam(cs[i % 4], { side: T.DoubleSide }), c[0] + Math.cos(a) * r, b.y1 + 0.02, c[2] + Math.sin(a) * r); l.rotation.set(-Math.PI / 2 + (rnd() - 0.5) * 0.4, 0, rnd() * 3); g.add(l); } return shade(g, ctx.sh); },
    souche(obj, C, ctx) { const b = BX(C, obj, 0); const g = new T.Group(); const c = ctr(b), s3 = sz(b); const r = Math.min(s3[0], s3[2]) / 2; g.add(mesh(new T.CylinderGeometry(r, r * 1.15, s3[1], 12), lam(0xffffff, { map: bark(false) }), c[0], c[1], c[2])); const top = mesh(new T.CylinderGeometry(r * 0.96, r * 0.96, 0.04, 16), lam(0xd8b07a), c[0], b.y1, c[2]); g.add(top); return shade(g, ctx.sh); },
    bonhomme(obj, C, ctx) { const g = new T.Group(); const a = BX(C, obj, 0), b = BX(C, obj, 1); g.add(boxMesh(a, 0xf6fbff)); const cb = ctr(b), sb = sz(b); const w = mat("neige", () => lam(0xffffff));
      g.add(mesh(new T.SphereGeometry(sb[0] / 2 * 1.05, 14, 10), w, cb[0], b.y0 + sb[1] * 0.3, cb[2])); g.add(mesh(new T.SphereGeometry(sb[0] / 2 * 0.8, 14, 10), w, cb[0], b.y0 + sb[1] * 0.72, cb[2]));
      const flat = mesh(new T.CylinderGeometry(sb[0] / 2 * 0.95, sb[0] / 2 * 0.95, 0.12, 16), w, cb[0], b.y1 - 0.06, cb[2]); g.add(flat); const hat = mesh(new T.CylinderGeometry(0.42, 0.42, 0.6, 12), lam(0x222228), cb[0], b.y1 + 0.3, cb[2] + sb[2] * 0.3); g.add(hat);
      const nose = mesh(new T.ConeGeometry(0.1, 0.5, 6), lam(0xff8a2a), cb[0], b.y0 + sb[1] * 0.72, cb[2] - sb[2] * 0.45); nose.rotation.x = -Math.PI / 2; g.add(nose); return shade(g, ctx.sh); },
    glacon(obj, C, ctx) { const b = BX(C, obj, 0); const g = new T.Group(); g.add(boxMesh(b, 0xcdefff, { emissive: 0x2a5a80, transparent: true, opacity: 0.88 })); return shade(g, ctx.sh); },
    igloo(obj, C, ctx) { const b = BX(C, obj, 0); const g = new T.Group(); const c = ctr(b), s3 = sz(b); const d = new T.Mesh(new T.SphereGeometry(1, 16, 10, 0, TAU, 0, Math.PI / 2), lam(0xf4fbff)); d.scale.set(s3[0] / 2 * 1.05, s3[1] + 0.6, s3[2] / 2 * 1.05); d.position.set(c[0], b.y0, c[2]); g.add(d); const flat = mesh(new T.CylinderGeometry(s3[0] * 0.32, s3[0] * 0.32, 0.1, 16), lam(0xe8f4ff), c[0], b.y1, c[2]); g.add(flat); return shade(g, ctx.sh); },
    cubes(obj, C, ctx) { const g = new T.Group(); const cs = [0xff4a4a, 0x2a8af0, 0xffd23d, 0x3ac06a]; [0, 1].forEach((k) => { const b = BX(C, obj, k); const n = Math.max(1, Math.round((b.y1 - b.y0) / 1.2)); const s3 = sz(b), c = ctr(b); for (let q = 0; q < n; q++) { const h = s3[1] / n; g.add(mesh(new T.BoxGeometry(s3[0], h - 0.02, s3[2]), lam(cs[(k * 2 + q) % 4]), c[0], b.y0 + h * (q + 0.5), c[2])); } [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach((p2) => g.add(mesh(new T.CylinderGeometry(0.22, 0.22, 0.18, 10), lam(cs[(k * 2 + n - 1) % 4]), c[0] + p2[0] * s3[0] / 4, b.y1 + 0.09, c[2] + p2[1] * s3[2] / 4))); }); return shade(g, ctx.sh); },
    engrenage(obj, C, ctx) { const b = BX(C, obj, 0); const s3 = sz(b), c = ctr(b); const r = Math.min(s3[0], s3[2]) / 2; const g = new T.Group(); const inner = new T.Group(); const m = lam(0xffc21a); inner.add(mesh(new T.CylinderGeometry(r * 0.86, r * 0.86, s3[1], 24), m, 0, 0, 0)); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const t2 = mesh(new T.BoxGeometry(r * 0.26, s3[1] * 0.9, r * 0.22), m, Math.cos(a) * r * 0.9, 0, Math.sin(a) * r * 0.9); t2.rotation.y = -a; inner.add(t2); }
      inner.add(mesh(new T.CylinderGeometry(r * 0.22, r * 0.22, s3[1] + 0.1, 12), lam(0xe8453c), 0, 0, 0)); inner.add(mesh(new T.BoxGeometry(r * 1.1, 0.04, 0.24), lam(0xffffff), r * 0.25, s3[1] / 2 + 0.02, 0)); inner.position.set(c[0], c[1], c[2]); g.add(inner); if (ctx.spins) ctx.spins.push({ g: inner, b }); return shade(g, ctx.sh); },
    toupie(obj, C, ctx) { const b = BX(C, obj, 0); const s3 = sz(b), c = ctr(b); const r = Math.min(s3[0], s3[2]) / 2; const g = new T.Group(); const body = mesh(new T.CylinderGeometry(r, r * 0.2, s3[1], 16), lam(0xff4aa8), c[0], c[1], c[2]); g.add(body); g.add(mesh(new T.CylinderGeometry(r, r, 0.12, 16), lam(0x4ad0ff), c[0], b.y1 - 0.06, c[2])); g.add(mesh(new T.CylinderGeometry(0.12, 0.12, 0.8, 6), lam(0xffd23d), c[0], b.y1 + 0.4, c[2])); return shade(g, ctx.sh); },
    asteroide(obj, C, ctx) { const b = BX(C, obj, 0); const s3 = sz(b), c = ctr(b); const g = new T.Group(); const rock = new T.Mesh(new T.DodecahedronGeometry(1, 0), lam(0x6f6a8a, { flatShading: true })); rock.scale.set(s3[0] / 2 * 1.08, s3[1] * 1.3, s3[2] / 2 * 1.08); rock.position.set(c[0], b.y1 - s3[1] * 1.3, c[2]); g.add(rock); g.add(mesh(new T.CylinderGeometry(Math.min(s3[0], s3[2]) / 2 * 0.95, Math.min(s3[0], s3[2]) / 2, 0.12, 10), lam(0x8a84a8, { flatShading: true }), c[0], b.y1 - 0.06, c[2])); return shade(g, ctx.sh); },
    satellite(obj, C, ctx) { const g = new T.Group(); const a = BX(C, obj, 0), p2 = BX(C, obj, 1); g.add(boxMesh(a, 0xd8dce8)); const ca = ctr(a); g.add(mesh(new T.SphereGeometry(0.35, 8, 6), lam(0xff4a4a, { emissive: 0x801010 }), ca[0], a.y1 + 0.5, ca[2]));
      const pt = tex("panel", 64, 64, (gg, s2) => { gg.fillStyle = "#1a3a8a"; gg.fillRect(0, 0, s2, s2); gg.strokeStyle = "#8ab8ff"; gg.lineWidth = 2; for (let i = 0; i <= s2; i += 16) { gg.beginPath(); gg.moveTo(i, 0); gg.lineTo(i, s2); gg.stroke(); gg.beginPath(); gg.moveTo(0, i); gg.lineTo(s2, i); gg.stroke(); } }); g.add(boxMesh(p2, 0xffffff, { map: pt })); return shade(g, ctx.sh); },
    fusee(obj, C, ctx) { const b = BX(C, obj, 0); const c = ctr(b), s3 = sz(b); const r = Math.min(s3[0], s3[2]) / 2; const g = new T.Group(); g.add(mesh(new T.CylinderGeometry(r, r, s3[1], 16), lam(0xffffff, { map: stripeTex("#ffffff", "#e8453c", 2) }), c[0], c[1], c[2])); [0, 1, 2].forEach((k) => { const a = k / 3 * TAU; const fin = mesh(new T.BoxGeometry(0.15, 1.8, 1.0), lam(0xe8453c), c[0] + Math.cos(a) * r, b.y0 + 0.9, c[2] + Math.sin(a) * r); fin.rotation.y = -a; g.add(fin); }); g.add(mesh(new T.ConeGeometry(r * 0.7, 1.2, 12), lam(0xffd23d, { emissive: 0xff6a00 }), c[0], b.y0 - 0.6, c[2])).rotation; return shade(g, ctx.sh); },
  };
  // ---------- grandes structures ----------
  // repère de l'objet, f le sens de la montée, n le côté
  const frame = (obj) => { const ca = Math.cos(obj.ang), sa = Math.sin(obj.ang); return { fx: ca, fz: -sa, nx: sa, nz: ca, ry: obj.ang }; };
  Object.assign(P, {
    avion(obj, C, ctx) {
      const g = new T.Group(); const fu = BX(C, obj, 0), wl = BX(C, obj, 1), wr = BX(C, obj, 2), tl = BX(C, obj, 3); const F = frame(obj); const c = ctr(fu), s3 = sz(fu); const L = Math.max(s3[0], s3[2]), r = Math.min(s3[0], s3[2]) / 2;
      const body = new T.Group(); body.position.set(c[0], fu.y0 + s3[1] / 2, c[2]); body.rotation.y = F.ry; g.add(body);
      const white = lam(0xf4f6fa), blue = lam(0x2a6ad8);
      const cyl = mesh(new T.CylinderGeometry(r * 1.05, r * 1.05, L, 18), white); cyl.rotation.z = Math.PI / 2; body.add(cyl);
      const nose = mesh(new T.SphereGeometry(r * 1.05, 16, 10, 0, TAU, 0, Math.PI / 2), white, -L / 2, 0, 0); nose.rotation.z = Math.PI / 2; body.add(nose);
      const stripe = mesh(new T.CylinderGeometry(r * 1.07, r * 1.07, L * 0.92, 18, 1, true, Math.PI * 0.4, Math.PI * 0.2), blue); stripe.rotation.z = Math.PI / 2; body.add(stripe);
      for (let i = 0; i < 8; i++) { const w = mesh(new T.BoxGeometry(0.4, 0.4, 0.05), lam(0x223355), -L / 2 + 1.6 + i * 1.1, 0.35, r * 1.04); body.add(w); const w2 = w.clone(); w2.position.z = -r * 1.04; body.add(w2); }
      [wl, wr].forEach((b) => g.add(boxMesh(b, 0xdfe4ee))); g.add(boxMesh(tl, 0x2a6ad8));
      const stab = mesh(new T.BoxGeometry(1.4, 0.18, 4.4), lam(0xdfe4ee), 0, 0, 0); const ct = ctr(tl); stab.position.set(ct[0], tl.y1 - 0.4, ct[2]); stab.rotation.y = F.ry; g.add(stab);
      return shade(g, ctx.sh);
    },
    maison(obj, C, ctx) {
      const g = new T.Group(); const fl = BX(C, obj, 0), tb = BX(C, obj, 1), ar = BX(C, obj, 2), mz = BX(C, obj, 3), rf = BX(C, obj, 4), wl = BX(C, obj, 5), wr = BX(C, obj, 6), bk = BX(C, obj, 7);
      const brick = tex("brique", 64, 64, (q, s2) => { q.fillStyle = "#c8643a"; q.fillRect(0, 0, s2, s2); q.fillStyle = "#e8d8c0"; for (let y = 0; y < s2; y += 16) { q.fillRect(0, y, s2, 2); for (let x = (y / 16) % 2 ? 8 : 0; x < s2; x += 16) q.fillRect(x, y, 2, 16); } });
      g.add(boxMesh(fl, 0xb8865a)); g.add(boxMesh(tb, 0x8a5a32)); g.add(boxMesh(ar, 0x6a4a8a)); g.add(boxMesh(mz, 0xb8865a));
      [wl, wr, bk].forEach((b) => g.add(boxMesh(b, 0xffffff, { map: brick })));
      g.add(boxMesh(rf, 0xd8452a)); const cr = ctr(rf), s3 = sz(rf); const ridge = mesh(new T.BoxGeometry(Math.max(0.3, s3[0] * 0.98), 0.5, Math.max(0.3, s3[2] * 0.98)), lam(0xb83a22), cr[0], rf.y1 + 0.25, cr[2]); g.add(ridge);
      return shade(g, ctx.sh);
    },
    grue(obj, C, ctx) {
      const g = new T.Group(); const yel = 0xffc21a; const base = BX(C, obj, 0); g.add(boxMesh(base, 0x4a4f5a));
      for (let k = 1; k <= 3; k++) { const b = BX(C, obj, k); g.add(boxMesh(b, yel)); const c = ctr(b); const post = mesh(new T.BoxGeometry(0.25, b.y0 - base.y1 + 0.01, 0.25), lam(0x8a6a10), c[0], (b.y0 + base.y1) / 2, c[2]); g.add(post); }
      const j1 = BX(C, obj, 4), j2 = BX(C, obj, 5); g.add(boxMesh(j1, yel)); g.add(boxMesh(j2, yel)); const jib = { x0: Math.min(j1.x0, j2.x0), x1: Math.max(j1.x1, j2.x1), y0: j1.y0, y1: j1.y1, z0: Math.min(j1.z0, j2.z0), z1: Math.max(j1.z1, j2.z1) }; const cj = ctr(jib), sj = sz(jib); const F = frame(obj);
      const mast = mesh(new T.BoxGeometry(0.9, jib.y0 - base.y1 + 1.6, 0.9), lam(yel, { wireframe: false }), 0, 0, 0); const bc = ctr(base); mast.position.set(bc[0] + F.fx * 4.2, (base.y1 + jib.y0 + 1.6) / 2, bc[2] + F.fz * 4.2); g.add(mast);
      const cab = mesh(new T.BoxGeometry(1.4, 1.1, 1.4), lam(0xe8453c), mast.position.x, jib.y1 + 0.55, mast.position.z); g.add(cab);
      const hookX = cj[0] + F.fx * (Math.max(sj[0], sj[2]) * 0.4), hookZ = cj[2] + F.fz * (Math.max(sj[0], sj[2]) * 0.4); const cable = mesh(new T.CylinderGeometry(0.04, 0.04, 3, 4), lam(0x333333), hookX, jib.y0 - 1.5, hookZ); g.add(cable); g.add(mesh(new T.BoxGeometry(0.5, 0.4, 0.5), lam(0x333333), hookX, jib.y0 - 3.1, hookZ));
      return shade(g, ctx.sh);
    },
    echafaudage(obj, C, ctx) {
      const g = new T.Group(); const pole = lam(0x9aa0aa);
      for (let k = 0; k < 4; k++) { const b = BX(C, obj, k); g.add(boxMesh(b, 0xc8964e)); [[b.x0 + 0.15, b.z0 + 0.15], [b.x1 - 0.15, b.z0 + 0.15], [b.x0 + 0.15, b.z1 - 0.15], [b.x1 - 0.15, b.z1 - 0.15]].forEach((q) => { const h = 2.4 + k * 1.7; g.add(mesh(new T.CylinderGeometry(0.07, 0.07, h, 6), pole, q[0], b.y1 + 1.0 - h / 2, q[1])); }); }
      return shade(g, ctx.sh);
    },
    pont(obj, C, ctx) {
      const g = new T.Group(); const wood = 0x9a6a3a; let first = null, last = null;
      for (let k = 0; k < 6; k++) { const b = BX(C, obj, k); if (!first) first = b; last = b; g.add(boxMesh(b, k === 5 ? 0x7a5230 : wood)); const c = ctr(b); [[b.x0, b.z0], [b.x1, b.z1]].forEach((q) => g.add(mesh(new T.CylinderGeometry(0.06, 0.06, 1.4, 6), lam(0x5a3a1e), q[0], b.y1 + 0.6, q[1]))); void c; }
      return shade(g, ctx.sh);
    },
    tuyau(obj, C, ctx) {
      const g = new T.Group(); const a = BX(C, obj, 0), b = BX(C, obj, 1); const F = frame(obj); const ca = ctr(a), sa = sz(a); const L = Math.max(sa[0], sa[2]), r = sa[1] / 2;
      const pipe = lam(0x3aa860); const body = new T.Group(); body.position.set(ca[0], ca[1], ca[2]); body.rotation.y = F.ry; g.add(body);
      const cy = mesh(new T.CylinderGeometry(r, r, L, 18), pipe); cy.rotation.z = Math.PI / 2; body.add(cy);
      [-L / 2, L / 2 - 0.3].forEach((x) => { const ring = mesh(new T.CylinderGeometry(r + 0.12, r + 0.12, 0.4, 18), lam(0x2a8a4a), x, 0, 0); ring.rotation.z = Math.PI / 2; body.add(ring); });
      const cb = ctr(b), sb = sz(b); const up = mesh(new T.CylinderGeometry(Math.min(sb[0], sb[2]) / 2, Math.min(sb[0], sb[2]) / 2, sb[1], 18), pipe, cb[0], cb[1], cb[2]); g.add(up);
      g.add(mesh(new T.CylinderGeometry(Math.min(sb[0], sb[2]) / 2 + 0.12, Math.min(sb[0], sb[2]) / 2 + 0.12, 0.35, 18), lam(0x2a8a4a), cb[0], b.y1 - 0.17, cb[2]));
      return shade(g, ctx.sh);
    },
  });
  const BUILD = Object.assign({ sapin: buildSapin, arbre: buildTree, champi: buildMush, trampoline: buildTramp, tapis: buildBelt }, P);

  // ---------- modèles cuits : toutes les pièces d'un modèle fusionnées, une seule géométrie par matériau texturé, couleurs dans les sommets sinon ----------
  // cela divise le nombre d'appels de dessin, la tour compte des centaines d'objets
  const BAKE = {};
  function baked(lib, name) {
    const key = lib + "|" + name; if (BAKE[key] !== undefined) return BAKE[key]; const src = (lib === "parts" ? P3.Q : lib === "bazar" ? P3.Z : P3.P)[name]; if (!src) return (BAKE[key] = null);
    src.updateWorldMatrix(true, true); const inv = new T.Matrix4().copy(src.matrixWorld).invert(); const plain = { pos: [], nor: [], col: [], uv: null, idx: [], mat: null }; const tex = new Map(); const v = new T.Vector3(); const nv = new T.Vector3();
    src.traverse((o) => {
      if (!o.isMesh) return; const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld); const nm = new T.Matrix3().getNormalMatrix(m); const g = o.geometry; const P = g.attributes.position, N = g.attributes.normal, UV = g.attributes.uv, CO = g.attributes.color; if (!P) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material]; const cnt = g.index ? g.index.count : P.count; const groups = g.groups && g.groups.length ? g.groups : [{ start: 0, count: cnt, materialIndex: 0 }];
      for (const gr of groups) {
        const mat = mats[gr.materialIndex || 0] || mats[0]; let t = plain; if (mat && mat.map) { t = tex.get(mat); if (!t) { t = { pos: [], nor: [], col: [], uv: [], idx: [], mat }; tex.set(mat, t); } }
        const base = t.pos.length / 3; const map = new Map();
        for (let i = gr.start; i < gr.start + gr.count; i++) {
          const vi = g.index ? g.index.getX(i) : i; let ni = map.get(vi);
          if (ni === undefined) { ni = base + map.size; map.set(vi, ni); v.set(P.getX(vi), P.getY(vi), P.getZ(vi)).applyMatrix4(m); t.pos.push(v.x, v.y, v.z); if (N) { nv.set(N.getX(vi), N.getY(vi), N.getZ(vi)).applyMatrix3(nm).normalize(); t.nor.push(nv.x, nv.y, nv.z); } else t.nor.push(0, 1, 0);
            const c = mat && mat.color ? mat.color : { r: 1, g: 1, b: 1 }; const k = CO ? [CO.getX(vi), CO.getY(vi), CO.getZ(vi)] : [1, 1, 1]; t.col.push(c.r * k[0], c.g * k[1], c.b * k[2]); if (t.uv) t.uv.push(UV ? UV.getX(vi) : 0, UV ? UV.getY(vi) : 0); }
          t.idx.push(ni);
        }
      }
    });
    const out = []; const mk = (t, mat) => { if (!t.idx.length) return; const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(t.pos, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(t.nor, 3)); g.setAttribute("color", new T.Float32BufferAttribute(t.col, 3)); if (t.uv) g.setAttribute("uv", new T.Float32BufferAttribute(t.uv, 2)); g.setIndex(t.idx); g.computeBoundingSphere(); g.computeBoundingBox(); out.push({ g, m: mat }); };
    mk(plain, mat("vcol", () => new T.MeshLambertMaterial({ color: 0xffffff, vertexColors: true })));
    tex.forEach((t, m0) => { const key2 = "vt" + m0.uuid; mk(t, mat(key2, () => new T.MeshLambertMaterial({ color: 0xffffff, map: m0.map, vertexColors: true, transparent: !!m0.transparent, alphaTest: m0.alphaTest || 0, side: m0.side }))); });
    return (BAKE[key] = out);
  }
  function bakedMesh(lib, name) { const B = baked(lib, name); if (!B || !B.length) return null; const g = new T.Group(); B.forEach((q) => g.add(new T.Mesh(q.g, q.m))); return g; }

  // ---------- objet du grand assemblage, posé exactement comme ses collisions ----------
  function buildPiece(o, C, ctx) {
    const H = Math.PI / 2; const m = bakedMesh(o.src, o.m); if (!m) return null; m.scale.setScalar(o.s); m.position.set(-o.c[0] * o.s, -o.c[1] * o.s, -o.c[2] * o.s);
    const pose = new T.Group(); pose.rotation.set(o.e[0] * H, o.e[1] * H, o.e[2] * H); pose.add(m);
    const yaw = new T.Group(); yaw.rotation.y = o.q * H; yaw.add(pose);
    let g;
    if (o.ramp) { g = new T.Group(); g.position.set(o.ramp.cx, o.ramp.hc, o.ramp.cz); g.rotation.y = o.ramp.ry; const tilt = new T.Group(); tilt.rotation.z = o.ramp.a; g.add(tilt); yaw.position.set(o.off[0], o.off[1] - o.hh, o.off[2]); tilt.add(yaw); }
    else if (o.spin != null) { const b = C.boxes[o.sb]; const cx = (b.x0 + b.x1) / 2, cz = (b.z0 + b.z1) / 2; g = new T.Group(); g.position.set(cx, o.py, cz); yaw.position.set(o.px - cx + o.off[0], o.off[1], o.pz - cz + o.off[2]); g.add(yaw); }
    else { g = new T.Group(); g.position.set(o.px + o.off[0], o.py + o.off[1], o.pz + o.off[2]); g.add(yaw); }
    // charge suspendue, deux câbles qui montent dans le vide
    if (o.hang) { const b = C.boxes[o.sb]; const w = (b.x1 - b.x0) / 2, d = (b.z1 - b.z0) / 2; const top = b.y1 - g.position.y; const cm = mat("cable", () => lam(0x2a2a30));
      for (const sx of [-1, 1]) { const c = mesh(geo("cable", () => new T.CylinderGeometry(0.035, 0.035, 1, 5)), cm, 0, 0, 0); const x0 = (b.x0 + b.x1) / 2 - g.position.x + sx * w * 0.7, z0 = (b.z0 + b.z1) / 2 - g.position.z + sx * d * 0.2; c.scale.y = 14; c.position.set(x0 * 0.6, top + 7, z0 * 0.6); c.rotation.z = -x0 * 0.4 / 14; c.rotation.x = z0 * 0.4 / 14; c.userData.noFade = true; g.add(c); }
      const hook = mesh(geo("hook", () => new T.TorusGeometry(0.22, 0.06, 6, 12)), mat("hook", () => lam(0xffc21a)), 0, top + 0.3, 0); hook.userData.noFade = true; g.add(hook); }
    shade(g, ctx.sh); return g;
  }
  // retourne le groupe, ou null si l'objet doit rester en plateformes simples
  P3.build = function (obj, C, ctx) {
    if (obj.t === "pc") { if (!P3.ok()) return null; try { return buildPiece(obj, C, ctx); } catch (e) { return null; } }
    const f = obj.proc && BUILD[obj.proc]; if (f) { try { return f(obj, C, ctx); } catch (e) { return null; } }
    if (!P3.ok() || !obj.parts || !obj.parts.length) return null; try { return buildModels(obj, ctx.sh); } catch (e) { return null; }
  };
  // modèle libre pour les îlots du décor
  P3.model = function (name, h, sh) {
    const src = P3.P[name]; if (!src || !P3.ok()) return null; const bb = P3.BB && P3.BB[name]; const sy = bb ? (bb[4] - bb[1]) : 1; const s = h / (sy || 1); const g = new T.Group(); const inner = src.clone(true); inner.scale.setScalar(s);
    if (bb) inner.position.set(-(bb[0] + bb[3]) / 2 * s, -bb[1] * s, -(bb[2] + bb[5]) / 2 * s); g.add(inner); g.userData.r = bb ? Math.max(bb[3] - bb[0], bb[5] - bb[2]) / 2 * s : h / 2; shade(g, sh); return g;
  };
  P3.BB = (window.VgProps && window.VgProps.BB) || null;
  // modèle libre des deux bibliothèques, mis à la taille voulue (plus grande dimension), centré, posé sur sa base
  const PBB = {};
  P3.part = function (name, L, sh) {
    const src = P3.Q[name] || P3.P[name]; if (!src || !P3.ok()) return null; let bb = PBB[name]; if (!bb) { src.updateWorldMatrix(true, true); const b3 = new T.Box3().setFromObject(src); bb = PBB[name] = [b3.min.x, b3.min.y, b3.min.z, b3.max.x, b3.max.y, b3.max.z]; }
    const s = L / Math.max(bb[3] - bb[0], bb[4] - bb[1], bb[5] - bb[2], 1e-3); const g = new T.Group(); const inner = bakedMesh(P3.Q[name] ? "parts" : "props", name) || src.clone(true); inner.scale.setScalar(s); inner.position.set(-(bb[0] + bb[3]) / 2 * s, -(bb[1] + bb[4]) / 2 * s, -(bb[2] + bb[5]) / 2 * s); g.add(inner); g.userData.r = L / 2; shade(g, sh); return g;
  };
})();
