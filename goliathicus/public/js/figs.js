// ============================================================
// GOLIATHICUS — Figurines 3D
// Les 26 pièces sont dessinées ici avec des formes simples, puis fusionnées en une seule géométrie colorée par pièce.
// Une figurine coûte donc un seul appel de dessin (deux si elle a une partie lumineuse). Rien n'est chargé depuis l'extérieur.
// Repère, la figurine regarde vers +z, son socle est posé à y = 0, le dessus du socle est à y = 0.12.
// ============================================================
(function () {
  if (typeof THREE === "undefined") return;
  const T = THREE;
  const { PIECES, HOUSES } = GoliathPieces;

  // ---------- petit constructeur de formes fusionnées ----------
  function Builder() { this.parts = []; this.glowParts = []; this.cur = this.parts; }
  const _q = new T.Quaternion(), _e = new T.Euler(), _p = new T.Vector3(), _s = new T.Vector3(), _m = new T.Matrix4();
  Builder.prototype.put = function (geo, x, y, z, col, o) {
    o = o || {};
    _e.set(o.rx || 0, o.ry || 0, o.rz || 0); _q.setFromEuler(_e);
    _p.set(x, y, z); _s.set(o.sx == null ? 1 : o.sx, o.sy == null ? 1 : o.sy, o.sz == null ? 1 : o.sz);
    const m = new T.Matrix4().compose(_p, _q, _s);
    this.cur.push({ geo, m, c: new T.Color(col) });
    return this;
  };
  Builder.prototype.box = function (w, h, d, x, y, z, col, o) { return this.put(new T.BoxGeometry(w, h, d), x, y, z, col, o); };
  Builder.prototype.cyl = function (rt, rb, h, x, y, z, col, o, seg) { return this.put(new T.CylinderGeometry(rt, rb, h, seg || 10), x, y, z, col, o); };
  Builder.prototype.cone = function (r, h, x, y, z, col, o, seg) { return this.put(new T.ConeGeometry(r, h, seg || 10), x, y, z, col, o); };
  Builder.prototype.sph = function (r, x, y, z, col, o, seg) { return this.put(new T.SphereGeometry(r, seg || 12, Math.max(6, (seg || 12) - 3)), x, y, z, col, o); };
  Builder.prototype.tor = function (R, r, x, y, z, col, o, arc, seg) { return this.put(new T.TorusGeometry(R, r, 6, seg || 14, arc || Math.PI * 2), x, y, z, col, o); };
  Builder.prototype.cap = function (r, len, x, y, z, col, o, seg) { return this.put(new T.CapsuleGeometry(r, len, Math.max(4, Math.round((seg || 12) / 2)), seg || 12), x, y, z, col, o); };
  // lathe, révolution d'un profil [[rayon, hauteur], ...] autour de l'axe Y (chapeaux, corps, cloches, vases)
  Builder.prototype.lathe = function (prof, x, y, z, col, o, seg) { return this.put(new T.LatheGeometry(prof.map((p) => new T.Vector2(Math.max(0.0001, p[0]), p[1])), seg || 14), x, y, z, col, o); };
  // ext, forme plate [[x, y], ...] dans le plan XY, épaissie sur z (ailes, oreilles, flammes, lames, bannières)
  Builder.prototype.ext = function (pts, depth, x, y, z, col, o) {
    const sh = new T.Shape(); pts.forEach((p, i) => (i ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])));
    const bv = Math.min(0.02, depth * 0.3);
    const g = new T.ExtrudeGeometry(sh, { depth: Math.max(0.001, depth - bv * 2), bevelEnabled: true, bevelThickness: bv, bevelSize: bv * 0.8, bevelSegments: 1, curveSegments: 6 });
    g.translate(0, 0, -(depth - bv * 2) / 2); return this.put(g, x, y, z, col, o);
  };
  // tube lisse le long d'une courbe [[x, y, z], ...], rayon r au début et rEnd à la fin (queues, cornes, bras, arcs)
  Builder.prototype.tube = function (pts, r, col, seg, rEnd) {
    const curve = new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(p[0], p[1], p[2]))); const ts = Math.max(6, pts.length * 5), rs = seg || 8;
    const g = new T.TubeGeometry(curve, ts, 1, rs, false); const pa = g.attributes.position; const e = rEnd == null ? r : rEnd; const c = new T.Vector3(), v = new T.Vector3();
    for (let i = 0; i < pa.count; i++) { const ring = Math.floor(i / (rs + 1)); const t = ring / ts; curve.getPointAt(t, c); v.fromBufferAttribute(pa, i).sub(c).multiplyScalar(r + (e - r) * t).add(c); pa.setXYZ(i, v.x, v.y, v.z); }
    g.computeVertexNormals(); return this.put(g, 0, 0, 0, col, null);
  };
  Builder.prototype.glow = function () { this.cur = this.glowParts; return this; };
  Builder.prototype.solid = function () { this.cur = this.parts; return this; };

  function mergeParts(parts) {
    if (!parts.length) return null;
    let n = 0;
    const gs = parts.map((p) => { const g = p.geo.index ? p.geo.toNonIndexed() : p.geo; n += g.attributes.position.count; return g; });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    let o = 0; const v = new T.Vector3(), nm = new T.Matrix3();
    parts.forEach((p, i) => {
      const g = gs[i], pa = g.attributes.position, na = g.attributes.normal; nm.getNormalMatrix(p.m);
      for (let k = 0; k < pa.count; k++) {
        v.fromBufferAttribute(pa, k).applyMatrix4(p.m); pos[o * 3] = v.x; pos[o * 3 + 1] = v.y; pos[o * 3 + 2] = v.z;
        v.fromBufferAttribute(na, k).applyMatrix3(nm).normalize(); nor[o * 3] = v.x; nor[o * 3 + 1] = v.y; nor[o * 3 + 2] = v.z;
        col[o * 3] = p.c.r; col[o * 3 + 1] = p.c.g; col[o * 3 + 2] = p.c.b; o++;
      }
      p.geo.dispose(); if (g !== p.geo) g.dispose();
    });
    const out = new T.BufferGeometry();
    out.setAttribute("position", new T.BufferAttribute(pos, 3)); out.setAttribute("normal", new T.BufferAttribute(nor, 3)); out.setAttribute("color", new T.BufferAttribute(col, 3));
    out.computeBoundingSphere(); out.computeBoundingBox();
    return out;
  }

  // ---------- couleurs communes ----------
  const SKIN = 0xf0c59b, SKIN2 = 0xd9a77e, METAL = 0xcfd5de, STEEL = 0x8c95a3, DARK = 0x2b2438, GOLD = 0xf4c542, WOOD = 0x8a5a2d, WOOD2 = 0x5e3b1c;
  const WHITE = 0xf6f1e6, CREAM = 0xf3e3b8, RED = 0xd9433a, GREEN = 0x6fa84a, GREEN2 = 0x4c8236, GREY = 0x9aa0a8, STONE = 0x8d8a85, PURPLE = 0x6c4aa8, BLUE = 0x4d86d6, ORANGE = 0xee8a2d, PINK = 0xf0a3b4;

  // ---------- socle commun ----------
  function pedestal(b, H) {
    b.cyl(0.43, 0.46, 0.08, 0, 0.04, 0, H.d, null, 20);
    b.tor(0.42, 0.018, 0, 0.082, 0, GOLD, { rx: Math.PI / 2 }, null, 24);
    b.cyl(0.38, 0.4, 0.05, 0, 0.1, 0, H.c, null, 20);
    b.cyl(0.3, 0.3, 0.015, 0, 0.128, 0, H.l, null, 20);
  }

  // ---------- les figurines ----------
  const M = {};
  M.oeuf = (b, H) => {
    b.tor(0.27, 0.07, 0, 0.17, 0, WOOD2, { rx: Math.PI / 2 }, null, 14);
    b.sph(0.27, 0, 0.5, 0, 0x7fe3cf, { sy: 1.38 }, 16);
    for (let i = 0; i < 7; i++) { const a = i * 2.4; b.sph(0.065, Math.sin(a) * 0.22, 0.34 + (i % 4) * 0.13, Math.cos(a) * 0.2, 0x3aa795, { sy: 0.6, sz: 0.5 }, 8); }
    b.tor(0.255, 0.028, 0, 0.5, 0, GOLD, { rx: Math.PI / 2 }, null, 18);
    b.glow().sph(0.075, 0, 0.88, 0, 0xfff3b0, null, 8).solid();
  };
  M.tarte = (b, H) => {
    b.cyl(0.33, 0.28, 0.09, 0, 0.18, 0, 0xb8863f, null, 18);
    b.cyl(0.3, 0.3, 0.05, 0, 0.24, 0, 0xe3b05c, null, 18);
    b.sph(0.29, 0, 0.26, 0, 0xcf3b3b, { sy: 0.45 }, 14);
    for (let i = -2; i <= 2; i++) b.box(0.05, 0.03, 0.6, i * 0.11, 0.405, 0, 0xe9c071, { ry: 0.0 });
    for (let i = -2; i <= 2; i++) b.box(0.6, 0.03, 0.05, 0, 0.425, i * 0.11, 0xe9c071);
    b.cyl(0.015, 0.015, 0.2, 0.12, 0.48, -0.08, WOOD2, { rz: -0.35 }, 5);
    b.glow().sph(0.045, 0.18, 0.6, -0.08, 0xffd34a, null, 8).solid();
    b.sph(0.04, -0.12, 0.43, 0.12, 0xff5a5a, null, 8); b.sph(0.04, 0.1, 0.43, 0.14, 0xff5a5a, null, 8);
  };
  M.rat = (b, H) => {
    b.sph(0.2, 0, 0.3, -0.02, 0x9d9aa3, { sy: 0.8, sz: 1.25 }, 12);
    b.sph(0.13, 0, 0.38, 0.22, 0xb4b0ba, { sz: 1.1 }, 12);
    b.cone(0.06, 0.18, 0, 0.36, 0.38, PINK, { rx: Math.PI / 2 }, 8);
    b.sph(0.03, 0, 0.36, 0.47, 0x2b2438, null, 6);
    b.cyl(0.1, 0.1, 0.02, -0.09, 0.52, 0.18, PINK, { rx: Math.PI / 2, rz: 0.2 }, 10); b.cyl(0.1, 0.1, 0.02, 0.09, 0.52, 0.18, PINK, { rx: Math.PI / 2, rz: -0.2 }, 10);
    b.sph(0.022, -0.05, 0.43, 0.32, 0x2b2438, null, 6); b.sph(0.022, 0.05, 0.43, 0.32, 0x2b2438, null, 6);
    for (let i = 0; i < 5; i++) b.sph(0.022 - i * 0.002, Math.sin(i * 0.9) * 0.07, 0.2 + i * 0.04, -0.28 - i * 0.07, PINK, null, 6);
    b.cone(0.22, 0.2, 0, 0.36, -0.1, H.c, { rx: -0.5 }, 10);
    b.box(0.03, 0.2, 0.012, 0.18, 0.28, 0.12, METAL, { rz: -0.6 }); b.box(0.04, 0.05, 0.02, 0.15, 0.2, 0.1, WOOD2);
  };
  M.lutin = (b, H) => {
    b.sph(0.1, 0, 0.62, 0, SKIN, null, 10); b.cone(0.12, 0.3, 0, 0.84, -0.02, H.c, { rx: -0.25 }, 10); b.tor(0.1, 0.025, 0, 0.7, 0, H.l, { rx: Math.PI / 2 }, null, 12);
    b.cone(0.11, 0.3, 0, 0.45, 0, H.c, { rx: Math.PI }, 10);
    b.sph(0.025, -0.04, 0.64, 0.085, DARK, null, 6); b.sph(0.025, 0.04, 0.64, 0.085, DARK, null, 6);
    b.sph(0.13, -0.19, 0.58, -0.08, 0xcfeaff, { sx: 0.2, sy: 1.6, sz: 0.9 }, 8); b.sph(0.13, 0.19, 0.58, -0.08, 0xcfeaff, { sx: 0.2, sy: 1.6, sz: 0.9 }, 8);
    b.cyl(0.012, 0.012, 0.3, 0.17, 0.5, 0.1, WOOD, { rx: 0.6 }, 5);
    b.glow().sph(0.05, 0.17, 0.66, 0.24, 0xfff0a0, null, 8).solid();
    b.cyl(0.03, 0.03, 0.2, 0, 0.16, 0, 0xcfeaff, null, 6);
  };
  M.nain = (b, H) => {
    b.cyl(0.15, 0.19, 0.3, 0, 0.28, 0, H.c, null, 10);
    b.sph(0.14, 0, 0.5, 0.01, SKIN2, null, 10);
    b.sph(0.14, 0, 0.4, 0.07, 0xd9742b, { sy: 1.15, sz: 0.7 }, 10);
    b.sph(0.14, 0, 0.58, 0, STEEL, { sy: 0.8 }, 10); b.cyl(0.15, 0.15, 0.025, 0, 0.55, 0, STEEL, null, 10);
    b.sph(0.022, -0.05, 0.52, 0.12, DARK, null, 6); b.sph(0.022, 0.05, 0.52, 0.12, DARK, null, 6); b.sph(0.03, 0, 0.47, 0.14, 0xe89a8a, null, 6);
    b.box(0.3, 0.05, 0.07, 0, 0.3, 0.17, WOOD2);
    b.cyl(0.018, 0.018, 0.6, 0.2, 0.5, 0, WOOD, { rz: -0.4 }, 6);
    b.box(0.26, 0.05, 0.05, 0.32, 0.78, 0, STEEL, { rz: -0.4 }); b.cone(0.03, 0.1, 0.18, 0.72, 0, STEEL, { rz: 1.2 }, 5); b.cone(0.03, 0.1, 0.46, 0.84, 0, STEEL, { rz: -1.95 }, 5);
    b.box(0.09, 0.1, 0.09, -0.1, 0.17, 0.05, WOOD2); b.box(0.09, 0.1, 0.09, 0.1, 0.17, 0.05, WOOD2);
  };
  M.garde = (b, H) => {
    b.cyl(0.14, 0.17, 0.34, 0, 0.3, 0, H.c, null, 10); b.box(0.3, 0.04, 0.04, 0, 0.34, 0.16, WHITE); b.box(0.04, 0.34, 0.04, 0, 0.3, 0.16, WHITE);
    b.sph(0.11, 0, 0.55, 0, SKIN, null, 10); b.cyl(0.12, 0.14, 0.3, 0, 0.72, 0, DARK, null, 10); b.cyl(0.14, 0.14, 0.04, 0, 0.58, 0.0, H.l, null, 10);
    b.sph(0.02, -0.04, 0.56, 0.1, DARK, null, 6); b.sph(0.02, 0.04, 0.56, 0.1, DARK, null, 6);
    b.cyl(0.012, 0.012, 0.8, 0.2, 0.52, 0.04, WOOD, null, 5); b.cone(0.035, 0.14, 0.2, 0.98, 0.04, METAL, null, 5);
    b.box(0.09, 0.2, 0.09, -0.07, 0.17, 0, DARK); b.box(0.09, 0.2, 0.09, 0.07, 0.17, 0, DARK);
  };
  M.archere = (b, H) => {
    b.cone(0.2, 0.46, 0, 0.35, 0, H.c, null, 10); b.sph(0.11, 0, 0.62, 0, SKIN, null, 10); b.cone(0.15, 0.2, 0, 0.7, -0.03, H.d, { rx: -0.35 }, 10);
    b.sph(0.02, -0.04, 0.63, 0.1, DARK, null, 6); b.sph(0.02, 0.04, 0.63, 0.1, DARK, null, 6);
    b.tor(0.3, 0.018, -0.22, 0.52, 0.1, WOOD, { ry: Math.PI / 2 }, Math.PI * 0.9, 14); b.box(0.006, 0.55, 0.006, -0.22, 0.52, 0.1, WHITE);
    b.cyl(0.05, 0.05, 0.3, 0.1, 0.48, -0.17, WOOD2, { rx: 0.3 }, 8); for (let i = 0; i < 3; i++) b.cone(0.02, 0.07, 0.07 + i * 0.03, 0.68, -0.2, H.l, null, 5);
  };
  M.chevalier = (b, H) => {
    b.cyl(0.16, 0.19, 0.34, 0, 0.3, 0, STEEL, null, 10); b.box(0.34, 0.07, 0.2, 0, 0.45, 0, METAL); b.sph(0.1, -0.2, 0.46, 0, METAL, null, 8); b.sph(0.1, 0.2, 0.46, 0, METAL, null, 8);
    b.sph(0.13, 0, 0.64, 0, METAL, null, 12); b.box(0.18, 0.025, 0.04, 0, 0.64, 0.12, DARK); b.box(0.025, 0.1, 0.04, 0, 0.62, 0.12, DARK);
    b.cone(0.04, 0.2, 0, 0.84, -0.06, H.c, { rx: -0.6 }, 6); b.cyl(0.18, 0.2, 0.05, 0, 0.35, 0, H.d, null, 10);
    b.box(0.07, 0.12, 0.08, -0.08, 0.17, 0.02, STEEL); b.box(0.07, 0.12, 0.08, 0.08, 0.17, 0.02, STEEL);
    b.box(0.26, 0.38, 0.04, -0.22, 0.38, 0.12, H.c, { ry: 0.3 }); b.box(0.06, 0.38, 0.045, -0.22, 0.38, 0.125, WHITE, { ry: 0.3 }); b.box(0.26, 0.06, 0.045, -0.22, 0.42, 0.125, WHITE, { ry: 0.3 });
    b.cyl(0.015, 0.015, 0.95, 0.22, 0.58, 0.05, WOOD, { rx: 0.05 }, 5); b.cone(0.04, 0.16, 0.22, 1.1, 0.07, METAL, { rx: 0.05 }, 5);
  };
  M.troll = (b, H) => {
    b.sph(0.25, 0, 0.42, 0, GREEN, { sy: 1.1 }, 12); b.sph(0.14, 0, 0.78, 0.04, GREEN, null, 10);
    b.sph(0.2, -0.28, 0.45, 0.02, GREEN, { sy: 1.2 }, 8); b.sph(0.2, 0.28, 0.45, 0.02, GREEN, { sy: 1.2 }, 8);
    b.sph(0.03, -0.05, 0.8, 0.16, 0xfff1a0, null, 6); b.sph(0.03, 0.05, 0.8, 0.16, 0xfff1a0, null, 6); b.sph(0.015, -0.05, 0.8, 0.185, DARK, null, 5); b.sph(0.015, 0.05, 0.8, 0.185, DARK, null, 5);
    b.cone(0.025, 0.09, -0.07, 0.7, 0.16, WHITE, null, 5); b.cone(0.025, 0.09, 0.07, 0.7, 0.16, WHITE, null, 5);
    b.cone(0.05, 0.12, -0.15, 0.88, 0, GREEN2, { rz: 0.6 }, 5); b.cone(0.05, 0.12, 0.15, 0.88, 0, GREEN2, { rz: -0.6 }, 5);
    b.cyl(0.24, 0.27, 0.12, 0, 0.26, 0, H.c, null, 10); b.cyl(0.04, 0.09, 0.7, 0.36, 0.5, 0.06, WOOD, { rz: -0.15 }, 7); b.sph(0.11, 0.4, 0.88, 0.06, WOOD2, null, 8);
    for (let i = 0; i < 4; i++) b.cone(0.02, 0.06, 0.4 + Math.sin(i * 1.6) * 0.1, 0.88 + Math.cos(i * 1.6) * 0.1, 0.06, STEEL, { rz: -i * 1.6 }, 4);
  };
  M.sorcier = (b, H) => {
    b.cone(0.26, 0.6, 0, 0.42, 0, H.c, null, 12); b.cyl(0.26, 0.26, 0.04, 0, 0.14, 0, H.l, null, 12);
    b.sph(0.11, 0, 0.78, 0, SKIN, null, 10); b.cone(0.1, 0.24, 0, 0.7, 0.07, WHITE, { rx: Math.PI }, 8);
    b.sph(0.02, -0.04, 0.8, 0.1, DARK, null, 6); b.sph(0.02, 0.04, 0.8, 0.1, DARK, null, 6);
    b.cyl(0.2, 0.2, 0.03, 0, 0.88, 0, H.d, null, 12); b.cone(0.13, 0.4, 0, 1.08, -0.02, H.d, { rx: -0.15 }, 10);
    for (let i = 0; i < 3; i++) b.sph(0.02, Math.sin(i * 2) * 0.06, 1.0 + i * 0.07, 0.09, GOLD, null, 5);
    b.cyl(0.018, 0.018, 0.95, 0.26, 0.55, 0.08, WOOD, null, 6);
    b.glow().sph(0.075, 0.26, 1.06, 0.08, 0xa8f0ff, null, 10).solid();
    b.tor(0.1, 0.012, 0.26, 1.06, 0.08, GOLD, { rx: Math.PI / 2 }, null, 10);
  };
  M.dragon = (b, H) => {
    b.sph(0.27, 0, 0.42, -0.05, H.c, { sy: 0.85, sz: 1.35 }, 12); b.sph(0.2, 0, 0.45, 0.2, H.l, { sy: 0.7, sz: 0.5 }, 10);
    b.cyl(0.085, 0.14, 0.4, 0, 0.7, 0.13, H.c, { rx: 0.45 }, 8); b.sph(0.14, 0, 0.9, 0.24, H.c, { sz: 1.15 }, 10); b.box(0.12, 0.08, 0.16, 0, 0.86, 0.38, H.c);
    b.cone(0.035, 0.2, -0.07, 1.05, 0.2, GOLD, { rx: -0.6 }, 5); b.cone(0.035, 0.2, 0.07, 1.05, 0.2, GOLD, { rx: -0.6 }, 5);
    b.sph(0.03, -0.07, 0.94, 0.34, 0xffe34d, null, 6); b.sph(0.03, 0.07, 0.94, 0.34, 0xffe34d, null, 6); b.sph(0.012, -0.07, 0.94, 0.365, DARK, null, 4); b.sph(0.012, 0.07, 0.94, 0.365, DARK, null, 4);
    b.box(0.5, 0.025, 0.4, -0.5, 0.8, -0.1, H.d, { rz: 0.5, ry: 0.35 }); b.box(0.5, 0.025, 0.4, 0.5, 0.8, -0.1, H.d, { rz: -0.5, ry: -0.35 });
    b.cyl(0.012, 0.012, 0.62, -0.38, 0.8, -0.04, H.c, { rz: 1.1, ry: 0.35 }, 5); b.cyl(0.012, 0.012, 0.62, 0.38, 0.8, -0.04, H.c, { rz: -1.1, ry: -0.35 }, 5);
    for (let i = 0; i < 5; i++) b.cone(0.045, 0.09, 0, 0.62 - i * 0.04, -0.12 - i * 0.12, GOLD, { rx: -0.4 }, 4);
    for (let i = 0; i < 5; i++) b.sph(0.1 - i * 0.015, 0, 0.26 - i * 0.02, -0.3 - i * 0.1, H.c, { sy: 0.8 }, 8);
    b.cone(0.05, 0.14, 0, 0.2, -0.82, H.d, { rx: -Math.PI / 2 }, 5);
    b.box(0.08, 0.13, 0.1, -0.13, 0.2, 0.08, H.d); b.box(0.08, 0.13, 0.1, 0.13, 0.2, 0.08, H.d);
    b.glow().sph(0.03, 0, 0.84, 0.46, 0xff9a2e, null, 6).solid();
  };
  M.roi = (b, H) => {
    b.cyl(0.2, 0.28, 0.5, 0, 0.35, 0, RED, null, 12); b.cyl(0.285, 0.285, 0.05, 0, 0.14, 0, WHITE, null, 12);
    b.cyl(0.14, 0.2, 0.1, 0, 0.58, 0, WHITE, null, 12); for (let i = 0; i < 7; i++) { const a = i * 0.9; b.sph(0.025, Math.sin(a) * 0.17, 0.57, Math.cos(a) * 0.17, DARK, null, 5); }
    b.sph(0.13, 0, 0.74, 0, SKIN, null, 12); b.sph(0.13, 0, 0.66, 0.06, 0xe8e2d4, { sy: 0.8, sz: 0.7 }, 10);
    b.sph(0.022, -0.05, 0.77, 0.12, DARK, null, 6); b.sph(0.022, 0.05, 0.77, 0.12, DARK, null, 6);
    b.cyl(0.13, 0.12, 0.09, 0, 0.88, 0, GOLD, null, 12); for (let i = 0; i < 5; i++) { const a = i * 1.2566; b.cone(0.03, 0.1, Math.sin(a) * 0.115, 0.98, Math.cos(a) * 0.115, GOLD, null, 4); b.sph(0.018, Math.sin(a) * 0.115, 1.04, Math.cos(a) * 0.115, H.c, null, 5); }
    b.cyl(0.015, 0.015, 0.7, 0.3, 0.5, 0.06, GOLD, null, 6); b.glow().sph(0.06, 0.3, 0.88, 0.06, 0xff6a6a, null, 8).solid();
    b.cyl(0.215, 0.215, 0.035, 0, 0.5, 0, H.c, null, 12);
  };
  M.fantome = (b, H) => {
    b.cyl(0.19, 0.3, 0.55, 0, 0.45, 0, 0xe9f2ff, null, 12); b.sph(0.19, 0, 0.78, 0, 0xe9f2ff, null, 12);
    for (let i = 0; i < 8; i++) { const a = i * 0.785; b.sph(0.07, Math.sin(a) * 0.27, 0.19, Math.cos(a) * 0.27, 0xe9f2ff, { sy: 1.2 }, 6); }
    b.sph(0.045, -0.07, 0.8, 0.17, DARK, { sy: 1.4 }, 7); b.sph(0.045, 0.07, 0.8, 0.17, DARK, { sy: 1.4 }, 7); b.sph(0.03, 0, 0.7, 0.18, DARK, { sy: 1.5 }, 6);
    b.cyl(0.2, 0.2, 0.025, 0, 0.55, 0, H.c, null, 12);
    b.glow().sph(0.02, -0.07, 0.8, 0.205, 0xa8f0ff, null, 5).sph(0.02, 0.07, 0.8, 0.205, 0xa8f0ff, null, 5).solid();
  };
  M.cavalier = (b, H) => {
    b.sph(0.2, 0, 0.36, -0.04, 0x8b5a33, { sy: 0.8, sz: 1.6 }, 12); b.cyl(0.08, 0.13, 0.36, 0, 0.55, 0.26, 0x8b5a33, { rx: 0.7 }, 8); b.sph(0.1, 0, 0.7, 0.44, 0x8b5a33, { sz: 1.3 }, 10);
    b.box(0.03, 0.12, 0.2, 0, 0.74, 0.3, DARK, { rx: 0.7 }); b.cone(0.03, 0.09, -0.05, 0.82, 0.38, 0x8b5a33, null, 5); b.cone(0.03, 0.09, 0.05, 0.82, 0.38, 0x8b5a33, null, 5);
    for (const [x, z] of [[-0.1, 0.2], [0.1, 0.2], [-0.1, -0.24], [0.1, -0.24]]) b.cyl(0.035, 0.03, 0.26, x, 0.22, z, 0x6a4325, null, 6);
    b.cyl(0.03, 0.02, 0.2, 0, 0.3, -0.42, DARK, { rx: 0.5 }, 5);
    b.cyl(0.14, 0.14, 0.05, 0, 0.47, 0.0, H.c, null, 10); b.cyl(0.09, 0.11, 0.3, 0, 0.66, -0.02, H.c, null, 8); b.sph(0.085, 0, 0.88, -0.02, METAL, null, 10); b.cone(0.03, 0.12, 0, 1.0, -0.02, H.c, null, 5);
    b.cyl(0.012, 0.012, 0.8, 0.14, 0.78, 0.18, WOOD, { rx: 1.15 }, 5); b.cone(0.035, 0.14, 0.14, 0.85, 0.6, METAL, { rx: 1.15 }, 5);
    b.box(0.1, 0.002, 0.09, 0.14, 0.75, 0.4, H.c, { rx: 0.0 });
  };
  M.assassin = (b, H) => {
    b.cone(0.2, 0.55, 0, 0.4, 0, 0x2f2a3d, null, 10); b.sph(0.11, 0, 0.7, 0.01, 0x2f2a3d, null, 10); b.sph(0.085, 0, 0.7, 0.05, 0x161220, null, 10);
    b.box(0.16, 0.035, 0.05, 0, 0.71, 0.1, H.c); b.sph(0.016, -0.04, 0.71, 0.115, 0xffffff, null, 5); b.sph(0.016, 0.04, 0.71, 0.115, 0xffffff, null, 5);
    b.cone(0.14, 0.25, 0, 0.74, -0.06, 0x2f2a3d, { rx: -0.5 }, 8);
    b.box(0.03, 0.3, 0.012, -0.22, 0.45, 0.14, METAL, { rz: 0.3, rx: -0.2 }); b.box(0.03, 0.3, 0.012, 0.22, 0.45, 0.14, METAL, { rz: -0.3, rx: -0.2 });
    b.box(0.06, 0.04, 0.03, -0.25, 0.32, 0.12, H.c); b.box(0.06, 0.04, 0.03, 0.25, 0.32, 0.12, H.c);
    b.box(0.3, 0.05, 0.1, 0, 0.36, 0.0, H.c, { rz: 0.0 });
  };
  M.reflet = (b, H) => {
    b.box(0.5, 0.06, 0.1, 0, 0.17, 0, GOLD); b.box(0.06, 0.72, 0.07, -0.22, 0.52, 0, GOLD); b.box(0.06, 0.72, 0.07, 0.22, 0.52, 0, GOLD);
    b.sph(0.26, 0, 0.9, 0, GOLD, { sy: 0.45, sz: 0.3 }, 12); b.sph(0.22, 0, 0.55, 0, 0xbfd9ff, { sy: 1.55, sz: 0.1 }, 14);
    b.sph(0.14, 0, 0.55, 0.01, 0xeaf4ff, { sy: 1.5, sz: 0.1 }, 12); b.glow().sph(0.04, -0.05, 0.75, 0.04, 0xffffff, null, 6).solid();
    b.sph(0.03, 0, 1.0, 0, H.c, null, 6);
  };
  M.chauvesouris = (b, H) => {
    b.sph(0.17, 0, 0.62, 0, 0x4b3a68, { sy: 1.1 }, 10); b.sph(0.12, 0, 0.8, 0.05, 0x4b3a68, null, 10);
    b.cone(0.045, 0.16, -0.07, 0.93, 0.03, 0x4b3a68, null, 5); b.cone(0.045, 0.16, 0.07, 0.93, 0.03, 0x4b3a68, null, 5);
    b.sph(0.025, -0.045, 0.82, 0.15, 0xffd34a, null, 5); b.sph(0.025, 0.045, 0.82, 0.15, 0xffd34a, null, 5);
    b.cone(0.012, 0.05, -0.03, 0.74, 0.17, WHITE, { rx: Math.PI }, 4); b.cone(0.012, 0.05, 0.03, 0.74, 0.17, WHITE, { rx: Math.PI }, 4);
    b.box(0.55, 0.02, 0.36, -0.42, 0.7, -0.02, 0x2f2342, { rz: 0.35, ry: 0.3 }); b.box(0.55, 0.02, 0.36, 0.42, 0.7, -0.02, 0x2f2342, { rz: -0.35, ry: -0.3 });
    b.cyl(0.012, 0.012, 0.6, -0.3, 0.76, 0.0, 0x4b3a68, { rz: 1.2 }, 5); b.cyl(0.012, 0.012, 0.6, 0.3, 0.76, 0.0, 0x4b3a68, { rz: -1.2 }, 5);
    b.cyl(0.015, 0.015, 0.35, 0, 0.3, 0, STONE, null, 5);
  };
  M.golem = (b, H) => {
    b.box(0.5, 0.4, 0.4, 0, 0.35, 0, STONE); b.box(0.3, 0.28, 0.3, 0, 0.7, 0.02, 0x9b9892); b.box(0.2, 0.18, 0.2, 0, 0.92, 0.04, 0xa8a5a0);
    b.box(0.22, 0.4, 0.22, -0.4, 0.4, 0, 0x7f7c77, { rz: 0.2 }); b.box(0.22, 0.4, 0.22, 0.4, 0.4, 0, 0x7f7c77, { rz: -0.2 });
    b.box(0.2, 0.2, 0.2, -0.4, 0.17, 0.04, 0x6f6c68); b.box(0.2, 0.2, 0.2, 0.4, 0.17, 0.04, 0x6f6c68);
    b.box(0.5, 0.08, 0.42, 0, 0.52, 0, 0x5f9f4a); b.sph(0.07, -0.15, 0.58, 0.18, 0x5f9f4a, { sy: 0.5 }, 6);
    b.glow().box(0.14, 0.03, 0.02, 0, 0.95, 0.15, 0xffb04a).box(0.03, 0.2, 0.02, 0, 0.62, 0.16, 0xffb04a).box(0.06, 0.06, 0.02, -0.4, 0.4, 0.12, 0xffb04a).solid();
  };
  M.bombardier = (b, H) => {
    b.cyl(0.14, 0.17, 0.3, 0, 0.3, 0, GREEN, null, 10); b.sph(0.13, 0, 0.55, 0, GREEN, null, 10); b.cone(0.045, 0.17, -0.15, 0.58, 0, GREEN, { rz: 1.3 }, 5); b.cone(0.045, 0.17, 0.15, 0.58, 0, GREEN, { rz: -1.3 }, 5);
    b.sph(0.045, -0.055, 0.6, 0.12, 0xffe34d, null, 6); b.sph(0.045, 0.055, 0.6, 0.12, 0xffe34d, null, 6); b.sph(0.02, -0.055, 0.6, 0.15, DARK, null, 5); b.sph(0.02, 0.055, 0.6, 0.15, DARK, null, 5);
    b.cyl(0.14, 0.14, 0.04, 0, 0.66, 0.0, H.c, null, 10); b.sph(0.13, 0, 0.67, 0, H.c, { sy: 0.7 }, 10);
    b.tor(0.1, 0.02, 0, 0.62, 0.02, GOLD, { rx: 1.5 }, null, 10);
    b.sph(0.2, 0.0, 0.34, 0.24, 0x1d1a26, null, 12); b.cyl(0.03, 0.03, 0.08, 0, 0.54, 0.24, STEEL, null, 6);
    b.cyl(0.008, 0.008, 0.14, 0.02, 0.62, 0.26, WOOD2, { rz: -0.4 }, 4); b.glow().sph(0.04, 0.08, 0.7, 0.26, 0xffb02e, null, 6).solid();
    b.cyl(0.14, 0.17, 0.04, 0, 0.17, 0, H.d, null, 10);
  };
  M.etendard = (b, H) => {
    b.cyl(0.14, 0.17, 0.34, 0, 0.3, 0, H.c, null, 10); b.sph(0.11, 0, 0.55, 0, SKIN, null, 10); b.sph(0.12, 0, 0.6, -0.01, STEEL, { sy: 0.7 }, 10);
    b.sph(0.02, -0.04, 0.56, 0.1, DARK, null, 6); b.sph(0.02, 0.04, 0.56, 0.1, DARK, null, 6);
    b.cyl(0.018, 0.018, 1.1, 0.0, 0.65, -0.17, WOOD, null, 6); b.sph(0.03, 0, 1.2, -0.17, GOLD, null, 6);
    b.box(0.04, 0.4, 0.44, 0, 0.98, -0.4, H.c); b.box(0.045, 0.12, 0.44, 0, 0.98, -0.4, H.l); b.cone(0.1, 0.2, 0, 0.8, -0.67, H.c, { rx: Math.PI / 2, rz: 0 }, 3);
    b.sph(0.05, 0, 0.95, -0.4, GOLD, { sx: 0.4 }, 8);
    b.box(0.09, 0.2, 0.09, -0.07, 0.17, 0, DARK); b.box(0.09, 0.2, 0.09, 0.07, 0.17, 0, DARK);
  };
  M.sentinelle = (b, H) => {
    b.cyl(0.2, 0.24, 0.3, 0, 0.27, 0, STONE, null, 10); b.cyl(0.24, 0.24, 0.04, 0, 0.43, 0, 0xa8a5a0, null, 10); b.cyl(0.04, 0.04, 0.05, 0, 0.16, 0.1, H.c, null, 6);
    b.sph(0.19, 0, 0.7, 0, 0x8b6a45, { sy: 1.3 }, 12); b.sph(0.14, 0, 0.66, 0.1, 0xe8d8b8, { sy: 1.2, sz: 0.5 }, 10);
    b.sph(0.14, 0, 0.98, 0.02, 0x8b6a45, null, 12); b.cone(0.04, 0.12, -0.1, 1.12, 0, 0x6e5233, { rz: 0.4 }, 5); b.cone(0.04, 0.12, 0.1, 1.12, 0, 0x6e5233, { rz: -0.4 }, 5);
    b.sph(0.06, -0.06, 1.0, 0.11, 0xffd34a, null, 8); b.sph(0.06, 0.06, 1.0, 0.11, 0xffd34a, null, 8); b.sph(0.03, -0.06, 1.0, 0.16, DARK, null, 6); b.sph(0.03, 0.06, 1.0, 0.16, DARK, null, 6);
    b.cone(0.03, 0.08, 0, 0.93, 0.16, ORANGE, { rx: Math.PI / 2 }, 5);
    b.box(0.07, 0.4, 0.2, -0.2, 0.66, -0.03, 0x6e5233, { rz: 0.1 }); b.box(0.07, 0.4, 0.2, 0.2, 0.66, -0.03, 0x6e5233, { rz: -0.1 });
    b.box(0.3, 0.04, 0.04, 0, 0.6, 0.12, H.c);
  };
  M.phenix = (b, H) => {
    b.sph(0.18, 0, 0.55, 0, 0xff7a2a, { sy: 1.15, sz: 1.2 }, 12); b.sph(0.12, 0, 0.78, 0.1, 0xff9a3a, null, 10);
    b.cone(0.04, 0.16, 0, 0.78, 0.26, GOLD, { rx: Math.PI / 2 }, 5);
    for (let i = 0; i < 3; i++) b.cone(0.03, 0.2, -0.04 + i * 0.04, 0.96 + (i % 2) * 0.05, 0.05 - i * 0.04, 0xff3a2a, { rx: -0.5 }, 4);
    b.sph(0.025, -0.05, 0.8, 0.18, DARK, null, 5); b.sph(0.025, 0.05, 0.8, 0.18, DARK, null, 5);
    b.box(0.5, 0.025, 0.34, -0.4, 0.82, -0.02, 0xff9a2a, { rz: 0.8, ry: 0.15 }); b.box(0.5, 0.025, 0.34, 0.4, 0.82, -0.02, 0xff9a2a, { rz: -0.8, ry: -0.15 });
    b.box(0.34, 0.025, 0.24, -0.5, 0.98, -0.02, 0xffd34a, { rz: 1.0 }); b.box(0.34, 0.025, 0.24, 0.5, 0.98, -0.02, 0xffd34a, { rz: -1.0 });
    for (let i = 0; i < 5; i++) b.cone(0.045, 0.34, (i - 2) * 0.09, 0.4, -0.32 - Math.abs(i - 2) * 0.02, i % 2 ? 0xffd34a : 0xff4a2a, { rx: -1.9 }, 4);
    b.glow().sph(0.2, 0, 0.5, 0.02, 0xff9a2a, { sy: 0.4 }, 8).solid();
    b.cyl(0.015, 0.015, 0.3, 0, 0.26, 0, 0x6e3a1a, null, 5);
  };
  M.messagere = (b, H) => {
    b.cone(0.2, 0.46, 0, 0.35, 0, H.c, null, 10); b.sph(0.1, 0, 0.62, 0, SKIN, null, 10); b.sph(0.105, 0, 0.67, -0.01, 0x7a4a2a, { sy: 0.7 }, 10);
    b.sph(0.02, -0.04, 0.63, 0.09, DARK, null, 6); b.sph(0.02, 0.04, 0.63, 0.09, DARK, null, 6);
    b.box(0.2, 0.05, 0.11, 0, 0.72, 0.0, H.l); b.sph(0.06, -0.14, 0.76, 0, WHITE, { sx: 0.3, sy: 1.2, sz: 1.3 }, 6); b.sph(0.06, 0.14, 0.76, 0, WHITE, { sx: 0.3, sy: 1.2, sz: 1.3 }, 6);
    b.box(0.2, 0.17, 0.08, 0.2, 0.36, -0.04, 0x9b6b3a, { rz: -0.15 }); b.box(0.22, 0.03, 0.1, 0.2, 0.44, -0.04, WOOD2, { rz: -0.15 });
    b.box(0.14, 0.01, 0.1, -0.2, 0.5, 0.15, CREAM, { rx: -0.3 }); b.sph(0.02, -0.2, 0.505, 0.15, RED, null, 5);
    b.sph(0.085, 0.28, 0.76, 0.08, WHITE, { sy: 0.9, sz: 1.2 }, 8); b.sph(0.05, 0.28, 0.84, 0.15, WHITE, null, 8); b.cone(0.02, 0.06, 0.28, 0.84, 0.21, ORANGE, { rx: Math.PI / 2 }, 4);
    b.box(0.18, 0.02, 0.1, 0.4, 0.8, 0.05, 0xe7eef6, { rz: 0.5 }); b.box(0.12, 0.02, 0.1, 0.28, 0.74, -0.08, WHITE, { rx: 0.3 });
  };
  M.gladiateur = (b, H) => {
    b.cyl(0.17, 0.2, 0.34, 0, 0.3, 0, SKIN2, null, 10); b.box(0.36, 0.05, 0.2, 0, 0.45, 0, 0x7c4a22); b.sph(0.1, -0.22, 0.43, 0, SKIN2, null, 8); b.sph(0.1, 0.22, 0.43, 0, SKIN2, null, 8);
    b.cyl(0.18, 0.19, 0.1, 0, 0.18, 0, H.c, null, 10); b.sph(0.12, 0, 0.62, 0, SKIN2, null, 10); b.sph(0.14, 0, 0.66, 0, 0xc98b3a, { sy: 0.8 }, 10);
    b.box(0.03, 0.12, 0.3, 0, 0.78, 0, H.c); b.box(0.1, 0.03, 0.05, 0, 0.62, 0.13, 0xc98b3a);
    b.sph(0.02, -0.04, 0.62, 0.115, DARK, null, 6); b.sph(0.02, 0.04, 0.62, 0.115, DARK, null, 6);
    b.cyl(0.18, 0.18, 0.04, -0.28, 0.4, 0.14, 0xc98b3a, { rx: Math.PI / 2 }, 12); b.cyl(0.1, 0.1, 0.045, -0.28, 0.4, 0.14, H.c, { rx: Math.PI / 2 }, 12);
    b.box(0.03, 0.4, 0.012, 0.24, 0.62, 0.1, METAL, { rz: -0.25 }); b.box(0.09, 0.03, 0.03, 0.2, 0.43, 0.1, GOLD, { rz: -0.25 });
  };
  M.escargot = (b, H) => {
    b.sph(0.22, 0, 0.26, 0.02, 0xa6c64a, { sy: 0.5, sz: 1.6 }, 12); b.sph(0.1, 0, 0.36, 0.28, 0xa6c64a, null, 10);
    b.cyl(0.015, 0.015, 0.2, -0.05, 0.5, 0.3, 0xa6c64a, { rx: -0.2 }, 5); b.cyl(0.015, 0.015, 0.2, 0.05, 0.5, 0.3, 0xa6c64a, { rx: -0.2 }, 5);
    b.sph(0.035, -0.05, 0.62, 0.28, WHITE, null, 6); b.sph(0.035, 0.05, 0.62, 0.28, WHITE, null, 6); b.sph(0.016, -0.05, 0.62, 0.31, DARK, null, 5); b.sph(0.016, 0.05, 0.62, 0.31, DARK, null, 5);
    b.sph(0.25, 0, 0.55, -0.1, H.c, { sx: 0.7 }, 12); b.tor(0.18, 0.04, 0.0, 0.55, -0.1, H.l, { ry: Math.PI / 2 }, null, 12); b.tor(0.1, 0.035, 0.0, 0.55, -0.1, H.d, { ry: Math.PI / 2 }, null, 10);
    b.sph(0.03, 0, 0.55, -0.1, GOLD, null, 6);
    for (let i = 0; i < 4; i++) b.sph(0.03, Math.sin(i * 2) * 0.1, 0.16, -0.25 - i * 0.07, 0xa6c64a, { sy: 0.5 }, 5);
  };
  M.bouffon = (b, H) => {
    b.cyl(0.13, 0.18, 0.34, 0, 0.3, 0, H.c, null, 4, null); b.box(0.12, 0.34, 0.01, 0, 0.3, 0.14, GOLD);
    b.tor(0.13, 0.04, 0, 0.5, 0, WHITE, { rx: Math.PI / 2 }, null, 12); b.sph(0.1, 0, 0.62, 0, SKIN, null, 10);
    b.sph(0.02, -0.04, 0.63, 0.09, DARK, null, 6); b.sph(0.02, 0.04, 0.63, 0.09, DARK, null, 6); b.sph(0.03, 0, 0.6, 0.1, RED, null, 6);
    b.cone(0.07, 0.34, -0.16, 0.8, 0, H.c, { rz: 1.1 }, 8); b.cone(0.07, 0.34, 0.16, 0.8, 0, GOLD, { rz: -1.1 }, 8); b.cyl(0.1, 0.1, 0.07, 0, 0.7, 0, H.d, null, 10);
    b.sph(0.04, -0.3, 0.9, 0, GOLD, null, 6); b.sph(0.04, 0.3, 0.9, 0, H.c, null, 6);
    b.box(0.09, 0.2, 0.09, -0.07, 0.17, 0, GOLD); b.box(0.09, 0.2, 0.09, 0.07, 0.17, 0, H.c);
  };

  // ---------- jeton scellé d'une pièce cachée ----------
  function sealGeometry(H) {
    const b = new Builder();
    b.cyl(0.33, 0.36, 0.1, 0, 0.17, 0, H.c, null, 20);
    b.tor(0.34, 0.026, 0, 0.23, 0, GOLD, { rx: Math.PI / 2 }, null, 24);
    b.cyl(0.3, 0.3, 0.035, 0, 0.24, 0, H.d, null, 20);
    return b;
  }

  // ---------- fabrique ----------
  const geoCache = {};
  const bodyMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.1 });
  const glowMat = new T.MeshBasicMaterial({ vertexColors: true, fog: false });
  const sealCaps = {};

  function geosFor(type, house) {
    const key = type + ":" + house;
    if (geoCache[key]) return geoCache[key];
    const HH = HOUSES[house % HOUSES.length]; const H = { c: HH.color, d: HH.dark, l: HH.light };
    const b = new Builder();
    pedestal(b, H);
    if (type === "_seal") { const s = sealGeometry(H); b.parts.push.apply(b.parts, s.parts); }
    else if (M[type]) M[type](b, H);
    else b.sph(0.2, 0, 0.4, 0, H.c, null, 8);
    const g = { body: mergeParts(b.parts), glow: mergeParts(b.glowParts) };
    geoCache[key] = g; return g;
  }

  // emblème de maison pour le jeton scellé
  function sealCap(house) {
    if (sealCaps[house]) return sealCaps[house];
    const H = HOUSES[house % HOUSES.length]; const S = 128;
    const cv = document.createElement("canvas"); cv.width = cv.height = S; const g = cv.getContext("2d");
    const grad = g.createRadialGradient(S / 2, S / 2, 6, S / 2, S / 2, S / 2); grad.addColorStop(0, H.light); grad.addColorStop(1, H.color);
    g.fillStyle = grad; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 2, 0, Math.PI * 2); g.fill();
    g.lineWidth = 6; g.strokeStyle = H.dark; g.beginPath(); g.arc(S / 2, S / 2, S / 2 - 8, 0, Math.PI * 2); g.stroke();
    g.font = "58px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(H.icon, S / 2, S / 2 - 8);
    g.font = "bold 30px Fredoka, sans-serif"; g.fillStyle = H.dark; g.fillText("?", S / 2, S - 28);
    const tx = new T.CanvasTexture(cv); tx.anisotropy = 4; if (T.SRGBColorSpace) tx.colorSpace = T.SRGBColorSpace;
    const m = new T.MeshStandardMaterial({ map: tx, roughness: 0.5, metalness: 0.1 });
    return (sealCaps[house] = m);
  }

  // retourne un Group { body, glow } prêt à être posé sur le plateau
  function make(type, house) {
    const grp = new T.Group();
    const geos = geosFor(type || "_seal", house);
    const body = new T.Mesh(geos.body, bodyMat); body.castShadow = true; body.receiveShadow = false; grp.add(body);
    if (geos.glow) { const gl = new T.Mesh(geos.glow, glowMat); grp.add(gl); grp.userData.glow = gl; }
    if (!type) {
      const cap = new T.Mesh(new T.CircleGeometry(0.29, 28), sealCap(house)); cap.rotation.x = -Math.PI / 2; cap.position.y = 0.262; grp.add(cap);
    }
    grp.userData.body = body; grp.userData.type = type; grp.userData.house = house;
    return grp;
  }

  const FLOATERS = { lutin: 0.1, chauvesouris: 0.12, fantome: 0.06, phenix: 0.08, messagere: 0 };

  window.GoliathFigs = { make, geosFor, FLOATERS, Builder, mergeParts, bodyMat, glowMat, M, pedestal };
})();
